@echo off
rem ============================================================================
rem  GAcc 2 | push-fixes.bat   v2026-12-06.11
rem
rem  Pushes the neck fixes that the build sandbox could not push (it can read
rem  GitHub but has no credentials to write).
rem
rem  Run it once, on a machine that can reach GitHub. It asks for a token,
rem  checks it, shows what will go up, and pushes.
rem
rem        push-fixes.bat
rem        push-fixes.bat --check     show what would be pushed, push nothing
rem
rem  A classic token needs "repo". A fine-grained token needs
rem  Contents: Read and write on this repository.
rem
rem  The token is used for one command and never written to disk. It does
rem  remain in this window's environment until you close it.
rem ============================================================================
set "BATVER=2026-12-06.11"
set "LOG=%~dp0push-fixes.log"
set "HERE=%~dp0"

setlocal DisableDelayedExpansion
chcp 65001 >nul
title GAcc 2 - push fixes
cd /d "%HERE%"

set "CHECKONLY="
for %%A in (%*) do if /i "%%~A"=="--check" set "CHECKONLY=1"

>>"%LOG%" echo ==== %DATE% %TIME%  start  push-fixes.bat v%BATVER%
echo.
echo ============================================================
echo  GAcc 2 - push the neck fixes   v%BATVER%
if defined CHECKONLY echo  mode: CHECK ONLY - nothing will be pushed
echo ============================================================

where git >nul 2>nul
if errorlevel 1 goto :e_nogit
if not exist "%HERE%.git" goto :e_notrepo

echo.
echo [1/4] fetching origin ...
git fetch origin main >>"%LOG%" 2>&1
if errorlevel 1 goto :e_net
git rev-list --count origin/main..HEAD >"%TEMP%\gacc-ahead.txt" 2>nul
set "AHEAD=0"
if exist "%TEMP%\gacc-ahead.txt" set /p AHEAD=<"%TEMP%\gacc-ahead.txt"
del /q "%TEMP%\gacc-ahead.txt" >nul 2>&1
if not defined AHEAD set "AHEAD=0"
echo       %AHEAD% commit^(s^) ahead of origin/main
if "%AHEAD%"=="0" goto :nothing
echo.
echo       commits that will go up:
git log --oneline origin/main..HEAD
>>"%LOG%" echo ahead=%AHEAD%
if defined CHECKONLY goto :checkdone

echo.
echo [2/4] GitHub token
if defined GITHUB_TOKEN goto :have_token
echo       Paste a token below and press Enter.
echo       To avoid this prompt next time:  set GITHUB_TOKEN=ghp_xxx
echo.
set /p GITHUB_TOKEN=      token: 
if not defined GITHUB_TOKEN goto :e_notoken
:have_token
rem never echo it
>>"%LOG%" echo token supplied

echo.
echo [3/4] checking the token ...
set "SLUG=majidn0uri/acc-Tauri2-Rust-React-PostgreSQL"
set "CODE="
for /f "usebackq delims=" %%C in (`curl -s -o nul -w "%%{http_code}" -H "Authorization: Bearer %GITHUB_TOKEN%" https://api.github.com/repos/%SLUG%`) do set "CODE=%%C"
if not defined CODE goto :no_curl
echo       GitHub answered %CODE%
if "%CODE%"=="401" goto :e_badtoken
if "%CODE%"=="404" goto :e_notfound

echo.
echo [4/4] pushing to origin/main ...
git push https://x-access-token:%GITHUB_TOKEN%@github.com/%SLUG%.git HEAD:refs/heads/main >>"%LOG%" 2>&1
if errorlevel 1 goto :e_push
echo       pushed.
echo.
echo [OK] origin/main is now at:
git rev-parse --short HEAD
echo.
echo      On every other machine:  git pull
>>"%LOG%" echo ==== push-fixes SUCCESS
goto :stop

:no_curl
echo [X] curl is not on PATH - cannot verify the token first.
echo     Windows 10 1803+ ships it in System32; check PATH.
>>"%LOG%" echo ERROR curl missing
goto :stop

:nothing
echo.
echo [OK] Nothing to push - origin/main already has everything.
>>"%LOG%" echo ==== nothing to push
goto :stop

:checkdone
echo.
echo [OK] --check: the commits above would be pushed. Nothing was sent.
>>"%LOG%" echo ==== check only
goto :stop

:e_badtoken
echo.
echo [X] 401 - the token is invalid or expired.
echo     Regenerate at https://github.com/settings/tokens
>>"%LOG%" echo ERROR token 401
goto :stop

:e_notfound
echo.
echo [X] 404 - this token cannot see the repository.
echo     It belongs to a different account, or has no access to it.
>>"%LOG%" echo ERROR token 404
goto :stop

:e_notoken
echo.
echo [X] No token entered.
>>"%LOG%" echo ERROR empty token
goto :stop

:e_nogit
echo.
echo [X] git is not on PATH.
echo         winget install --id Git.Git -e
>>"%LOG%" echo ERROR git missing
goto :stop

:e_notrepo
echo.
echo [X] Not a git repository - there is no .git folder here.
>>"%LOG%" echo ERROR not a repository
goto :stop

:e_net
echo.
echo [X] Could not reach origin. See push-fixes.log
>>"%LOG%" echo ERROR fetch failed
goto :stop

:e_push
echo.
echo [X] Push failed. See push-fixes.log
echo     If it was rejected as non-fast-forward, someone pushed first:
echo         git pull --rebase
echo     then run this file again.
>>"%LOG%" echo ERROR push failed
goto :stop

:stop
rem keep the token out of the environment on the way out
set "GITHUB_TOKEN="
echo.
echo Press any key to close this window . . .
pause >nul
endlocal
exit /b 0
