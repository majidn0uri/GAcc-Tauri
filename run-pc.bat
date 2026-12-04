@echo off
rem ============================================================================
rem  GAcc 2 | run-pc.bat   v2026-12-04.2
rem  Builds and runs the WINDOWS app (Tauri 2 + Rust core).
rem  Requirements:
rem    - Node.js 20+         (winget install OpenJS.NodeJS.LTS)
rem    - Rust (rustup)       https://rustup.rs
rem    - MS C++ Build Tools  (Desktop development with C++)
rem    - WebView2 Runtime    (preinstalled on Windows 10/11)
rem
rem  switches:
rem    --check     verify Node/Rust/WebView2 and project files only, no build
rem    --install   force (re)install JS dependencies
rem    --build     signed installer bundle (NSIS/MSI) instead of dev run
rem    --no-open   do not open DevTools / Explorer
rem
rem  every step is also written to run-pc.log next to this file,
rem  so even a window that flashes shut leaves evidence behind.
rem ============================================================================
set "BATVER=2026-12-04.2"
set "LOG=%~dp0run-pc.log"
set "ARGS=%*"

>>"%LOG%" echo ==== %DATE% %TIME%  start  bat=v%BATVER%  args=[%ARGS%]

setlocal DisableDelayedExpansion
chcp 65001 >nul
title GAcc 2 - Desktop
cd /d "%~dp0"

rem ---------- parse switches ----------
set "CHECK="
set "FORCE_INSTALL="
set "BUNDLE="
set "NOOPEN="
set "SETUP="
for %%a in (%ARGS%) do (
    if /i "%%a"=="--check"   set "CHECK=1"
    if /i "%%a"=="--install" set "FORCE_INSTALL=1"
    if /i "%%a"=="--build"   set "BUNDLE=1"
    if /i "%%a"=="--no-open" set "NOOPEN=1"
    if /i "%%a"=="--setup"   set "SETUP=1"
)

echo [0/6] run-pc.bat v%BATVER%
echo       log: %LOG%
>>"%LOG%" echo [0/6] bat=v%BATVER% mode=%BUNDLE%

if /i not "%OS%"=="Windows_NT" (
    echo [X] The desktop app is Tauri for Windows: it runs on Windows only.
    echo     For the web version use run-web.bat
    >>"%LOG%" echo ERROR not Windows
    pause
    exit /b 1
)

rem ---------- optional: install prerequisites via winget ----------
if defined SETUP (
    echo [setup] Installing prerequisites with winget ...
    >>"%LOG%" echo [setup] start
    where winget >nul 2>nul
    if errorlevel 1 (
        echo [X] winget was not found. Install "App Installer" from the Microsoft Store,
        echo     or install the tools manually; URLs are printed below.
        >>"%LOG%" echo ERROR winget missing
        echo     Node.js   : https://nodejs.org/
        echo     Rust      : https://rustup.rs
        echo     BuildTools: https://v2.tauri.app/start/prerequisites/
        echo     WebView2  : https://developer.microsoft.com/microsoft-edge/webview2/
        pause
        exit /b 1
    )

    where node >nul 2>nul
    if errorlevel 1 (
        echo [setup] Node.js LTS ...
        >>"%LOG%" echo [setup] winget Node.js LTS
        winget install --id OpenJS.NodeJS.LTS -e --accept-source-agreements --accept-package-agreements
    ) else (
        echo [setup] Node.js already present - skipped
    )

    where cargo >nul 2>nul
    if errorlevel 1 (
        echo [setup] Rust (rustup) ...
        >>"%LOG%" echo [setup] winget Rustlang.Rustup
        winget install --id Rustlang.Rustup -e --accept-source-agreements --accept-package-agreements
    ) else (
        echo [setup] Rust already present - skipped
    )

    where link.exe >nul 2>nul
    if errorlevel 1 (
        echo [setup] Visual Studio Build Tools with the C++ workload ^(UAC prompt^) ...
        >>"%LOG%" echo [setup] winget VS BuildTools VCTools
        winget install --id Microsoft.VisualStudio.2022.BuildTools -e --accept-source-agreements --accept-package-agreements --override "--wait --passive --add Microsoft.VisualStudio.Workload.VCTools --includeRecommended"
    ) else (
        echo [setup] MSVC linker already present - skipped
    )

    reg query "HKLM\SOFTWARE\WOW6432Node\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}" /v pv >nul 2>nul
    if errorlevel 1 (
        echo [setup] WebView2 Runtime ...
        >>"%LOG%" echo [setup] winget WebView2
        winget install --id Microsoft.EdgeWebView2Runtime -e --accept-source-agreements --accept-package-agreements
    ) else (
        echo [setup] WebView2 already present - skipped
    )

    echo.
    echo [setup] Finished. Close this window, open a NEW terminal, then run:
    echo         run-pc.bat --check
    >>"%LOG%" echo [setup] done
    pause
    exit /b 0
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

rem ---------- 2) check toolchain ----------
where node >nul 2>nul
if errorlevel 1 (
    echo [X] Node.js was not found on PATH.
    echo     Easy fix:  run-pc.bat --setup
    echo     Or manual: winget install OpenJS.NodeJS.LTS
    >>"%LOG%" echo ERROR node not on PATH
    pause
    exit /b 1
)
set "NODEVER="
for /f "tokens=*" %%v in ('node --version 2^>nul') do set "NODEVER=%%v"
set "NODEMAJOR=%NODEVER:~1,2%"
if %NODEMAJOR% LSS 20 (
    echo [X] Node.js %NODEVER% is too old. Version 20 or newer is required.
    >>"%LOG%" echo ERROR node too old: %NODEVER%
    pause
    exit /b 1
)

where cargo >nul 2>nul
if errorlevel 1 (
    echo [X] Rust was not found on PATH.
    echo     Easy fix:  run-pc.bat --setup    ^(auto-installs Node, Rust, Build Tools, WebView2^)
    echo     Or manual: winget install Rustlang.Rustup   ^(then restart the terminal^)
    echo     Docs: https://v2.tauri.app/start/prerequisites/
    >>"%LOG%" echo ERROR cargo not on PATH
    pause
    exit /b 1
)
set "RUSTVER="
for /f "tokens=*" %%v in ('rustc --version 2^>nul') do set "RUSTVER=%%v"
set "CARGOVER="
for /f "tokens=*" %%v in ('cargo --version 2^>nul') do set "CARGOVER=%%v"
echo [2/6] Node.js %NODEVER%  -  %RUSTVER%  -  %CARGOVER%
>>"%LOG%" echo [2/6] node=%NODEVER% rust=%RUSTVER% cargo=%CARGOVER%

rem MSVC linker must resolve for "cargo build"
where link.exe >nul 2>nul
if errorlevel 1 (
    echo [warn] link.exe is not on PATH - if the build fails, install
    echo        "Desktop development with C++" from Visual Studio Build Tools:
    echo        winget install Microsoft.VisualStudio.2022.BuildTools
    >>"%LOG%" echo WARN link.exe not on PATH
)

rem WebView2 runtime (Evergreen)
reg query "HKLM\SOFTWARE\WOW6432Node\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}" /v pv >nul 2>nul
if errorlevel 1 (
    echo [warn] WebView2 Runtime not detected. Windows 10/11 usually ships it;
    echo        install from: https://developer.microsoft.com/microsoft-edge/webview2/
    >>"%LOG%" echo WARN webview2 not detected
)

if defined CHECK (
    if not exist "%ROOT%\node_modules" (
        echo [check] node_modules missing - first run will install dependencies.
    ) else (
        echo [check] node_modules present.
    )
    echo [check] All prerequisites OK. Nothing was built.
    >>"%LOG%" echo [check] ok - no build
    exit /b 0
)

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

:fail
echo.
echo [X] The desktop build failed. The messages above say why.
echo     Usual causes:
echo       - Rust missing                ^(winget install Rustlang.Rustup^)
echo       - MSVC Build Tools missing    ^(winget install Microsoft.VisualStudio.2022.BuildTools^)
echo       - WebView2 Runtime missing    ^(https://developer.microsoft.com/microsoft-edge/webview2/^)
echo       - no internet for crates.io/npm
>>"%LOG%" echo FAIL step failed
echo.
echo     The app is NOT running. Read the log first:
echo       %LOG%
if exist "%LOG%" start "" notepad "%LOG%"
pause
exit /b 1
