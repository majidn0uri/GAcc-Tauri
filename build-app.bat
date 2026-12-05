@echo off
rem ============================================================================
rem  GAcc 2 | build-app.bat   v2026-12-05.12
rem  Builds the standalone Windows application - no cmd window, no dev server.
rem
rem  Why this exists:
rem    run-pc.bat runs the app in DEVELOPMENT mode. Vite serves the UI on
rem    localhost:5173 and cargo run keeps a console attached, so the CMD window
rem    has to stay open. That is normal for development and wrong for daily use.
rem
rem  This script produces a real application:
rem    * the frontend is built once and embedded into the executable
rem    * Rust compiles with optimisations (see [profile.release]: lto, opt-level=s)
rem    * main.rs sets windows_subsystem = "windows", so no console appears
rem    * the result is an installer in src-tauri\target\release\bundle\
rem
rem  Two switches:
rem    --portable   also copy a runnable GAcc.exe to .\dist-app\ (no install)
rem    --open       open the output folder when done
rem
rem  First build takes 10-20 minutes (release profile is slower than dev).
rem  Later builds are much faster. Every step is logged to build-app.log.
rem ============================================================================
setlocal DisableDelayedExpansion
chcp 65001 >nul
title GAcc 2 - build standalone app
set "BATVER=2026-12-05.12"
set "HERE=%~dp0"
set "LOG=%HERE%build-app.log"
set "PORTABLE="
set "OPEN="
set "ARGS=%*"
for %%a in (%ARGS%) do (
    if /i "%%a"=="--portable" set "PORTABLE=1"
    if /i "%%a"=="--open"     set "OPEN=1"
)
>>"%LOG%" echo ==== %DATE% %TIME%  build-app start  bat=v%BATVER%  args=[%ARGS%]

echo.
echo  ============================================================
echo   GAcc 2 - standalone build   v%BATVER%
echo   log: %LOG%
echo  ============================================================
echo.

if /i not "%OS%"=="Windows_NT" goto :e_notwin

rem ---------- project root ----------
set "ROOT=%HERE%"
if exist "%ROOT%package.json" goto :root_ok
if exist "%ROOT%..\package.json" set "ROOT=%HERE%..\"
if exist "%ROOT%package.json" goto :root_ok
echo [X] package.json not found next to this script.
>>"%LOG%" echo ERROR package.json missing
goto :stop_fail
:root_ok
pushd "%ROOT%"
set "ROOT=%CD%"
popd
cd /d "%ROOT%"
if not exist "%ROOT%\src-tauri\tauri.conf.json" goto :e_tauri
echo [1/5] project root: %ROOT%

rem ---------- versions of the scripts must agree ----------
if not exist "%ROOT%\tools\sync-versions.py" goto :ver_ok
where python >nul 2>nul
if errorlevel 1 goto :ver_ok
python tools\sync-versions.py --check >>"%LOG%" 2>&1
if errorlevel 1 goto :e_vercheck
:ver_ok
echo [2/5] script versions OK ^(v%BATVER%^)

rem ---------- dependencies ----------
if exist "%ROOT%\node_modules\.bin\tsc.cmd" goto :deps_ok
echo [3/5] npm install ...
>>"%LOG%" echo [3/5] npm install
call npm install --no-audit --no-fund
if errorlevel 1 goto :e_fail
:deps_ok
echo [3/5] dependencies present

rem ---------- build ----------
echo.
echo [4/5] building release ^(10-20 minutes on the first run^) ...
echo       You can keep using the computer; do not close this window.
>>"%LOG%" echo [4/5] npm run tauri build start
call npm run tauri:build
if errorlevel 1 goto :e_fail
>>"%LOG%" echo [4/5] tauri build OK

rem ---------- collect the artefacts ----------
echo.
echo [5/5] collecting the output ...
set "BUNDLE=%ROOT%\src-tauri\target\release\bundle"
set "EXE=%ROOT%\src-tauri\target\release\gacc.exe"
if not exist "%EXE%" goto :no_exe
if not defined PORTABLE goto :report
if not exist "%ROOT%\dist-app" mkdir "%ROOT%\dist-app" >nul 2>&1
copy /y "%EXE%" "%ROOT%\dist-app\GAcc.exe" >nul 2>&1
>>"%LOG%" echo [5/5] portable copy -> dist-app\GAcc.exe
echo       portable app: %ROOT%\dist-app\GAcc.exe

:report
echo.
echo  ============================================================
echo   DONE
echo  ============================================================
echo.
echo   standalone exe : %EXE%
echo   installer NSIS : %BUNDLE%\nsis\
echo   installer MSI  : %BUNDLE%\msi\
if defined PORTABLE echo   portable copy  : %ROOT%\dist-app\GAcc.exe
echo.
echo   Double-click the exe or the installer - no cmd window will appear,
echo   because release builds set windows_subsystem = "windows".
echo.
echo   The web UI is embedded in the executable: no dev server is needed,
echo   so localhost:5173 is never opened.
echo.
>>"%LOG%" echo [5/5] done
if not defined OPEN goto :stop_ok
if exist "%BUNDLE%" start "" explorer "%BUNDLE%"
goto :stop_ok

:no_exe
echo.
echo [X] Build reported success but the executable is missing:
echo       %EXE%
echo     Look in %BUNDLE% and check build-app.log.
>>"%LOG%" echo ERROR exe missing after build
goto :stop_fail

rem ============================================================================
rem  errors
rem ============================================================================
:e_notwin
echo [X] The desktop app is Windows-only. Use run-web.sh on Linux/macOS.
>>"%LOG%" echo ERROR not windows
goto :stop_fail

:e_tauri
echo [X] src-tauri\tauri.conf.json not found under %ROOT%
>>"%LOG%" echo ERROR tauri project missing
goto :stop_fail

:e_vercheck
echo.
echo [X] The scripts in this folder do not agree on a version.
echo     Repair:  python tools\sync-versions.py
echo     or:      git pull
>>"%LOG%" echo ERROR script version check failed
goto :stop_fail

:e_fail
echo.
echo [X] The build failed. The reason is in the output above and in:
echo       %LOG%
echo     Common causes:
echo       - no network for crates.io (run cargo-net.bat)
echo       - node_modules incomplete (run: npm install)
>>"%LOG%" echo ERROR build step failed
goto :stop_fail

:stop_ok
echo.
echo Press any key to close this window . . .
pause >nul
exit /b 0

:stop_fail
echo.
echo Press any key to close this window . . .
pause >nul
exit /b 1
