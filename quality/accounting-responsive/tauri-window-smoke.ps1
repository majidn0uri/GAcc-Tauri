param([string]$Executable = 'src-tauri/target/release/gacc.exe', [string]$Report = 'tauri-window-result.json')
$ErrorActionPreference = 'Stop'
Add-Type @'
using System;
using System.Runtime.InteropServices;
public static class NativeWindowSample {
    [StructLayout(LayoutKind.Sequential)] public struct RECT { public int Left, Top, Right, Bottom; }
    [StructLayout(LayoutKind.Sequential)] public struct MONITORINFO { public int Size; public RECT Monitor; public RECT Work; public uint Flags; }
    public class Sample { public RECT Window; public RECT Client; public RECT Work; public uint Dpi; }
    [DllImport("user32.dll")] static extern bool GetWindowRect(IntPtr hwnd, out RECT rect);
    [DllImport("user32.dll")] static extern bool GetClientRect(IntPtr hwnd, out RECT rect);
    [DllImport("user32.dll")] static extern IntPtr MonitorFromWindow(IntPtr hwnd, uint flags);
    [DllImport("user32.dll", CharSet=CharSet.Auto)] static extern bool GetMonitorInfo(IntPtr monitor, ref MONITORINFO info);
    [DllImport("user32.dll")] static extern uint GetDpiForWindow(IntPtr hwnd);
    [DllImport("user32.dll")] static extern IntPtr SetThreadDpiAwarenessContext(IntPtr context);
    public static Sample Capture(IntPtr hwnd) {
        IntPtr previous = SetThreadDpiAwarenessContext(new IntPtr(-4));
        if (previous == IntPtr.Zero) throw new Exception("Cannot enter per-monitor coordinate query context");
        try {
            RECT window, client;
            var info = new MONITORINFO { Size = Marshal.SizeOf(typeof(MONITORINFO)) };
            if (!GetWindowRect(hwnd, out window) || !GetClientRect(hwnd, out client) || !GetMonitorInfo(MonitorFromWindow(hwnd, 2), ref info))
                throw new Exception("Native rectangle query failed");
            return new Sample { Window = window, Client = client, Work = info.Work, Dpi = GetDpiForWindow(hwnd) };
        } finally { SetThreadDpiAwarenessContext(previous); }
    }
}
'@
$process = $null
try {
    $process = Start-Process -FilePath (Resolve-Path $Executable) -PassThru
    $deadline = [DateTime]::UtcNow.AddSeconds(90)
    do {
        Start-Sleep -Milliseconds 250
        $process.Refresh()
        if ($process.HasExited) { throw "Native application exited before a visible window was sampled" }
    } while ($process.MainWindowHandle -eq [IntPtr]::Zero -and [DateTime]::UtcNow -lt $deadline)
    if ($process.MainWindowHandle -eq [IntPtr]::Zero) { throw "No native application window within 90 seconds" }
    # Allow the one-time frontend work-area fit and native startup focus timer to settle.
    Start-Sleep -Seconds 5
    $process.Refresh()
    if ($process.HasExited) { throw 'Native application exited during startup' }
    $s = [NativeWindowSample]::Capture($process.MainWindowHandle)
    $inside = $s.Window.Left -ge ($s.Work.Left - 2) -and $s.Window.Top -ge ($s.Work.Top - 2) -and $s.Window.Right -le ($s.Work.Right + 2) -and $s.Window.Bottom -le ($s.Work.Bottom + 2)
    $positive = $s.Client.Right -gt $s.Client.Left -and $s.Client.Bottom -gt $s.Client.Top
    $result = [ordered]@{
        passed = ($inside -and $positive)
        runtime = 'Windows Tauri native process and HWND'
        processAliveAfterStartup = $true
        windowWithinCurrentWorkArea = $inside
        positiveClientArea = $positive
        sampledDpi = $s.Dpi
        window = $s.Window
        workArea = $s.Work
        frontendContentAndInteraction = 'not-verified'
        dpiTransitions = 'not-tested'
        multiMonitorMove = 'not-tested'
        physicalPrinter = 'not-tested'
    }
    $result | ConvertTo-Json -Depth 6 | Set-Content -Encoding UTF8 $Report
    $result | ConvertTo-Json -Depth 6 | Write-Output
    if (!$result.passed) { throw 'Native startup window outside work area or empty client area' }
} finally {
    if ($process -and !$process.HasExited) {
        $null = $process.CloseMainWindow()
        if (!$process.WaitForExit(5000)) { $process.Kill() }
    }
}
