@echo off
rem ============================================================================
rem  GAcc 2 | run-web.bat   v2026-12-04.2
rem  Runs the WEB version (React + Vite + PWA).
rem  Requirements: Node.js 20+ (winget install OpenJS.NodeJS.LTS)
rem
rem  switches:
rem    --check     verify Node.js/npm and project files only, no build
rem    --install   force (re)install dependencies
rem    --build     production build + preview server
rem    --port=N    dev/preview port (default: 5173 dev / 4173 preview)
rem    --no-open   do not open the browser
rem
rem  every step is also written to run-web.log next to this file,
rem  so even a window that flashes shut leaves evidence behind.
rem ============================================================================
set "BATVER=2026-12-04.2"
set "LOG=%~dp0run-web.log"
set "ARGS=%*"

>>"%LOG%" echo ==== %DATE% %TIME%  start  bat=v%BATVER%  args=[%ARGS%]

setlocal DisableDelayedExpansion
chcp 65001 >nul
title GAcc 2 - Web
cd /d "%~dp0"

rem ---------- parse switches ----------
set "CHECK="
set "FORCE_INSTALL="
set "PROD="
set "NOOPEN="
set "PORT="
set "SETUP="
for %%a in (%ARGS%) do (
    if /i "%%a"=="--check"   set "CHECK=1"
    if /i "%%a"=="--install" set "FORCE_INSTALL=1"
    if /i "%%a"=="--build"   set "PROD=1"
    if /i "%%a"=="--no-open" set "NOOPEN=1"
    if /i "%%a"=="--setup"   set "SETUP=1"
    echo %%a| findstr /b /i /c:"--port=" >nul && set "PORT=%%a"
)
if defined PORT set "PORT=%PORT:--port=%"
if not defined PORT if defined PROD set "PORT=4173"
if not defined PORT set "PORT=5173"

echo [0/5] run-web.bat v%BATVER%
echo       log: %LOG%
>>"%LOG%" echo [0/5] bat=v%BATVER% mode=%PROD%

if /i not "%OS%"=="Windows_NT" (
    echo [X] This script is for Windows. On Linux/macOS run:  ./run-web.sh
    >>"%LOG%" echo ERROR not Windows
    pause
    exit /b 1
)

rem ---------- optional: install Node.js via winget ----------
if defined SETUP (
    echo [setup] Installing prerequisites with winget ...
    >>"%LOG%" echo [setup] start
    where winget >nul 2>nul
    if errorlevel 1 (
        echo [X] winget was not found. Install "App Installer" from the Microsoft Store,
        echo     or install Node.js manually: https://nodejs.org/
        >>"%LOG%" echo ERROR winget missing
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
    echo.
    echo [setup] Finished. Close this window, open a NEW terminal, then run:
    echo         run-web.bat --check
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
echo [1/5] Project root: %ROOT%   ^(run-web.bat v%BATVER%^)
>>"%LOG%" echo [1/5] root=%ROOT%

if not exist "%ROOT%\web\package.json" (
    echo [X] Web workspace not found: "%ROOT%\web\package.json"
    >>"%LOG%" echo ERROR web\package.json missing under %ROOT%
    pause
    exit /b 1
)

rem ---------- 2) check Node.js / npm ----------
where node >nul 2>nul
if errorlevel 1 (
    echo [X] Node.js was not found on PATH.
    echo     Easy fix:  run-web.bat --setup
    echo     Or manual: winget install OpenJS.NodeJS.LTS
    echo     Or download: https://nodejs.org/  ^(LTS^)
    >>"%LOG%" echo ERROR node not on PATH
    pause
    exit /b 1
)
set "NODEVER="
for /f "tokens=*" %%v in ('node --version 2^>nul') do set "NODEVER=%%v"
set "NODEMAJOR=%NODEVER:~1,2%"
if %NODEMAJOR% LSS 20 (
    echo [X] Node.js %NODEVER% is too old. Version 20 or newer is required.
    echo     Update:  winget upgrade OpenJS.NodeJS.LTS
    >>"%LOG%" echo ERROR node too old: %NODEVER%
    pause
    exit /b 1
)
set "NPMVER="
for /f "tokens=*" %%v in ('npm --version 2^>nul') do set "NPMVER=%%v"
echo [2/5] Node.js %NODEVER%  -  npm %NPMVER%
>>"%LOG%" echo [2/5] node=%NODEVER% npm=%NPMVER%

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

rem ---------- 3) install dependencies when needed ----------
if defined FORCE_INSTALL (
    echo [3/5] Forced install: npm install ...
    >>"%LOG%" echo [3/5] npm install (forced)
    call npm install --no-audit --no-fund
    if errorlevel 1 goto :fail
) else if not exist "%ROOT%\node_modules" (
    echo [3/5] First run: npm install ...
    >>"%LOG%" echo [3/5] npm install (first run)
    call npm install --no-audit --no-fund
    if errorlevel 1 goto :fail
) else (
    echo [3/5] Dependencies present ^(use --install to refresh^)
    >>"%LOG%" echo [3/5] node_modules present
)

rem ---------- 4) optional production build ----------
if defined PROD (
    echo [4/5] Production build: lint + typecheck + vite build ...
    >>"%LOG%" echo [4/5] build start
    call npm run lint --workspace web
    if errorlevel 1 goto :fail
    call npm run build --workspace web
    if errorlevel 1 goto :fail
    >>"%LOG%" echo [4/5] build OK
) else (
    echo [4/5] Dev mode - skipped production build
    >>"%LOG%" echo [4/5] dev mode
)

rem ---------- 5) start the server ----------
if defined PROD (
    echo [5/5] Preview server on http://localhost:%PORT%/  ^(build output^)
    >>"%LOG%" echo [5/5] preview start on http://localhost:%PORT%
    if not defined NOOPEN start "" "http://localhost:%PORT%/"
    call npm run preview --workspace web -- --port %PORT% --host
) else (
    echo [5/5] Dev server on http://localhost:%PORT%/  ^(login page first^)
    >>"%LOG%" echo [5/5] dev server start on http://localhost:%PORT%
    if not defined NOOPEN start "" "http://localhost:%PORT%/login"
    call npm run dev --workspace web -- --port %PORT% --host
)
if errorlevel 1 goto :fail
>>"%LOG%" echo server stopped
exit /b 0

:fail
echo.
echo [X] The web server failed. The messages above say why.
echo     Usual causes:
echo       - Node.js 20+ missing          ^(winget install OpenJS.NodeJS.LTS^)
echo       - no internet for npm install
echo       - folder is read-only / path has odd characters
>>"%LOG%" echo FAIL step failed
echo.
echo     The app is NOT running. Read the log first:
echo       %LOG%
if exist "%LOG%" start "" notepad "%LOG%"
pause
exit /b 1
