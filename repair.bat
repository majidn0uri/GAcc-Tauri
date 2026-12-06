@echo off
rem ============================================================================
rem  GAcc 2 | repair.bat   v2026-12-06.10
rem
rem  One file, instead of commands typed into cmd by hand.
rem
rem  Every "it is fixed but still does not work" report so far came from the
rem  same place: a working tree whose scripts no longer matched the repository.
rem  Each time the repair was a command typed by hand -- git pull, a targeted
rem  re-checkout, sync-versions.py. Easy to mistype, impossible to repeat on
rem  another machine, and impossible to show anyone what actually ran.
rem
rem  What this does, in order:
rem    1. refuses to touch a tree with uncommitted changes (unless --force)
rem    2. git pull --ff-only, falling back to fetch + reset if histories diverged
rem    3. re-checks out the shell wrappers so git applies the LF rule from
rem       .gitattributes -- a Windows checkout used to arrive with them as CRLF
rem    4. python tools\sync-versions.py   (VERSION -> every wrapper, .bat AND .sh)
rem    5. runs the checks and prints one verdict
rem
rem  switches:
rem    --check    report only, change nothing
rem    --force    let steps 2 and 3 discard local modifications
rem    --deep     git rm --cached -r . + reset --hard: rewrite the whole tree
rem
rem  every step is appended to repair.log next to this file, so a window that
rem  flashes shut still leaves evidence behind.
rem ============================================================================
set "BATVER=2026-12-06.10"
set "LOG=%~dp0repair.log"
set "HERE=%~dp0"

setlocal DisableDelayedExpansion
rem Defined here, not at :verdict. Several paths jump into the verdict block
rem directly, and a cmd `if "%BAD%"=="0"` with BAD unset compares "" to "0"
rem and takes the wrong branch -- which reported success on a failed run.
set "BAD=0"
set "PULLED=0"

chcp 65001 >nul
title GAcc 2 - repair
cd /d "%HERE%"

rem ---------------------------------------------------------- parse switches
set "CHECKONLY="
set "FORCE="
set "DEEP="
rem `for %%A in () do (` is a syntax error in cmd, so a run with no
rem switches at all would abort before doing anything. %* is empty then.
if not "%~1"=="" for %%A in (%*) do (
  if /i "%%~A"=="--check" set "CHECKONLY=1"
  if /i "%%~A"=="--force" set "FORCE=1"
  if /i "%%~A"=="--deep"  set "DEEP=1"
)

>>"%LOG%" echo ==== %DATE% %TIME%  start  repair.bat v%BATVER%  args=[%*]
echo.
echo ============================================================
echo  GAcc 2 - repair   v%BATVER%
echo  root: %HERE%
if defined CHECKONLY echo  mode: CHECK ONLY - nothing will be changed
echo ============================================================

rem ------------------------------------------------------------------- 1) git
echo.
echo [1/5] git ...
where git >nul 2>nul
if errorlevel 1 goto :e_nogit
if not exist "%HERE%.git" goto :e_notrepo
git --version
>>"%LOG%" echo [1/5] git found
echo       ok

rem ------------------------------------------------------ 2) local changes
echo.
echo [2/5] local modifications ...
set "TMPSTAT=%TEMP%\gacc-repair-%RANDOM%%RANDOM%.txt"
git status --porcelain --untracked-files=no >"%TMPSTAT%" 2>nul
set "DIRTY=0"
rem `for %%A in (missing-path)` expands to an empty set: no error, but no test
rem either, so a failed git call would look clean. Test existence first.
if not exist "%TMPSTAT%" goto :dirty_counted
for %%A in ("%TMPSTAT%") do if %%~zA GTR 0 set "DIRTY=1"
:dirty_counted
if "%DIRTY%"=="0" goto :tree_clean
echo       uncommitted changes in tracked files:
type "%TMPSTAT%"
>>"%LOG%" echo [2/5] DIRTY tree
if defined FORCE goto :tree_clean
if defined CHECKONLY goto :tree_clean
del /q "%TMPSTAT%" >nul 2>&1
echo.
echo [X] This folder has changes that were never committed.
echo     Running the repair would throw them away and there is no undo.
echo.
echo     Keep them:      commit or stash them first
echo         git stash push -m "before repair"
echo     Discard them:   run this file again with --force
goto :stop
:tree_clean
del /q "%TMPSTAT%" >nul 2>&1
echo       clean
>>"%LOG%" echo [2/5] tree clean
rem --check must not touch the tree: skip pull, the re-checkout and the
rem version rewrite, and go straight to reporting what is wrong.
if defined CHECKONLY goto :checks

rem ------------------------------------------------------------------ 3) pull
echo.
echo [3/5] updating from origin ...
set "BRANCH="
git rev-parse --abbrev-ref HEAD >"%TEMP%\gacc-branch.txt" 2>nul
if exist "%TEMP%\gacc-branch.txt" set /p BRANCH=<"%TEMP%\gacc-branch.txt"
del /q "%TEMP%\gacc-branch.txt" >nul 2>&1
if not defined BRANCH set "BRANCH=main"
echo       branch: %BRANCH%
git pull --ff-only origin %BRANCH% >>"%LOG%" 2>&1
if not errorlevel 1 goto :pulled
rem A diverged history means a rebase or reset is needed; --ff-only refuses.
echo       fast-forward not possible, fetching then resetting
>>"%LOG%" echo [3/5] pull not ff, trying fetch + reset
git fetch origin %BRANCH% >>"%LOG%" 2>&1
if errorlevel 1 goto :e_net
git reset --hard "origin/%BRANCH%" >>"%LOG%" 2>&1
if errorlevel 1 goto :e_pull
:pulled
set "PULLED=1"
echo       up to date
>>"%LOG%" echo [3/5] pull OK

rem --------------------------------------------------- 4) line endings in tree
echo.
echo [4/5] line endings ...
rem .gitattributes declares *.sh as eol=lf and *.bat as eol=crlf. git applies
rem that when it WRITES a file, so one already on disk is left alone -- which
rem is why a Windows checkout kept its shell wrappers as CRLF long after the
rem rule was added.
if not exist "%HERE%.gitattributes" goto :no_attrs
rem Never remove a file git does not already hold: `git checkout --` can only
rem restore what is in the index, so deleting an untracked file first would
rem destroy it with nothing to put back.
git ls-files --error-unmatch run-web.sh >>"%LOG%" 2>&1
if errorlevel 1 goto :eol_untracked
git checkout -- run-web.sh >>"%LOG%" 2>&1
if not errorlevel 1 goto :eol_restored
rem The fast path cannot change line endings for a file already on disk. The
rem index still holds the blob, so removing and re-checking out cannot lose
rem content -- and if it does fail, :e_restore says so loudly.
del /q "%HERE%run-web.sh" >nul 2>&1
git checkout -- run-web.sh >>"%LOG%" 2>&1
if errorlevel 1 goto :e_restore
:eol_restored
echo       run-web.sh re-checked out
>>"%LOG%" echo [4/5] re-checked out run-web.sh
goto :eol_deep
:eol_untracked
echo       run-web.sh is not tracked in this checkout - skipped
>>"%LOG%" echo [4/5] run-web.sh not tracked, skipped
:eol_deep
if not defined DEEP goto :eol_done
echo       --deep: rewriting the whole tree
rem `git rm --cached -r .` empties the index first, so an interruption between
rem the two commands leaves a tree git thinks has no tracked files at all.
git rm --cached -r . >>"%LOG%" 2>&1
if errorlevel 1 goto :e_deep
git reset --hard >>"%LOG%" 2>&1
if errorlevel 1 goto :e_deep
>>"%LOG%" echo [4/5] deep renormalise complete
goto :eol_done
:no_attrs
echo       .gitattributes missing - cannot pin line endings
>>"%LOG%" echo [4/5] WARNING no .gitattributes
:eol_done
echo       done

rem ---------------------------------------------------------- 5) version sync
echo.
echo [5/5] syncing the version stamp ...
where python >nul 2>nul
if errorlevel 1 goto :e_nopython
python tools\sync-versions.py >>"%LOG%" 2>&1
if errorlevel 1 goto :e_versync
>>"%LOG%" echo [5/5] sync-versions OK
echo       done

rem ----------------------------------------------------------------- checks
:checks
echo.
echo ---- checks -------------------------------------------------
set "PYOK=1"
where python >nul 2>nul
if errorlevel 1 set "PYOK="
if not defined PYOK goto :no_python_checks

python tools\sync-versions.py --check >>"%LOG%" 2>&1
if errorlevel 1 goto :bad_version
echo  ok    version: every wrapper agrees with VERSION
goto :check_bats
:bad_version
set "BAD=1"
echo  FAIL  version: wrappers disagree with VERSION

:check_bats
if not exist "%HERE%tools\check-bat-files.py" goto :no_bat_checker
python tools\check-bat-files.py >>"%LOG%" 2>&1
if errorlevel 1 goto :bad_bats
echo  ok    bat files: line endings, ASCII, versions and labels all valid
goto :checks_done
:bad_bats
set "BAD=1"
echo  FAIL  bat files: see the last lines of repair.log
goto :checks_done
:no_bat_checker
echo  --    bat files: checker missing, skipped
goto :checks_done

:no_python_checks
echo  --    python missing: version and bat checks skipped
echo ------------------------------------------------------------
echo.
echo [X] Cannot verify anything without python.
echo         winget install --id Python.Python.3.12 -e
goto :stop

:checks_done
echo ------------------------------------------------------------
echo.
if not "%BAD%"=="0" goto :checks_failed
echo [OK] This folder matches the repository.
if defined CHECKONLY echo      (nothing was changed: this was --check)
echo.
echo      Next: run-pc.bat
echo.
>>"%LOG%" echo ==== repair SUCCESS
goto :stop

:checks_failed
echo [X] The repair ran but the checks did not pass.
echo     Send repair.log -- it names which check failed, instead of
echo     reporting a version mismatch for everything.
>>"%LOG%" echo ==== repair FAILED
goto :stop

rem ------------------------------------------------------------------ errors
:e_nogit
echo.
echo [X] git is not on PATH.
echo     Install Git for Windows, then open a NEW window:
echo         winget install --id Git.Git -e
>>"%LOG%" echo ERROR git missing
goto :stop

:e_notrepo
echo.
echo [X] This is not a git repository - there is no .git folder here.
echo     A downloaded .zip has no history, so it can never be updated.
echo     Clone it instead:
echo         git clone https://github.com/majidn0uri/acc-Tauri2-Rust-React-PostgreSQL.git
>>"%LOG%" echo ERROR not a git repository
goto :stop

:e_net
echo.
echo [X] Could not reach origin.
echo     The repository URL is wrong or there is no network.
echo         git remote -v
>>"%LOG%" echo ERROR network / remote
goto :stop

:e_pull
echo.
echo [X] Update failed - see repair.log.
echo     If the folder came from a .zip it shares no history with origin;
echo     clone it fresh instead of repairing it.
>>"%LOG%" echo ERROR pull
goto :stop

:e_restore
echo.
echo [X] run-web.sh could not be restored after it was removed.
echo     Its content is still safe inside git. Put it back with:
echo         git checkout -- run-web.sh
>>"%LOG%" echo ERROR restore run-web.sh
goto :stop

:e_deep
echo.
echo [X] --deep stopped part way through.
echo     The index may be empty, so git sees no tracked files right now.
echo     Put the tree back exactly as origin has it:
echo         git reset --hard origin/HEAD
>>"%LOG%" echo ERROR deep renormalise
goto :stop

:e_nopython
echo.
echo [X] python is not on PATH, so the version stamp cannot be synced.
echo         winget install --id Python.Python.3.12 -e
>>"%LOG%" echo ERROR python missing
goto :stop

:e_versync
echo.
echo [X] tools\sync-versions.py failed. See repair.log.
>>"%LOG%" echo ERROR sync-versions
goto :stop

:stop
echo.
if defined PULLED echo Note: this window is showing the OLD script text.
if defined PULLED echo       Close it and run run-pc.bat from a fresh window.
echo Press any key to close this window . . .
pause >nul
endlocal
exit /b 0
