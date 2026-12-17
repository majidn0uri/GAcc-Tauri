param([string]$Executable = 'src-tauri/target/release/gacc.exe', [string]$Report = 'tauri-window-result.json')
$ErrorActionPreference = 'Stop'
Add-Type @'
using System;
using System.Runtime.InteropServices;
using System.Text;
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
    [DllImport("user32.dll", CharSet=CharSet.Unicode)] static extern int GetWindowText(IntPtr hwnd, StringBuilder text, int count);
    [DllImport("user32.dll", CharSet=CharSet.Unicode)] static extern int GetClassName(IntPtr hwnd, StringBuilder text, int count);
    public static string Title(IntPtr hwnd) { var s = new StringBuilder(1024); GetWindowText(hwnd,s,s.Capacity); return s.ToString(); }
    public static string ClassName(IntPtr hwnd) { var s = new StringBuilder(256); GetClassName(hwnd,s,s.Capacity); return s.ToString(); }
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
$previousDomPath = $env:GACC_LAYOUT_DOM_REPORT
$env:GACC_LAYOUT_DOM_REPORT = Join-Path (Get-Location) 'tauri-dom-ready.json'
Remove-Item $env:GACC_LAYOUT_DOM_REPORT -ErrorAction SilentlyContinue
$previousDiagnosticPath = $env:GACC_LAYOUT_DIAGNOSTICS
$env:GACC_LAYOUT_DIAGNOSTICS = Join-Path (Get-Location) 'tauri-layout-diagnostics.log'
Remove-Item $env:GACC_LAYOUT_DIAGNOSTICS -ErrorAction SilentlyContinue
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
    $readyDeadline = [DateTime]::UtcNow.AddSeconds(30)
    while (!(Test-Path $env:GACC_LAYOUT_DOM_REPORT) -and [DateTime]::UtcNow -lt $readyDeadline) {
        Start-Sleep -Milliseconds 250
        $process.Refresh()
        if ($process.HasExited) { throw 'Native process exited while waiting for DOM handshake' }
    }
    $dom = $null
    if (Test-Path $env:GACC_LAYOUT_DOM_REPORT) { $dom = Get-Content $env:GACC_LAYOUT_DOM_REPORT -Raw | ConvertFrom-Json }
    $domReady = $null -ne $dom -and $dom.rootChildren -gt 0 -and $dom.visibleElements -gt 0 -and $dom.viewportWidth -gt 0 -and $dom.viewportHeight -gt 0
    Start-Sleep -Seconds 2
    $process.Refresh()
    if ($process.HasExited) { throw 'Native application exited during startup' }
    $s = [NativeWindowSample]::Capture($process.MainWindowHandle)
    $inside = $s.Window.Left -ge ($s.Work.Left - 2) -and $s.Window.Top -ge ($s.Work.Top - 2) -and $s.Window.Right -le ($s.Work.Right + 2) -and $s.Window.Bottom -le ($s.Work.Bottom + 2)
    $positive = $s.Client.Right -gt $s.Client.Left -and $s.Client.Bottom -gt $s.Client.Top
    $title = [NativeWindowSample]::Title($process.MainWindowHandle)
    $className = [NativeWindowSample]::ClassName($process.MainWindowHandle)
    # Capture the sampled HWND's on-screen rectangle, not a browser reconstruction.
    $captureError = $null
    try {
        Add-Type -AssemblyName System.Drawing
        $width = $s.Window.Right - $s.Window.Left
        $height = $s.Window.Bottom - $s.Window.Top
        $bitmap = New-Object System.Drawing.Bitmap($width, $height)
        $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
        try {
            $graphics.CopyFromScreen($s.Window.Left, $s.Window.Top, 0, 0, $bitmap.Size)
            $bitmap.Save((Join-Path (Get-Location) 'tauri-window.png'))
        } finally { $graphics.Dispose(); $bitmap.Dispose() }
    } catch { $captureError = $_.Exception.Message }
    $result = [ordered]@{
        passed = ($inside -and $positive -and $domReady)
        runtime = 'Windows Tauri native process and HWND'
        processAliveAfterStartup = $true
        windowWithinCurrentWorkArea = $inside
        positiveClientArea = $positive
        sampledDpi = $s.Dpi
        windowTitle = $title
        windowClass = $className
        processId = $process.Id
        captureError = $captureError
        window = $s.Window
        workArea = $s.Work
        frontendDomReady = $domReady
        domGeometry = $dom
        frontendContentAndInteraction = 'DOM handshake only; visual completeness and interaction not verified'
        dpiTransitions = 'not-tested'
        multiMonitorMove = 'not-tested'
        physicalPrinter = 'not-tested'
    }
    $result | ConvertTo-Json -Depth 6 | Set-Content -Encoding UTF8 $Report
    $result | ConvertTo-Json -Depth 6 | Write-Output
    if (!$result.passed) { throw 'Native startup containment, client geometry or DOM handshake failed' }
} finally {
    $env:GACC_LAYOUT_DOM_REPORT = $previousDomPath
    $env:GACC_LAYOUT_DIAGNOSTICS = $previousDiagnosticPath
    if ($process -and !$process.HasExited) {
        $null = $process.CloseMainWindow()
        if (!$process.WaitForExit(5000)) { $process.Kill() }
    }
}
