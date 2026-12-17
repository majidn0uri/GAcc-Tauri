@echo off
setlocal DisableDelayedExpansion
rem ============================================================================
rem  GAcc 2 | apply-patches.bat   v2026-12-06.14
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
set "BATVER=2026-12-06.14"
set "LOG=%~dp0apply-patches.log"
set "HERE=%~dp0"

chcp 65001 >nul
title GAcc 2 - apply patches
cd /d "%HERE%"

set "EXITCODE=0"
set "QUIET="
for %%A in (%*) do if /i "%%~A"=="--quiet" set "QUIET=1"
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
call :apply_one "patches\0001-neck-fixes-code-only.patch" "48eebc7c652317cd65a08acb5c6ce49448a63aab"
if errorlevel 1 set "FAILED=1"

rem ---------------------------------------------------------------- patch 2
echo.
echo [2/2] neck hit shield
call :apply_one "patches\0002-fix-tabs-the-neck-is-a-hit-shield-as-in-.NET-.2.patch" "591baf5084fc9a0af433bad78069f0259194f6b7"
if errorlevel 1 set "FAILED=1"

echo.
echo ------------------------------------------------------------
if "%FAILED%"=="1" goto :e_failed
if "%SKIPPED%"=="2" goto :already
if defined CHECKONLY echo [OK] Checks passed - no patches were applied.
if not defined CHECKONLY echo [OK] Patches applied. Next: verify with the gates, then run-pc.bat
>>"%LOG%" echo ==== apply-patches SUCCESS
goto :stop

:already
echo [OK] Both patches are already included - nothing to apply.
>>"%LOG%" echo ==== apply-patches ALREADY
goto :stop

:e_failed
set "EXITCODE=1"
echo [X] At least one patch did not apply. A previous patch may have applied.
echo     Do not force or reset your changes. Inspect the log and tree:
echo         git status
echo         git diff
echo     Repair the tree first, then run this file again. See apply-patches.log.
>>"%LOG%" echo ==== apply-patches FAILED
goto :stop

rem ---------------------------------------------------------------- helpers
:apply_one
set "P=%~1"
if not exist "%HERE%%P%" goto :a_missing
rem A historical patch may have evolved: reverse-check alone gives false failures.
rem If its original commit is already in HEAD, never reapply that old patch.
rem This checks inclusion in history, not full UI correctness or absence of reverts.
git merge-base --is-ancestor "%~2" HEAD >>"%LOG%" 2>&1
if not errorlevel 1 goto :a_history
rem For older/shallow histories, retain the content-based fallback.
rem Content-based fallback for patches applied without the original commit.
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
:a_history
set /a SKIPPED+=1
echo       original commit already included - skipped
>>"%LOG%" echo history includes %~2 - skipped %P%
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
set "EXITCODE=1"
echo.
echo [X] git is not on PATH.
echo         winget install --id Git.Git -e
>>"%LOG%" echo ERROR git missing
goto :stop

:e_notrepo
set "EXITCODE=1"
echo.
echo [X] Not a git repository - there is no .git folder here.
>>"%LOG%" echo ERROR not a repository
goto :stop

:e_nopatches
set "EXITCODE=1"
echo.
echo [X] The patches folder is missing next to this file.
echo     It should contain 0001-... and 0002-... .patch
>>"%LOG%" echo ERROR patches folder missing
goto :stop

:stop
echo.
if not defined QUIET echo Press any key to close this window . . .
if not defined QUIET pause >nul
endlocal & exit /b %EXITCODE%
