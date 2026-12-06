@echo off
rem ============================================================================
rem  GAcc 2 | apply-patches.bat   v2026-12-06.10
rem
rem  Applies the two local commits that could not be pushed from the build
rem  machine (no GitHub credentials there). Both fixes are for the tab neck:
rem
rem    0001  the neck was drawn but invisible (invalid gradient, stacking
rem          order, and a notch on the fillet corner)
rem    0002  the neck is a hit shield, as in .NET
rem
rem  Run it from the project root, after `git pull`:
rem
rem        apply-patches.bat
rem
rem  switches:
rem    --check   apply nothing, only report whether the patches would apply
rem
rem  If a patch has already been applied it is skipped, not failed, so running
rem  this twice is harmless.
rem ============================================================================
set "BATVER=2026-12-06.10"
set "LOG=%~dp0apply-patches.log"
set "HERE=%~dp0"

setlocal DisableDelayedExpansion
chcp 65001 >nul
title GAcc 2 - apply patches
cd /d "%HERE%"

set "CHECKONLY="
for %%A in (%*) do if /i "%%~A"=="--check" set "CHECKONLY=1"

>>"%LOG%" echo ==== %DATE% %TIME%  start  apply-patches.bat v%BATVER%
echo.
echo ============================================================
echo  GAcc 2 - apply neck patches   v%BATVER%
if defined CHECKONLY echo  mode: CHECK ONLY - nothing will be applied
echo ============================================================

where git >nul 2>nul
if errorlevel 1 goto :e_nogit
if not exist "%HERE%.git" goto :e_notrepo
if not exist "%HERE%patches" goto :e_nopatches

set "FAILED=0"
set "APPLIED=0"
set "SKIPPED=0"

rem ---------------------------------------------------------------- patch 1
echo.
echo [1/2] neck fixes (invisible gradient, stacking, notch)
call :apply_one "patches\0001-neck-fixes-code-only.patch"
if errorlevel 1 set "FAILED=1"

rem ---------------------------------------------------------------- patch 2
echo.
echo [2/2] neck hit shield
call :apply_one "patches\0002-fix-tabs-the-neck-is-a-hit-shield-as-in-.NET-.2.patch"
if errorlevel 1 set "FAILED=1"

echo.
echo ------------------------------------------------------------
if "%FAILED%"=="1" goto :e_failed
if "%SKIPPED%"=="2" goto :already
echo [OK] Patches applied. Next: verify with the gates, then run-pc.bat
>>"%LOG%" echo ==== apply-patches SUCCESS
goto :stop

:already
echo [OK] Both fixes are already present - nothing to do.
>>"%LOG%" echo ==== apply-patches ALREADY
goto :stop

:e_failed
echo [X] At least one patch did not apply. Nothing was left half-applied by
echo     this script, but check the tree:
echo         git status
echo         git diff
echo     Repair the tree first, then run this file again. See apply-patches.log.
>>"%LOG%" echo ==== apply-patches FAILED
goto :stop

rem ---------------------------------------------------------------- helpers
:apply_one
set "P=%~1"
if not exist "%HERE%%P%" goto :a_missing
rem already applied? `git apply --reverse --check` succeeds only when present.
git apply --reverse --check "%P%" >>"%LOG%" 2>&1
if not errorlevel 1 goto :a_already
if defined CHECKONLY goto :a_check
git apply "%P%" >>"%LOG%" 2>&1
if errorlevel 1 goto :a_fail
set /a APPLIED+=1
echo       applied
>>"%LOG%" echo applied %P%
exit /b 0
:a_check
git apply --check "%P%" >>"%LOG%" 2>&1
if errorlevel 1 goto :a_fail
echo       would apply cleanly
>>"%LOG%" echo check ok %P%
exit /b 0
:a_already
set /a SKIPPED+=1
echo       already applied - skipped
>>"%LOG%" echo already applied %P%
exit /b 0
:a_missing
echo       patch file not found: %P%
>>"%LOG%" echo missing %P%
exit /b 1
:a_fail
echo       FAILED - see apply-patches.log
>>"%LOG%" echo FAILED %P%
exit /b 1

rem ---------------------------------------------------------------- errors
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

:e_nopatches
echo.
echo [X] The patches folder is missing next to this file.
echo     It should contain 0001-... and 0002-... .patch
>>"%LOG%" echo ERROR patches folder missing
goto :stop

:stop
echo.
echo Press any key to close this window . . .
pause >nul
endlocal
exit /b 0
