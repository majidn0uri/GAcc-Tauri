@echo off
rem ============================================================================
rem  GAcc 2 | run-pc-debug.bat   v2026-12-05.21
rem  If run-pc.bat closes immediately, run THIS file instead.
rem  It never exits early: every step pauses so you can read the error,
rem  and the full transcript goes to run-pc-debug.log.
rem ============================================================================
setlocal DisableDelayedExpansion
set "BATVER=2026-12-05.21"
set "LOG=%~dp0run-pc-debug.log"
chcp 65001 >nul
title GAcc 2 - Desktop DEBUG
cd /d "%~dp0"

>>"%LOG%" echo ==== %DATE% %TIME%  DEBUG start  bat=v%BATVER%
echo ---------------------------------------------------------------
echo  GAcc 2 debug run - the window will stay open at every step.
echo  log: %LOG%
echo ---------------------------------------------------------------
echo.

echo [debug 1] OS check ...
>>"%LOG%" ver
ver
pause

echo.
echo [debug 2] Node.js ...
where node
node --version
echo.
echo [debug 3] Rust ...
where cargo
where rustc
rustup show 2>nul
rustc --version
echo.
echo [debug 3b] Windows proxy (browsers use it, curl and rustup do not) ...
powershell -NoProfile -Command "$p=Get-ItemProperty 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Internet Settings' -ErrorAction SilentlyContinue; Write-Host ('  ProxyEnable=' + $p.ProxyEnable + '  ProxyServer=' + $p.ProxyServer)"
netsh winhttp show proxy
echo.
set "DBGPROXY="
for /f "tokens=3" %%a in ('reg query "HKCU\Software\Microsoft\Windows\CurrentVersion\Internet Settings" /v ProxyServer 2^>nul ^| find /i "ProxyServer"') do set "DBGPROXY=%%a"
for /f "tokens=2 delims==" %%b in ("%DBGPROXY%") do set "DBGPROXY=%%b"
if defined DBGPROXY echo   proxy captured: %DBGPROXY%
echo.
echo [debug 3c] Rust download server - through the proxy, then direct ...
if not defined DBGPROXY goto :dbg_3c_direct
curl -sS -4 -x "http://%DBGPROXY%" -o nul -w "  official via proxy http=%%{http_code}" --connect-timeout 8 --max-time 20 "https://static.rust-lang.org/dist/channel-rust-stable.toml"
goto :dbg_3c_done
:dbg_3c_direct
echo   (no proxy captured - direct probe only)
:dbg_3c_done
curl -sS -4 --noproxy "*" -o nul -w "  official direct    http=%%{http_code}" --connect-timeout 8 --max-time 20 "https://static.rust-lang.org/dist/channel-rust-stable.toml"
echo.
echo [debug 3d] mirror reachable? aliyun ...
curl -sS -4 --noproxy "*" -o nul -w "  aliyun direct      http=%%{http_code}" --connect-timeout 8 --max-time 20 "https://mirrors.aliyun.com/rustup/dist/channel-rust-stable.toml"
echo.
echo [debug 3e] cargo registry - needed by cargo test ...
if not defined DBGPROXY goto :dbg_3e_direct
curl -sS -4 -x "http://%DBGPROXY%" -o nul -w "  crates.io proxy    http=%%{http_code}" --connect-timeout 8 --max-time 20 "https://index.crates.io/config.json"
goto :dbg_3e_done
:dbg_3e_direct
echo   (no proxy captured)
:dbg_3e_done
curl -sS -4 --noproxy "*" -o nul -w "  crates.io direct   http=%%{http_code}" --connect-timeout 8 --max-time 20 "https://index.crates.io/config.json"
curl -sS -4 -x "http://%DBGPROXY%" -o nul -w "  rsproxy.cn index   http=%%{http_code}" --connect-timeout 8 --max-time 20 "https://rsproxy.cn/index/config.json"
echo.
echo [debug 3f] cargo config currently in use ...
if exist "%USERPROFILE%\.cargo\config.toml" goto :dbg_cfg
echo   none at %USERPROFILE%\.cargo\config.toml
goto :dbg_cfg_done
:dbg_cfg
type "%USERPROFILE%\.cargo\config.toml"
:dbg_cfg_done
echo.
echo [debug 4] Visual Studio C++ toolset (vswhere - lists EVERY edition, 2017 to 2026) ...
set "VSWHERE=%ProgramFiles(x86)%\Microsoft Visual Studio\Installer\vswhere.exe"
if exist "%VSWHERE%" goto :dbg_vswhere
echo   vswhere.exe not found - checking known folders instead
goto :dbg_paths
:dbg_vswhere
set "VCCOUNT=0"
for /f "usebackq delims=" %%p in (`"%VSWHERE%" -all -prerelease -products * -property installationPath`) do (
    echo   VS instance: %%p
    set /a VCCOUNT+=1
)
if "%VCCOUNT%"=="0" echo   vswhere found no Visual Studio at all
"%VSWHERE%" -all -prerelease -products * -requires Microsoft.VisualStudio.Component.VC.Tools.x86.x64 -property installationPath >"%TEMP%\gacc_vc.txt"
for %%A in ("%TEMP%\gacc_vc.txt") do if %%~zA==0 (echo   No instance has the C++ toolset workload - tick "Desktop development with C++") else (echo   C++ toolset PRESENT ^(see list above^))
del "%TEMP%\gacc_vc.txt" >nul 2>nul
goto :dbg_done
:dbg_paths
if exist "%ProgramFiles%\Microsoft Visual Studio\18\Community\VC\Tools\MSVC" echo   FOUND: VS 2026 Community
if exist "%ProgramFiles%\Microsoft Visual Studio\18\Insiders\VC\Tools\MSVC" echo   FOUND: VS 2026 Insiders
if exist "%ProgramFiles%\Microsoft Visual Studio\2022\Community\VC\Tools\MSVC" echo   FOUND: VS 2022 Community
if exist "%ProgramFiles%\Microsoft Visual Studio\2022\BuildTools\VC\Tools\MSVC" echo   FOUND: VS 2022 BuildTools
goto :dbg_done
:dbg_done
echo.
echo [debug 5] WebView2 ...
reg query "HKLM\SOFTWARE\WOW6432Node\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}" /v pv
echo.
echo [debug 6] winget ...
where winget
pause

echo.
echo [debug 7] npm install ...
>>"%LOG%" echo [debug 7] npm install
call npm install --no-audit --no-fund
echo npm install exit code: %ERRORLEVEL%
if errorlevel 1 goto :failed
pause

echo.
echo [debug 8] cargo test ...
>>"%LOG%" echo [debug 8] cargo test
pushd "%~dp0src-tauri"
cargo test
set "CT=%ERRORLEVEL%"
popd
echo cargo test exit code: %CT%
if not "%CT%"=="0" goto :failed
pause

echo.
echo [debug 9] frontend build ...
>>"%LOG%" echo [debug 9] npm run build
call npm run build --workspace web
echo build exit code: %ERRORLEVEL%
if errorlevel 1 goto :failed
pause

echo.
echo [debug 10] starting tauri dev (Ctrl+C stops it) ...
>>"%LOG%" echo [debug 10] tauri dev
call npm run tauri:dev
if errorlevel 1 goto :failed

echo.
echo [debug] finished normally.
>>"%LOG%" echo [debug] finished
pause
exit /b 0

:failed
echo.
echo ---------------------------------------------------------------
echo  A step FAILED - see the messages above and: %LOG%
echo  Copy the last lines of %LOG% and send them for analysis.
echo ---------------------------------------------------------------
>>"%LOG%" echo [debug] FAILED
pause
exit /b 1
