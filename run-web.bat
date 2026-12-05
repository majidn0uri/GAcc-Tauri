@echo off
rem ============================================================================
rem  GAcc 2 | run-web.bat   v2026-12-05.10
rem  Runs the WEB version (React + Vite + PWA).
rem  Missing prerequisites are installed AUTOMATICALLY with winget.
rem
rem  switches:
rem    --check       verify the toolchain only (no installs, no build)
rem    --no-install  never install automatically; print manual links instead
rem    --setup       install missing prerequisites, then stop
rem    --install     force (re)install dependencies
rem    --build       production build + preview server
rem    --port=N      dev/preview port (default: 5173 dev / 4173 preview)
rem    --no-open     do not open the browser
rem
rem  every step is also written to run-web.log next to this file,
rem  so even a window that flashes shut leaves evidence behind.
rem ============================================================================
set "BATVER=2026-12-05.10"
set "LOG=%~dp0run-web.log"
set "HERE=%~dp0"
set "ARGS=%*"

>>"%LOG%" echo ==== %DATE% %TIME%  start  bat=v%BATVER%  args=[%ARGS%]

setlocal DisableDelayedExpansion
chcp 65001 >nul
title GAcc 2 - Web
cd /d "%HERE%"

rem ---------- parse switches ----------
set "CHECK="
set "NOINSTALL="
set "SETUP="
set "FORCE_INSTALL="
set "PROD="
set "NOOPEN="
set "PORT="
for %%a in (%ARGS%) do (
    if /i "%%a"=="--check"      set "CHECK=1"
    if /i "%%a"=="--no-install" set "NOINSTALL=1"
    if /i "%%a"=="--setup"      set "SETUP=1"
    if /i "%%a"=="--install"    set "FORCE_INSTALL=1"
    if /i "%%a"=="--build"      set "PROD=1"
    if /i "%%a"=="--no-open"    set "NOOPEN=1"
    echo %%a| findstr /b /i /c:"--port=" >nul && set "PORT=%%a"
)
if defined PORT set "PORT=%PORT:--port=%"
if not defined PORT if defined PROD set "PORT=4173"
if not defined PORT set "PORT=5173"

echo [0/5] run-web.bat v%BATVER%
echo       log: %LOG%
>>"%LOG%" echo [0/5] bat=v%BATVER% mode=%PROD% check=%CHECK% noinstall=%NOINSTALL%

if /i not "%OS%"=="Windows_NT" goto :e_notwin

rem ---------- 1) find the project root ----------
set "ROOT="
if exist "%HERE%package.json"        set "ROOT=%HERE%"
if not defined ROOT if exist "%HERE%project\package.json" set "ROOT=%HERE%project"
if not defined ROOT if exist "%HERE%..\package.json"      set "ROOT=%HERE%.."
if not defined ROOT goto :e_rootsar

pushd "%ROOT%"
set "ROOT=%CD%"
popd
cd /d "%ROOT%"
echo [1/5] Project root: %ROOT%   ^(run-web.bat v%BATVER%^)
>>"%LOG%" echo [1/5] root=%ROOT%

if not exist "%ROOT%\web\package.json" goto :e_webpkg

rem ---------- 2) check Node.js / npm, install when missing ----------
echo [2/5] Checking Node.js ^(installed automatically when missing^) ...
call :ensure_node
if errorlevel 1 goto :e_fail

set "NODEVER="
for /f "tokens=*" %%v in ('node --version 2^>nul') do set "NODEVER=%%v"
set "NODEMAJOR=%NODEVER:~1,2%"
if %NODEMAJOR% LSS 20 goto :e_nodOld
set "NPMVER="
for /f "tokens=*" %%v in ('npm --version 2^>nul') do set "NPMVER=%%v"
echo [2/5] Node.js %NODEVER%  -  npm %NPMVER%
>>"%LOG%" echo [2/5] node=%NODEVER% npm=%NPMVER%

if defined CHECK goto :checkdone

if defined SETUP goto :setupdone

rem ---------- 3) install dependencies when needed ----------
if defined FORCE_INSTALL goto :npm_install
if not exist "%ROOT%\node_modules" goto :npm_install
echo [3/5] Dependencies present ^(use --install to refresh^)
>>"%LOG%" echo [3/5] node_modules present
goto :after_install

:npm_install
echo [3/5] npm install ...
>>"%LOG%" echo [3/5] npm install
call npm install --no-audit --no-fund
if errorlevel 1 goto :e_fail
goto :after_install
:after_install

rem ---------- 4) optional production build ----------
if not defined PROD goto :no_build
echo [4/5] Production build: lint + typecheck + vite build ...
>>"%LOG%" echo [4/5] build start
call npm run lint --workspace web
if errorlevel 1 goto :e_fail
call npm run build --workspace web
if errorlevel 1 goto :e_fail
>>"%LOG%" echo [4/5] build OK
goto :serve

:no_build
echo [4/5] Dev mode - skipped production build
>>"%LOG%" echo [4/5] dev mode
goto :serve

rem ---------- 5) start the server ----------
:serve
if not defined PROD goto :serve_dev
echo [5/5] Preview server on http://localhost:%PORT%/  ^(build output^)
>>"%LOG%" echo [5/5] preview start on http://localhost:%PORT%
if not defined NOOPEN start "" "http://localhost:%PORT%/"
call npm run preview --workspace web -- --port %PORT% --host
if errorlevel 1 goto :e_fail
>>"%LOG%" echo server stopped
exit /b 0

:serve_dev
echo [5/5] Dev server on http://localhost:%PORT%/  ^(login page first^)
>>"%LOG%" echo [5/5] dev server start on http://localhost:%PORT%
if not defined NOOPEN start "" "http://localhost:%PORT%/login"
call npm run dev --workspace web -- --port %PORT% --host
if errorlevel 1 goto :e_fail
>>"%LOG%" echo server stopped
exit /b 0

:checkdone
if not exist "%ROOT%\node_modules" goto :check_missing
echo [check] node_modules present.
goto :check_ok
:check_missing
echo [check] node_modules missing - first run will install dependencies.
goto :check_ok
:check_ok
echo [check] All prerequisites OK. Nothing was built.
>>"%LOG%" echo [check] ok - no build
exit /b 0

:setupdone
echo.
echo [setup] Finished. If Node.js was just installed, close this window,
echo         open a NEW terminal and run:  run-web.bat --check
>>"%LOG%" echo [setup] done
pause
exit /b 0

rem ============================================================================
rem  errors - always paused, always logged
rem ============================================================================
:e_notwin
echo [X] This script is for Windows. On Linux/macOS run:  ./run-web.sh
>>"%LOG%" echo ERROR not Windows
goto :stop

:e_rootsar
echo [X] package.json was not found.
echo     Put this file next to the "package.json" of the repository.
echo     Current folder: "%HERE%"
>>"%LOG%" echo ERROR package.json not found in "%HERE%"
goto :stop

:e_webpkg
echo [X] Web workspace not found: "%ROOT%\web\package.json"
>>"%LOG%" echo ERROR web\package.json missing under %ROOT%
goto :stop

:e_nodOld
echo [X] Node.js %NODEVER% is too old. Version 20 or newer is required.
echo     Update:  winget upgrade OpenJS.NodeJS.LTS
>>"%LOG%" echo ERROR node too old: %NODEVER%
goto :stop

:e_fail
echo.
echo [X] A step failed. The messages above say why.
echo     Usual causes:
echo       - winget could not install a prerequisite (needs internet / UAC)
echo       - no internet for npm install
echo       - folder is read-only or the path has odd characters
>>"%LOG%" echo FAIL step failed
echo.
echo     The app is NOT running. Read the log:
echo       %LOG%
if exist "%LOG%" start "" notepad "%LOG%"
goto :stop

:stop
echo.
echo Press any key to close this window . . .
pause >nul
exit /b 1

rem ============================================================================
rem  subroutines - install the missing prerequisite automatically
rem  each one ends with "exit /b 0" or "exit /b 1" (no fall-through)
rem ============================================================================

:ensure_node
where node >nul 2>nul
if not errorlevel 1 exit /b 0
if defined CHECK exit /b 1
if defined NOINSTALL exit /b 1
echo [auto] Node.js is missing - installing Node.js LTS ...
>>"%LOG%" echo [auto] winget install OpenJS.NodeJS.LTS
call :winget_install "OpenJS.NodeJS.LTS" "Node.js LTS"
set "PATH=%PATH%;%ProgramFiles%\nodejs;%ProgramFiles(x86)%\nodejs"
where node >nul 2>nul
if not errorlevel 1 goto :node_ok
echo [X] Node.js is required but could not be installed automatically.
echo     Manual:   winget install OpenJS.NodeJS.LTS   then reopen this window
echo     Download: https://nodejs.org/
>>"%LOG%" echo ERROR node install failed
exit /b 1
:node_ok
echo [auto] Node.js installed.
>>"%LOG%" echo [auto] node OK after install
exit /b 0

:winget_install
where winget >nul 2>nul
if errorlevel 1 goto :no_winget
winget install --id %~1 -e --silent --accept-source-agreements --accept-package-agreements
>>"%LOG%" echo [auto] winget exit code %ERRORLEVEL% for %~1
exit /b 0
:no_winget
echo [X] winget is not available - cannot auto-install %~2.
echo     Install "App Installer" from the Microsoft Store, then rerun this file.
>>"%LOG%" echo ERROR winget missing for %~1
exit /b 1
