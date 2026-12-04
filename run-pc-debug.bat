@echo off
rem ============================================================================
rem  GAcc 2 | run-pc-debug.bat   v2026-12-04.4
rem  If run-pc.bat closes immediately, run THIS file instead.
rem  It never exits early: every step pauses so you can read the error,
rem  and the full transcript goes to run-pc-debug.log.
rem ============================================================================
setlocal DisableDelayedExpansion
set "LOG=%~dp0run-pc-debug.log"
chcp 65001 >nul
title GAcc 2 - Desktop DEBUG
cd /d "%~dp0"

>>"%LOG%" echo ==== %DATE% %TIME%  DEBUG start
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
cargo --version
echo.
echo [debug 4] MSVC C++ toolset ...
if exist "%ProgramFiles%\Microsoft Visual Studio\2022\BuildTools\VC\Tools\MSVC" echo FOUND: BuildTools 2022
if exist "%ProgramFiles%\Microsoft Visual Studio\2022\Community\VC\Tools\MSVC" echo FOUND: Community 2022
if not exist "%ProgramFiles%\Microsoft Visual Studio\2022\BuildTools\VC\Tools\MSVC" if not exist "%ProgramFiles%\Microsoft Visual Studio\2022\Community\VC\Tools\MSVC" echo NOT FOUND: Visual Studio C++ tools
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
