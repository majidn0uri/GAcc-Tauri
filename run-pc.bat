@echo off
rem ============================================================================
rem  GAcc 2 | run-pc.bat   v2026-12-04.3
rem  Builds and runs the WINDOWS app (Tauri 2 + Rust core).
rem
rem  Missing prerequisites are installed AUTOMATICALLY with winget:
rem    Node.js LTS, Rustup (cargo), VS C++ Build Tools, WebView2 Runtime
rem
rem  switches:
rem    --check       verify the toolchain only (no installs, no build)
rem    --no-install  never install automatically; print manual links instead
rem    --setup       install missing prerequisites, then stop
rem    --install     force (re)install JS dependencies
rem    --build       installer bundle (NSIS/MSI) instead of dev run
rem    --no-open     do not open DevTools / Explorer window
rem
rem  every step is also written to run-pc.log next to this file,
rem  so even a window that flashes shut leaves evidence behind.
rem ============================================================================
set "BATVER=2026-12-04.3"
set "LOG=%~dp0run-pc.log"
set "ARGS=%*"

>>"%LOG%" echo ==== %DATE% %TIME%  start  bat=v%BATVER%  args=[%ARGS%]

setlocal DisableDelayedExpansion
chcp 65001 >nul
title GAcc 2 - Desktop
cd /d "%~dp0"

rem ---------- parse switches ----------
set "CHECK="
set "NOINSTALL="
set "SETUP="
set "FORCE_INSTALL="
set "BUNDLE="
set "NOOPEN="
for %%a in (%ARGS%) do (
    if /i "%%a"=="--check"      set "CHECK=1"
    if /i "%%a"=="--no-install" set "NOINSTALL=1"
    if /i "%%a"=="--setup"      set "SETUP=1"
    if /i "%%a"=="--install"    set "FORCE_INSTALL=1"
    if /i "%%a"=="--build"      set "BUNDLE=1"
    if /i "%%a"=="--no-open"    set "NOOPEN=1"
)

echo [0/6] run-pc.bat v%BATVER%
echo       log: %LOG%
>>"%LOG%" echo [0/6] bat=v%BATVER% bundle=%BUNDLE% check=%CHECK% noinstall=%NOINSTALL%

if /i not "%OS%"=="Windows_NT" (
    echo [X] The desktop app is Tauri for Windows: it runs on Windows only.
    echo     For the web version use run-web.bat
    >>"%LOG%" echo ERROR not Windows
    pause
    exit /b 1
)

rem ---------- 1) find the project root ----------
set "ROOT="
if exist "%~dp0package.json"      set "ROOT=%~dp0"
if not defined ROOT if exist "%~dp0project\package.json" set "ROOT=%~dp0project"
if not defined ROOT if exist "%~dp0..\package.json"      set "ROOT=%~dp0.."
if not defined ROOT (
    echo [X] package.json was not found.
    echo     Put this file next to the "package.json" of the repository.
    echo     Current folder: "%~dp0"
    >>"%LOG%" echo ERROR package.json not found in "%~dp0"
    pause
    exit /b 1
)
pushd "%ROOT%"
set "ROOT=%CD%"
popd
cd /d "%ROOT%"
echo [1/6] Project root: %ROOT%   ^(run-pc.bat v%BATVER%^)
>>"%LOG%" echo [1/6] root=%ROOT%

if not exist "%ROOT%\src-tauri\tauri.conf.json" (
    echo [X] Tauri project not found: "%ROOT%\src-tauri\tauri.conf.json"
    >>"%LOG%" echo ERROR src-tauri\tauri.conf.json missing under %ROOT%
    pause
    exit /b 1
)

rem ---------- 2) toolchain: check, install missing automatically ----------
echo [2/6] Checking toolchain ^(missing items are installed automatically^) ...
set "MISSING=0"
call :ensure_node
if errorlevel 1 set "MISSING=1"
call :ensure_rust
if errorlevel 1 set "MISSING=1"
call :ensure_msvc
if errorlevel 1 set "MISSING=1"
call :ensure_webview2
if errorlevel 1 set "MISSING=1"

if defined CHECK (
    if "%MISSING%"=="1" (
        echo.
        echo [check] Some prerequisites are missing - see the messages above.
        echo [check] Run without --check to install them automatically.
        >>"%LOG%" echo [check] missing
        pause
        exit /b 1
    )
    echo [check] All prerequisites OK. Nothing was built.
    >>"%LOG%" echo [check] ok - no build
    exit /b 0
)

if "%MISSING%"=="1" goto :fail

if defined SETUP (
    echo.
    echo [setup] Finished. If anything was just installed, close this window,
    echo         open a NEW terminal and run:  run-pc.bat --check
    >>"%LOG%" echo [setup] done
    pause
    exit /b 0
)

set "NODEVER="
for /f "tokens=*" %%v in ('node --version 2^>nul') do set "NODEVER=%%v"
set "NODEMAJOR=%NODEVER:~1,2%"
if %NODEMAJOR% LSS 20 (
    echo [X] Node.js %NODEVER% is too old. Version 20 or newer is required.
    echo     Update:  winget upgrade OpenJS.NodeJS.LTS
    >>"%LOG%" echo ERROR node too old: %NODEVER%
    goto :fail
)
set "RUSTVER="
for /f "tokens=*" %%v in ('rustc --version 2^>nul') do set "RUSTVER=%%v"
set "CARGOVER="
for /f "tokens=*" %%v in ('cargo --version 2^>nul') do set "CARGOVER=%%v"
echo [2/6] Node.js %NODEVER%  -  %RUSTVER%  -  %CARGOVER%
>>"%LOG%" echo [2/6] node=%NODEVER% rust=%RUSTVER% cargo=%CARGOVER%

rem ---------- 3) install JS dependencies when needed ----------
if defined FORCE_INSTALL (
    echo [3/6] Forced install: npm install ...
    >>"%LOG%" echo [3/6] npm install (forced)
    call npm install --no-audit --no-fund
    if errorlevel 1 goto :fail
) else if not exist "%ROOT%\node_modules" (
    echo [3/6] First run: npm install ...
    >>"%LOG%" echo [3/6] npm install (first run)
    call npm install --no-audit --no-fund
    if errorlevel 1 goto :fail
) else (
    echo [3/6] Dependencies present ^(use --install to refresh^)
    >>"%LOG%" echo [3/6] node_modules present
)

rem ---------- 4) Rust core self-test ----------
echo [4/6] Rust core: cargo test ...
>>"%LOG%" echo [4/6] cargo test start
pushd "%ROOT%\src-tauri"
cargo test --quiet
set "TESTFAIL=%errorlevel%"
popd
if not "%TESTFAIL%"=="0" goto :fail
>>"%LOG%" echo [4/6] cargo test OK

rem ---------- 5) build the frontend bundle ----------
echo [5/6] Frontend production build ...
>>"%LOG%" echo [5/6] frontend build start
call npm run build --workspace web
if errorlevel 1 goto :fail
>>"%LOG%" echo [5/6] frontend build OK

rem ---------- 6) run Tauri ----------
if defined BUNDLE (
    echo [6/6] Tauri bundle ^(NSIS/MSI^) - this may take a few minutes ...
    >>"%LOG%" echo [6/6] tauri build start
    call npm run tauri:build
    if errorlevel 1 goto :fail
    >>"%LOG%" echo [6/6] bundle OK
    echo.
    echo [done] installers:
    echo        %ROOT%\src-tauri\target\release\bundle\nsis\
    echo        %ROOT%\src-tauri\target\release\bundle\msi\
    if not defined NOOPEN explorer "%ROOT%\src-tauri\target\release\bundle"
    exit /b 0
) else (
    echo [6/6] Tauri dev - starting the desktop app ^(Ctrl+C to stop^)
    >>"%LOG%" echo [6/6] tauri dev start
    call npm run tauri:dev
    if errorlevel 1 goto :fail
    >>"%LOG%" echo app stopped
    exit /b 0
)

rem ============================================================================
rem  subroutines - each one installs the missing prerequisite automatically
rem ============================================================================

:ensure_node
where node >nul 2>nul
if not errorlevel 1 exit /b 0
if defined CHECK goto :err_node
if defined NOINSTALL goto :err_node
echo [auto] Node.js is missing - installing Node.js LTS ...
>>"%LOG%" echo [auto] winget install OpenJS.NodeJS.LTS
call :winget_install "OpenJS.NodeJS.LTS" "Node.js LTS"
set "PATH=%PATH%;%ProgramFiles%\nodejs;%ProgramFiles(x86)%\nodejs"
where node >nul 2>nul
if not errorlevel 1 (
    echo [auto] Node.js installed.
    >>"%LOG%" echo [auto] node OK after install
    exit /b 0
)
:err_node
echo [X] Node.js 20+ is required but was not found.
echo     Auto-install: rerun this file without --check / --no-install
echo     Manual:       winget install OpenJS.NodeJS.LTS    then reopen this window
>>"%LOG%" echo ERROR node missing
exit /b 1

:ensure_rust
where cargo >nul 2>nul
if not errorlevel 1 exit /b 0
if defined CHECK goto :err_rust
if defined NOINSTALL goto :err_rust
echo [auto] Rust is missing - installing rustup ...
>>"%LOG%" echo [auto] winget install Rustlang.Rustup
call :winget_install "Rustlang.Rustup" "Rust (rustup)"
set "PATH=%PATH%;%USERPROFILE%\.cargo\bin"
where cargo >nul 2>nul
if not errorlevel 1 (
    echo [auto] Rust installed.
    >>"%LOG%" echo [auto] cargo OK after install
    exit /b 0
)
if exist "%USERPROFILE%\.cargo\bin\rustup.exe" (
    echo [auto] rustup found - installing the stable toolchain once ...
    >>"%LOG%" echo [auto] rustup default stable
    call "%USERPROFILE%\.cargo\bin\rustup.exe" default stable
)
where cargo >nul 2>nul
if not errorlevel 1 (
    echo [auto] Rust installed.
    >>"%LOG%" echo [auto] cargo OK after toolchain setup
    exit /b 0
)
:err_rust
echo [X] Rust is required but was not found.
echo     Auto-install: rerun this file without --check / --no-install
echo     Manual:       winget install Rustlang.Rustup    then reopen this window
echo     Download:     https://rustup.rs
>>"%LOG%" echo ERROR rust missing
exit /b 1

:ensure_msvc
set "MSVC="
call :find_msvc
if defined MSVC (
    echo [ok] MSVC C++ toolset found.
    exit /b 0
)
if defined CHECK goto :err_msvc
if defined NOINSTALL goto :err_msvc
echo [auto] C++ Build Tools are missing - installing Visual Studio Build Tools...
>>"%LOG%" echo [auto] winget install Microsoft.VisualStudio.2022.BuildTools
call :winget_install_bt
call :find_msvc
if defined MSVC (
    echo [auto] C++ Build Tools installed.
    >>"%LOG%" echo [auto] msvc OK after install
    exit /b 0
)
:err_msvc
echo [X] MSVC C++ Build Tools are required to build Rust on Windows.
echo     Auto-install: rerun this file without --check / --no-install
echo     Manual:       winget install Microsoft.VisualStudio.2022.BuildTools
echo     In the installer pick the workload: Desktop development with C++
>>"%LOG%" echo ERROR msvc missing
exit /b 1

:find_msvc
set "MSVC="
if exist "%ProgramFiles%\Microsoft Visual Studio\2022\BuildTools\VC\Tools\MSVC" set "MSVC=1"
if not defined MSVC if exist "%ProgramFiles%\Microsoft Visual Studio\2022\Community\VC\Tools\MSVC" set "MSVC=1"
if not defined MSVC if exist "%ProgramFiles%\Microsoft Visual Studio\2022\Professional\VC\Tools\MSVC" set "MSVC=1"
if not defined MSVC if exist "%ProgramFiles%\Microsoft Visual Studio\2022\Enterprise\VC\Tools\MSVC" set "MSVC=1"
if not defined MSVC if exist "%ProgramFiles(x86)%\Microsoft Visual Studio\2019\BuildTools\VC\Tools\MSVC" set "MSVC=1"
if not defined MSVC if exist "%ProgramFiles(x86)%\Microsoft Visual Studio\2019\Community\VC\Tools\MSVC" set "MSVC=1"
exit /b 0

:ensure_webview2
set "WV2="
call :find_webview2
if defined WV2 (
    echo [ok] WebView2 Runtime found.
    exit /b 0
)
if defined CHECK goto :err_webview2
if defined NOINSTALL goto :err_webview2
echo [auto] WebView2 Runtime is missing - installing ...
>>"%LOG%" echo [auto] winget install Microsoft.EdgeWebView2Runtime
call :winget_install "Microsoft.EdgeWebView2Runtime" "WebView2 Runtime"
call :find_webview2
if defined WV2 (
    echo [auto] WebView2 installed.
    >>"%LOG%" echo [auto] webview2 OK after install
    exit /b 0
)
:err_webview2
echo [X] WebView2 Runtime is required by the desktop app.
echo     Auto-install: rerun this file without --check / --no-install
echo     Manual:       winget install Microsoft.EdgeWebView2Runtime
echo     Or: https://developer.microsoft.com/microsoft-edge/webview2/
>>"%LOG%" echo ERROR webview2 missing
exit /b 1

:find_webview2
set "WV2="
reg query "HKLM\SOFTWARE\WOW6432Node\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}" /v pv >nul 2>nul && set "WV2=1"
if not defined WV2 reg query "HKLM\SOFTWARE\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}" /v pv >nul 2>nul && set "WV2=1"
if not defined WV2 reg query "HKCU\SOFTWARE\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}" /v pv >nul 2>nul && set "WV2=1"
exit /b 0

:winget_install
set "WG_ID=%~1"
set "WG_NAME=%~2"
where winget >nul 2>nul
if errorlevel 1 (
    echo [X] winget is not available - cannot auto-install %WG_NAME%.
    echo     Install "App Installer" from the Microsoft Store, then rerun this file.
    >>"%LOG%" echo ERROR winget missing for %WG_ID%
    exit /b 1
)
winget install --id %WG_ID% -e --silent --accept-source-agreements --accept-package-agreements
>>"%LOG%" echo [auto] winget exit code %ERRORLEVEL% for %WG_ID%
exit /b 0

:winget_install_bt
where winget >nul 2>nul
if errorlevel 1 (
    echo [X] winget is not available - cannot auto-install Build Tools.
    echo     Install "App Installer" from the Microsoft Store, then rerun this file.
    >>"%LOG%" echo ERROR winget missing for BuildTools
    exit /b 1
)
winget install --id Microsoft.VisualStudio.2022.BuildTools -e --silent --accept-source-agreements --accept-package-agreements --override "--wait --passive --add Microsoft.VisualStudio.Workload.VCTools --includeRecommended"
>>"%LOG%" echo [auto] winget exit code %ERRORLEVEL% for BuildTools
exit /b 0

:fail
echo.
echo [X] The desktop build failed. The messages above say why.
echo     Usual causes:
echo       - a prerequisite could not be installed automatically
echo         ^(winget needs internet; MSVC needs an admin/UAC approval^)
echo       - no internet for crates.io / npm
echo       - folder is read-only or the path has odd characters
>>"%LOG%" echo FAIL step failed
echo.
echo     The app is NOT running. Read the log first:
echo       %LOG%
if exist "%LOG%" start "" notepad "%LOG%"
pause
exit /b 1
