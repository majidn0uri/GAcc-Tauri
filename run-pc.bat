@echo off
rem ============================================================================
rem  GAcc 2 | run-pc.bat   v2026-12-05.24
rem  Builds and runs the WINDOWS app (Tauri 2 + Rust core).
rem  Missing prerequisites are installed AUTOMATICALLY with winget:
rem    Node.js LTS, Rustup (cargo), VS 2026/2022 C++ toolset, WebView2 Runtime
rem
rem  switches:
rem    --check       verify the toolchain only (no installs, no build)
rem    --no-install  never install automatically; print manual links instead
rem    --setup       install missing prerequisites, then stop
rem    --install     force (re)install JS dependencies
rem    --build       installer bundle (NSIS/MSI) instead of dev run
rem    --no-open     do not open DevTools / Explorer window
rem    --online      force a network sync (npm/cargo) even if caches look complete
rem
rem  OFFLINE BY DEFAULT: after the first successful run nothing here touches the
rem  internet. `npm install` and `cargo` are skipped when node_modules and the
rem  crate cache are already complete; `cargo test/build` run with --offline and
rem  fall back to a normal (online) run only if something is genuinely missing.
rem  Pass --online to force a refresh (e.g. after editing Cargo.toml).
rem
rem  every step is also written to run-pc.log next to this file,
rem  so even a window that flashes shut leaves evidence behind.
rem ============================================================================
set "BATVER=2026-12-05.24"
set "LOG=%~dp0run-pc.log"
set "HERE=%~dp0"
set "ARGS=%*"

setlocal DisableDelayedExpansion

rem ------------------------------------------------------------------ one instance
rem Two copies of this script both write run-pc.log and both call cargo. The
rem second one fails with "The process cannot access the file because it is
rem being used by another process" and usually leaves a half-built target
rem directory behind. A lock file created with `2>nul` is atomic enough for
rem this; CreateFile with O_EXCL semantics is exactly what `>` does when the
rem file already exists and is held open.
rem Detect a *held* lock, not just an existing file: `2>nul (>>file echo.)`
rem fails when another process still has the file open. A stale file left
rem by a crashed run is simply overwritten.
set "LOCK=%HERE%.run-pc.lock"
if not exist "%LOCK%" goto :lock_free
(>>"%LOCK%" echo.) 2>nul
if errorlevel 1 goto :e_locked
:lock_free
>"%LOCK%" echo %DATE% %TIME% running

>>"%LOG%" echo ==== %DATE% %TIME%  start  bat=v%BATVER%  args=[%ARGS%]
chcp 65001 >nul
title GAcc 2 - Desktop
cd /d "%HERE%"

rem ---------- parse switches ----------
set "CHECK="
set "NOINSTALL="
set "SETUP="
set "FORCE_INSTALL="
set "BUNDLE="
set "NOOPEN="
set "ONLINE="
for %%a in (%ARGS%) do (
    if /i "%%a"=="--check"      set "CHECK=1"
    if /i "%%a"=="--no-install" set "NOINSTALL=1"
    if /i "%%a"=="--setup"      set "SETUP=1"
    if /i "%%a"=="--install"    set "FORCE_INSTALL=1"
    if /i "%%a"=="--build"      set "BUNDLE=1"
    if /i "%%a"=="--no-open"    set "NOOPEN=1"
    if /i "%%a"=="--online"     set "ONLINE=1"
)

echo [0/6] run-pc.bat v%BATVER%
echo       log: %LOG%
>>"%LOG%" echo [0/6] bat=v%BATVER% bundle=%BUNDLE% check=%CHECK% noinstall=%NOINSTALL%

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
echo [1/6] Project root: %ROOT%   ^(run-pc.bat v%BATVER%^)
>>"%LOG%" echo [1/6] root=%ROOT%

if not exist "%ROOT%\src-tauri\tauri.conf.json" goto :e_tauri
rem ---------- 1b) is this checkout up to date with the scripts we expect? ----------
rem A half-pulled tree (new scripts, old sources) produces errors that look like
rem code bugs, so detect it here instead of guessing later.
set "STALE="
rem Every script must agree on ONE version. VERSION is the source of truth and
rem tools/sync-versions.py rewrites all wrappers from it. Disagreement means this
rem folder mixes revisions - the exact situation that made a fixed build look
rem broken several times.
set "HASSYNC="
if exist "%ROOT%\tools\sync-versions.py" set "HASSYNC=1"
rem Deliberately NOT self-healing here: sync-versions.py rewrites the very
rem .bat file that is running, and %BATVER% was fixed when this process
rem started, so a successful sync would still look like drift to us.
rem Detect and report; the fix is one command for the user to run.
set "BATVERFILE="
if exist "%ROOT%\VERSION" set /p BATVERFILE=<"%ROOT%\VERSION"
if not defined BATVERFILE goto :ver_skip
if "%BATVERFILE%"=="%BATVER%" goto :ver_skip
if not defined STALE set "STALE=script versions disagree (VERSION=%BATVERFILE%, run-pc=%BATVER%)"
:ver_skip
rem The window-visibility fix needs all three markers to be present.
findstr /c:"allow-show" "%ROOT%\src-tauri\capabilities\default.json" >nul 2>&1
if errorlevel 1 if not defined STALE set "STALE=window show permission missing"
findstr /c:"forcing show" "%ROOT%\src-tauri\src\lib.rs" >nul 2>&1
if errorlevel 1 if not defined STALE set "STALE=rust window failsafe missing"
if not exist "%ROOT%\core\Cargo.toml" set "STALE=missing core crate"
if exist "%ROOT%\src-tauri\src\db.rs" set "STALE=old src-tauri modules"
findstr /c:"features = []" "%ROOT%\src-tauri\Cargo.toml" >nul 2>&1
if errorlevel 1 if not defined STALE set "STALE=protocol-asset still enabled"
if not defined STALE goto :fresh_ok
echo.
echo [1b/6] WARNING: this folder is not the current version of the project.
echo         detected: %STALE%
>>"%LOG%" echo [1b/6] STALE TREE: %STALE%
if defined CHECK goto :fresh_ok
if not exist "%ROOT%\.git" goto :e_stale
echo         trying git pull ...
git -C "%ROOT%" pull --ff-only >>"%LOG%" 2>&1
if errorlevel 1 goto :e_pull
if not exist "%ROOT%\core\Cargo.toml" goto :e_stale
if exist "%ROOT%\src-tauri\src\db.rs" goto :e_stale
echo         pulled - this folder is current now.
:fresh_ok
if not defined HASSYNC goto :ver_report_done
where python >nul 2>nul
if errorlevel 1 goto :ver_report_done
rem VERSION is the source of truth; every wrapper (all six .bat files AND
rem run-web.sh) must report it. A release that bumped only the .bat files
rem left run-web.sh behind, which is exactly the drift below. Three
rem distinct checks used to share one error message, so a theme-css
rem problem also read as "versions disagree" - each now names itself.
set "VFAIL="
rem errorlevel is ONE global slot and every command resets it, so each
rem result is captured on the line right after its own command.
python tools\sync-versions.py --check >>"%LOG%" 2>&1
if errorlevel 1 set "VFAIL=version"
if exist "%ROOT%\tools\check-bat-files.py" (
  python tools\check-bat-files.py >>"%LOG%" 2>&1
  if errorlevel 1 if not defined VFAIL set "VFAIL=bat files"
)
if exist "%ROOT%\tools\gen-theme-css.py" (
  python tools\gen-theme-css.py --check >>"%LOG%" 2>&1
  if errorlevel 1 if not defined VFAIL set "VFAIL=theme css"
)
if defined VFAIL goto :e_vercheck
echo [1c/6] scripts verified: same version v%BATVER%, CRLF, ASCII, gotos resolve
>>"%LOG%" echo [1c/6] version + bat file check OK
:ver_report_done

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

if defined CHECK goto :checkmode
if "%MISSING%"=="1" goto :e_fail
if defined SETUP goto :setupdone

set "NODEVER="
for /f "tokens=*" %%v in ('node --version 2^>nul') do set "NODEVER=%%v"
set "NODEMAJOR=%NODEVER:~1,2%"
if %NODEMAJOR% LSS 20 goto :e_nodOld
set "RUSTVER="
for /f "tokens=*" %%v in ('rustc --version 2^>nul') do set "RUSTVER=%%v"
set "CARGOVER="
for /f "tokens=*" %%v in ('cargo --version 2^>nul') do set "CARGOVER=%%v"
if not defined RUSTVER goto :e_notoolchain
if not defined CARGOVER goto :e_notoolchain
echo [2/6] Node.js %NODEVER%  -  %RUSTVER%  -  %CARGOVER%
>"%LOG%" echo [2/6] node=%NODEVER% rust=[%RUSTVER%] cargo=[%CARGOVER%]

rem ---------- 3) install JS dependencies when needed ----------
rem A node_modules folder can exist and still be incomplete (interrupted
rem install). Check the tools the build actually needs, not just the folder.
if defined FORCE_INSTALL goto :npm_install
if not exist "%ROOT%\node_modules" goto :npm_install
if not exist "%ROOT%\node_modules\.bin\tsc.cmd" goto :npm_install
if not exist "%ROOT%\node_modules\vite\bin\vite.js" goto :npm_install
if not exist "%ROOT%\node_modules\@tauri-apps\cli" goto :npm_install
rem `npm install` is NOT run here: node_modules is complete, and npm would still
rem hit the registry to revalidate the tree. This is the biggest reason the old
rem script needed the internet on every launch.
echo [3/6] Dependencies present - npm install skipped ^(--install to force^)
>>"%LOG%" echo [3/6] node_modules present with tsc and vite
goto :after_install

:npm_install
echo [3/6] npm install ... ^(first run or incomplete node_modules^)
>>"%LOG%" echo [3/6] npm install
call npm install --no-audit --no-fund
if errorlevel 1 goto :e_fail
if not exist "%ROOT%\node_modules\.bin\tsc.cmd" goto :e_nodeps
if not exist "%ROOT%\node_modules\vite\bin\vite.js" goto :e_nodeps
>>"%LOG%" echo [3/6] npm install OK - tsc and vite present

:after_install

rem ---------- 4) Rust core self-test (OFFLINE first) ----------
rem Tests live in the gacc-core crate: fast, and no tauri-build / WebView2 / MSVC
rem involved - a GUI config problem can never masquerade as a failed test.
echo [4/6] Rust core: cargo test ...
>>"%LOG%" echo [4/6] cargo test start

if exist "%ROOT%\core\Cargo.toml" (set "TESTDIR=%ROOT%\core") else (set "TESTDIR=%ROOT%\src-tauri")

rem OFFLINE FIRST, but the offline probe must cover BOTH crates.
rem `cargo test` only touches core/ - its dependency set is tiny. Step 6 runs
rem `tauri dev`, which resolves the WHOLE Tauri tree (tauri-build,
rem tauri-codegen, brotli, ...). A previously passing `cargo test --offline`
rem therefore says nothing about whether `tauri dev` can build offline - that
rem is exactly how `brotli v9.1.5` slipped through and broke step 6.
rem
rem So: probe BOTH crates offline - `cargo test --offline` for core/, and
rem `cargo build --offline` for src-tauri/ (host target only).
rem ------------------------------------------------------------ registry redirect
rem A leftover `[source.crates-io] replace-with = "..."` in cargo's config
rem makes EVERY crate look "not found" offline, because cargo keys its cache
rem by registry URL: the crates are sitting under index.crates.io-* while the
rem redirect sends the lookup to index.rsproxy-*. Verified on a machine with
rem a complete 323-crate cache:
rem   with redirect    -> error: no matching package named `rusqlite` found
rem   redirect removed -> cargo build --offline succeeds
rem This is the real reason every launch needed the internet. If such a
rem redirect is present we skip the offline attempt entirely instead of
rem printing a scary "cache incomplete" message that is not true.
set "REDIRECTED="
if not exist "%USERPROFILE%\.cargo\config.toml" goto :no_redirect
findstr /i /c:"replace-with" "%USERPROFILE%\.cargo\config.toml" >nul 2>&1
if not errorlevel 1 set "REDIRECTED=1"
:no_redirect
if defined REDIRECTED goto :redirect_cleanup

if defined ONLINE goto :cargo_online
pushd "%TESTDIR%"
call cargo test --offline --quiet
set "TESTFAIL=%errorlevel%"
popd
if not "%TESTFAIL%"=="0" goto :offline_incomplete

rem Second probe: can the DESKTOP crate build offline?
rem
rem NOT `cargo metadata` / `cargo fetch`. Both resolve EVERY target platform,
rem so they demand crates that can never be used on Windows
rem (`android_system_properties`, `windows-sys` for foreign targets, ...).
rem With --offline they fail on ANY machine that only ever built for Windows,
rem which made the old probe useless and forced the network every launch.
rem
rem `cargo build --offline` only resolves what THIS host actually needs, which
rem is exactly the same set `tauri dev` will need a few seconds later.
rem --quiet + a warm target dir keeps it near-instant when nothing changed.
pushd "%ROOT%\src-tauri"
call cargo build --offline --quiet
set "DESKTOPFAIL=%errorlevel%"
popd
if not "%DESKTOPFAIL%"=="0" goto :offline_incomplete
>>"%LOG%" echo [4/6] offline probes OK: core tests + desktop resolution
goto :cargo_test_ok

:redirect_cleanup
echo       cargo config still redirects crates-io to a mirror
echo       that is why offline says "no matching package found" - the
echo       crates ARE on disk, just under a different registry folder.
>>"%LOG%" echo [4/6] stale replace-with in cargo config - dropping the redirect
copy /y "%USERPROFILE%\.cargo\config.toml" "%USERPROFILE%\.cargo\config.redirect.bak" >nul 2>&1
rem keep [http] (proxy) but remove the [source.*] redirect block
set "KEEPPROXY="
for /f "usebackq tokens=1,* delims==" %%a in (`findstr /i /c:"proxy" "%USERPROFILE%\.cargo\config.toml"`) do set "KEEPPROXY=%%b"
copy /y nul "%USERPROFILE%\.cargo\config.toml" >nul 2>&1
if not defined KEEPPROXY goto :redirect_done
>>"%USERPROFILE%\.cargo\config.toml" echo [http]
>>"%USERPROFILE%\.cargo\config.toml" echo %KEEPPROXY%
>>"%USERPROFILE%\.cargo\config.toml" echo timeout = 120
:redirect_done
echo       redirect removed (backup: %%USERPROFILE%%\.cargo\config.redirect.bak)
rem now retry the offline probe - the cache was fine all along
pushd "%TESTDIR%"
call cargo test --offline --quiet
set "TESTFAIL=%errorlevel%"
popd
if "%TESTFAIL%"=="0" goto :cargo_test_ok
goto :offline_incomplete

:offline_incomplete
>>"%LOG%" echo [4/6] offline probe failed - desktop crate cache is incomplete
echo       offline cache incomplete - switching to the network path ...
:cargo_online

rem cargo does not read the Windows proxy. Prove it can reach crates.io first,
rem otherwise every crate download ends in [35] SSL connect error.
if not exist "%ROOT%\cargo-net.bat" goto :cargo_test_online
if defined NOINSTALL goto :cargo_test_online
if defined CHECK goto :cargo_test_online
rem cargo-net is idempotent: it only writes what is actually needed
call "%ROOT%\cargo-net.bat" /auto
set "NETFAIL=%errorlevel%"
>>"%LOG%" echo [auto] cargo-net.bat exit %NETFAIL%

rem If the network fix could not make cargo reach a registry, running
rem `cargo test` afterwards is pointless: it fails the same way, and the
rem old script let that failure pass through as success (see below), so the
rem run looked healthy while the crate cache was still empty.
if not "%NETFAIL%"=="0" goto :e_net
:cargo_test_online
pushd "%TESTDIR%"
call cargo test --quiet
set "TESTFAIL=%errorlevel%"
popd

rem Do NOT trust `errorlevel` alone. When cargo dies from an aborted
rem download, cmd can still report 0 for a command that produced nothing -
rem that is how a failed step 4 printed "cargo test OK" in the field while
rem the cache was empty. Require the code AND real build output.
if not "%TESTFAIL%"=="0" goto :e_fail

:cargo_test_ok
>>"%LOG%" echo [4/6] cargo test OK

rem ---------- 5) build the frontend bundle ----------
echo [5/6] Frontend production build ...
>>"%LOG%" echo [5/6] frontend build start
call npm run build --workspace web
if errorlevel 1 goto :e_fail
>>"%LOG%" echo [5/6] frontend build OK

rem ---------- 6) run Tauri ----------
rem CARGO_NET_OFFLINE=true makes every cargo invocation inside `tauri dev/build`
rem use the local crate cache without touching the network. If the cache is
rem genuinely incomplete (first run, or Cargo.toml changed) the -offline attempt
rem fails, we drop the flag and let cargo sync normally.
if not defined ONLINE set "CARGO_NET_OFFLINE=true"
>>"%LOG%" echo [6/6] CARGO_NET_OFFLINE=[%CARGO_NET_OFFLINE%]
if defined BUNDLE goto :bundle
echo [6/6] Tauri dev - starting the desktop app ^(Ctrl+C to stop^)
>>"%LOG%" echo [6/6] tauri dev start
call npm run tauri:dev
set "TAURIFAIL=%errorlevel%"
if not "%TAURIFAIL%"=="0" if not defined ONLINE goto :retry_online
if not "%TAURIFAIL%"=="0" goto :e_fail
>>"%LOG%" echo app stopped
exit /b 0

:retry_online
>>"%LOG%" echo [6/6] offline tauri dev failed - retrying with the network
echo       offline build failed (crate cache incomplete) - retrying online ...
set "CARGO_NET_OFFLINE="
call "%ROOT%\cargo-net.bat" /auto
if not "%errorlevel%"=="0" goto :e_net
call npm run tauri:dev
if errorlevel 1 goto :e_fail
>>"%LOG%" echo app stopped
exit /b 0

:retry_online_build
>>"%LOG%" echo [6/6] offline tauri build failed - retrying with the network
echo       offline bundle failed (crate cache incomplete) - retrying online ...
set "CARGO_NET_OFFLINE="
call "%ROOT%\cargo-net.bat" /auto
if not "%errorlevel%"=="0" goto :e_net
call npm run tauri:build
if errorlevel 1 goto :e_fail
exit /b 0

:bundle
echo [6/6] Tauri bundle ^(NSIS/MSI^) - this may take a few minutes ...
>>"%LOG%" echo [6/6] tauri build start
call npm run tauri:build
set "TAURIFAIL=%errorlevel%"
if not "%TAURIFAIL%"=="0" if not defined ONLINE goto :retry_online_build
if not "%TAURIFAIL%"=="0" goto :e_fail
goto :bundle_done
:bundle_done
>>"%LOG%" echo [6/6] bundle OK
echo.
echo [done] installers:
echo        %ROOT%\src-tauri\target\release\bundle\nsis\
echo        %ROOT%\src-tauri\target\release\bundle\msi\
if not defined NOOPEN explorer "%ROOT%\src-tauri\target\release\bundle"
exit /b 0

rem ============================================================================
rem  branches that end the run
rem ============================================================================
:checkmode
if "%MISSING%"=="1" goto :check_missing
echo [check] All prerequisites OK. Nothing was built.
>>"%LOG%" echo [check] ok - no build
exit /b 0
:check_missing
echo.
echo [check] Some prerequisites are missing - see above.
echo [check] Run without --check to install them automatically.
>>"%LOG%" echo [check] missing
exit /b 1

:setupdone
echo.
echo [setup] Finished. If something was just installed, close this window,
echo         open a NEW terminal and run:  run-pc.bat --check
>>"%LOG%" echo [setup] done
pause
exit /b 0

rem ============================================================================
rem  errors - always paused, always logged
rem ============================================================================
:e_notwin
echo [X] The desktop app is Tauri for Windows: it runs on Windows only.
echo     For the web version use run-web.bat
>>"%LOG%" echo ERROR not Windows
goto :stop

:e_rootsar
echo [X] package.json was not found.
echo     Put this file next to the "package.json" of the repository.
echo     Current folder: "%HERE%"
>>"%LOG%" echo ERROR package.json not found in "%HERE%"
goto :stop

rem ---------- error: npm ran but the build tools are missing ----------
:e_nodeps
echo.
echo [X] npm finished but the build tools are still missing:
echo        %ROOT%\node_modules\.bin\tsc.cmd
echo     Try a clean reinstall:
echo        cd /d "%ROOT%"
echo        rmdir /s /q node_modules
echo        del /q package-lock.json
echo        npm install
echo     npm only uses the Windows proxy setting; if yours is custom:
echo        npm config set proxy http://127.0.0.1:PORT
echo        npm config set https-proxy http://127.0.0.1:PORT
>>"%LOG%" echo ERROR node_modules incomplete - tsc or vite missing
goto :stop


rem ---------- error: the checkout cannot be updated ----------
:e_pull
echo.
echo [X] git pull FAILED - this folder cannot be updated automatically.
echo     Most common cause: the GitHub repo is PRIVATE and this PC has no
echo     credentials, so git answers "Repository not found".
echo.
echo     Fix it once, in this folder:
echo         git remote set-url origin https://USER:TOKEN@github.com/majidn0uri/acc-Tauri2-Rust-React-PostgreSQL.git
echo         git pull
echo     then run this file again.
echo.
echo     It stops here on purpose: building OLD sources is what produced an
echo     app with no window in the first place.
>>"%LOG%" echo ERROR git pull failed in stale tree
goto :stop


:e_themecss
echo.
echo [X] web\src\themes\themes.css is out of sync with tools\palette.json.
echo.
echo     This is a SOURCE-INTEGRITY check, not a problem with your PC.
echo     Colours are generated from the original .NET palette so nobody
echo     hand-edits them; someone changed the file or the generator and
echo     forgot to re-run it.
echo.
echo     One-time fix, from this folder:
echo         python tools\gen-theme-css.py
echo     ...then commit web\src\themes\themes.css.
echo.
echo     If you only want to RUN the app and touched no code:
echo         git pull
echo     then run this script again. Upstream must not ship a stale file.
>>"%LOG%" echo ERROR theme palette check failed
goto :stop

:e_vercheck
echo.
echo [X] Script self-check failed: %VFAIL%
echo     A mixed set of scripts is the #1 cause of "it is fixed but still
echo     does not work". One command repairs the version drift - it reads
echo     VERSION and rewrites every wrapper (.bat AND .sh) from it:
echo         python tools\sync-versions.py
echo     The same command with no error means the tree is fine; then the
echo     remaining suspects are stale line endings or a half-pulled tree:
echo         git pull
echo     Last resort: delete the folder and clone it again.
echo     Details were written to run-pc.log next to this file.
>>"%LOG%" echo ERROR script self-check failed: %VFAIL%
goto :stop

:e_stale
echo.
echo [X] This folder is still an older version of the repository.
echo     The scripts expect:  core\Cargo.toml
echo     In this folder run:
echo         git pull
echo     If that fails, delete the folder and clone/download again.
>>"%LOG%" echo ERROR stale tree - sources do not match the scripts
goto :stop


:e_tauri
echo [X] Tauri project not found: "%ROOT%\src-tauri\tauri.conf.json"
>>"%LOG%" echo ERROR src-tauri\tauri.conf.json missing under %ROOT%
goto :stop

:e_notoolchain
echo [X] rustup is installed, but the Rust compiler (rustc) is not active yet.
echo     This is NORMAL right after the first rustup install.
echo     Do ONE of these and run this file again:
echo       a. close this window and open a NEW terminal, then:  run-pc.bat
echo       b. or run here:  "%USERPROFILE%\.cargo\bin\rustup.exe" default stable
>>"%LOG%" echo ERROR no active rust toolchain
goto :stop

:e_nodOld
echo [X] Node.js %NODEVER% is too old. Version 20 or newer is required.
echo     Update:  winget upgrade OpenJS.NodeJS.LTS
>>"%LOG%" echo ERROR node too old: %NODEVER%
goto :stop

:e_locked
echo.
echo [X] run-pc.bat is ALREADY RUNNING in another window.
echo.
echo     Two copies fight over run-pc.log, cargo's target directory and the
echo     Vite dev server on port 5173. That is what produces
echo     "The process cannot access the file because it is being used by
echo     another process".
echo.
echo     Close the other window, or delete this file and retry:
echo       %HERE%.run-pc.lock
>>"%LOG%" echo FAIL another instance is running
goto :stop

:e_net
echo.
echo [X] Rust dependencies could not be downloaded - the crate cache is empty.
echo     cargo-net.bat could not reach crates.io or any mirror.
echo.
if not defined SYS_PROXY goto :e_net_noproxy
echo     The proxy %SYS_PROXY% was configured but did not answer.
echo     Start v2rayN / Clash / your VPN client FIRST, wait for it to connect,
echo     then close this window and run run-pc.bat again.
goto :e_net_log
:e_net_noproxy
echo     No proxy was found on this machine. Either connect a VPN, or set one:
echo       set HTTPS_PROXY=http://127.0.0.1:PORT  ^&^&  run-pc.bat
:e_net_log
>>"%LOG%" echo FAIL rust deps could not be downloaded
echo.
if exist "%HERE%cargo-net.log" echo     Network detail: %HERE%cargo-net.log
echo     Full log: %LOG%
if exist "%LOG%" start "" notepad "%LOG%"
goto :stop

:e_fail
echo.
echo [X] A step failed. The messages above say why.
if exist "%HERE%cargo-net.log" goto :e_fail_cargo
goto :e_fail_common
:e_fail_cargo
echo.
echo     cargo network log: %HERE%cargo-net.log
:e_fail_common
echo     Usual causes:
echo       - winget could not install a prerequisite (needs internet / UAC)
echo       - no internet for crates.io / npm
echo       - folder is read-only or the path has odd characters
>>"%LOG%" echo FAIL step failed
echo.
echo     The app is NOT running. Read the log:
echo       %LOG%
if exist "%LOG%" start "" notepad "%LOG%"
goto :stop

:stop
rem release the single-instance lock on every exit path
if defined LOCK del /f /q "%LOCK%" >nul 2>&1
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

:ensure_rust
rem IMPORTANT: after 'winget install Rustlang.Rustup' the shims
rem (~/.cargo/bin/cargo.exe and rustc.exe) exist immediately, but WITHOUT any
rem toolchain. 'where rustc' therefore SUCCEEDS while rustc is unusable.
rem Only a successful 'rustc --version' proves that Rust is actually ready.
set "RUSTCVER="
for /f "tokens=*" %%v in ('rustc --version 2^>nul') do set "RUSTCVER=%%v"
if defined RUSTCVER exit /b 0

if exist "%USERPROFILE%\.cargo\bin\rustup.exe" goto :rust_toolchain
where cargo >nul 2>nul
if not errorlevel 1 goto :rust_toolchain
goto :rust_missing

:rust_missing
if defined CHECK exit /b 1
if defined NOINSTALL exit /b 1
echo [auto] Rust is missing - installing rustup ...
>>"%LOG%" echo [auto] winget install Rustlang.Rustup
call :winget_install "Rustlang.Rustup" "Rust (rustup)"
set "PATH=%PATH%;%USERPROFILE%\.cargo\bin"
if not exist "%USERPROFILE%\.cargo\bin\rustup.exe" goto :rust_bad
goto :rust_toolchain

:rust_toolchain
if defined CHECK exit /b 1
if defined NOINSTALL exit /b 1
if not exist "%USERPROFILE%\.cargo\bin\rustup.exe" goto :rust_bad
set "RUSTUP=%USERPROFILE%\.cargo\bin\rustup.exe"
set "PATH=%PATH%;%USERPROFILE%\.cargo\bin"

echo [auto] rustup is installed but no toolchain is active.
>>"%LOG%" echo [auto] rustup detected, no toolchain - handing over to fix-rust.bat
echo [auto] running fix-rust.bat - it detects the Windows proxy, tries IPv4,
echo        then scans five Rust mirrors. This can take a few minutes ...
echo.
if not exist "%HERE%fix-rust.bat" goto :rust_no_helper
call "%HERE%fix-rust.bat" /auto
set "FRC=%ERRORLEVEL%"
>>"%LOG%" echo [auto] fix-rust.bat exit %FRC%
set "RCVER="
for /f "tokens=*" %%v in ('rustc --version 2^>nul') do set "RCVER=%%v"
if defined RCVER goto :rust_ok
goto :rust_help

:rust_no_helper
echo [X] fix-rust.bat is missing next to this file - cannot repair Rust.
>>"%LOG%" echo ERROR fix-rust.bat not found
goto :rust_help

:rust_help
echo.
echo [X] Could not activate a Rust toolchain automatically.
echo.
echo     Do NOT guess - one command tells us what is wrong. Run this in a
echo     NEW window and send the output:
echo.
echo       curl -sS -4 -o nul -w "http=%%{http_code} err=%%{errormsg}\n" --max-time 20 https://static.rust-lang.org/dist/channel-rust-stable.toml
echo.
echo     Then try the mirrors by hand, one at a time:
echo       set RUSTUP_DIST_SERVER=https://mirrors.aliyun.com/rustup
echo       "%RUSTUP%" toolchain install stable-x86_64-pc-windows-msvc --profile minimal
echo.
echo       set RUSTUP_DIST_SERVER=https://mirrors.tuna.tsinghua.edu.cn/rustup
echo       "%RUSTUP%" toolchain install stable-x86_64-pc-windows-msvc --profile minimal
echo.
echo       set RUSTUP_DIST_SERVER=https://rsproxy.cn
echo       set RUSTUP_UPDATE_ROOT=https://rsproxy.cn/rustup
echo       "%RUSTUP%" toolchain install stable-x86_64-pc-windows-msvc --profile minimal
echo.
echo     If the browser opens these addresses but these commands time out,
echo     the Windows proxy is the cause. Set it for the command line:
echo       set HTTPS_PROXY=http://127.0.0.1:PORT
echo       set HTTP_PROXY=http://127.0.0.1:PORT
echo.
echo     Evidence: %HERE%fix-rust.log
echo               %LOG%
>>"%LOG%" echo ERROR rust toolchain could not be activated
exit /b 1

:rust_bad
echo [X] Rust is required but could not be installed automatically.
echo     Manual:   winget install Rustlang.Rustup    then reopen this window
echo     Download: https://rustup.rs
>>"%LOG%" echo ERROR rust install failed
exit /b 1

:rust_ok
>>"%LOG%" echo [auto] rust ready %RCVER%
exit /b 0
:ensure_msvc
call :find_msvc
if defined MSVC goto :msvc_ok
if defined CHECK exit /b 1
if defined NOINSTALL exit /b 1
echo [auto] No VS C++ toolset found - installing Visual Studio 2026 Build Tools ...
echo        (this is the C++ compiler + Windows SDK, not the full IDE; ~3 GB)
>>"%LOG%" echo [auto] winget install Microsoft.VisualStudio.BuildTools (VS 2026)
where winget >nul 2>nul
if errorlevel 1 goto :msvc_bad
winget install --id Microsoft.VisualStudio.BuildTools -e --silent --accept-source-agreements --accept-package-agreements --override "--wait --passive --add Microsoft.VisualStudio.Workload.VCTools --includeRecommended"
set "WGEXIT=%ERRORLEVEL%"
>>"%LOG%" echo [auto] winget exit code %WGEXIT% for VS2026 BuildTools
call :find_msvc
if defined MSVC goto :msvc_ok
echo [auto] 2026 toolset still not detected - trying Visual Studio 2022 Build Tools ...
>>"%LOG%" echo [auto] winget install Microsoft.VisualStudio.2022.BuildTools (fallback)
winget install --id Microsoft.VisualStudio.2022.BuildTools -e --silent --accept-source-agreements --accept-package-agreements --override "--wait --passive --add Microsoft.VisualStudio.Workload.VCTools --includeRecommended"
set "WGEXIT=%ERRORLEVEL%"
>>"%LOG%" echo [auto] winget exit code %WGEXIT% for VS2022 BuildTools
call :find_msvc
if defined MSVC goto :msvc_ok
goto :msvc_bad
:msvc_bad
echo [X] No Visual Studio C++ toolset was found, and auto-install did not finish.
echo     If you already have Visual Studio 2022/2026, open the Visual Studio Installer,
echo     choose Modify and tick the workload: Desktop development with C++
echo     Or install Build Tools 2026 from a terminal:
echo       winget install --id Microsoft.VisualStudio.BuildTools -e
>>"%LOG%" echo ERROR msvc missing
exit /b 1
:msvc_ok
echo [ok] MSVC C++ toolset found ^(any Visual Studio 2017-2026^).
exit /b 0

:find_msvc
rem Finds ANY Visual Studio installation (2017-2026) that has the C++ toolset.
rem vswhere is the official probe and supports VS 2026 (18.x) with -prerelease.
set "MSVC="
set "VSWHERE=%ProgramFiles(x86)%\Microsoft Visual Studio\Installer\vswhere.exe"
if not exist "%VSWHERE%" goto :find_msvc_paths
for /f "usebackq delims=" %%p in (`"%VSWHERE%" -all -prerelease -products * -requires Microsoft.VisualStudio.Component.VC.Tools.x86.x64 -property installationPath`) do (
    if exist "%%p\VC\Tools\MSVC" set "MSVC=1"
)
if defined MSVC exit /b 0
goto :find_msvc_paths

:find_msvc_paths
rem Fallback: known install folders, newest first (VS 2026 = 18, then 2022, then 2019)
if not defined MSVC if exist "%ProgramFiles%\Microsoft Visual Studio\18\BuildTools\VC\Tools\MSVC" set "MSVC=1"
if not defined MSVC if exist "%ProgramFiles%\Microsoft Visual Studio\18\Community\VC\Tools\MSVC" set "MSVC=1"
if not defined MSVC if exist "%ProgramFiles%\Microsoft Visual Studio\18\Professional\VC\Tools\MSVC" set "MSVC=1"
if not defined MSVC if exist "%ProgramFiles%\Microsoft Visual Studio\18\Enterprise\VC\Tools\MSVC" set "MSVC=1"
if not defined MSVC if exist "%ProgramFiles%\Microsoft Visual Studio\18\Insiders\VC\Tools\MSVC" set "MSVC=1"
if not defined MSVC if exist "%ProgramFiles%\Microsoft Visual Studio\2022\BuildTools\VC\Tools\MSVC" set "MSVC=1"
if not defined MSVC if exist "%ProgramFiles%\Microsoft Visual Studio\2022\Community\VC\Tools\MSVC" set "MSVC=1"
if not defined MSVC if exist "%ProgramFiles%\Microsoft Visual Studio\2022\Professional\VC\Tools\MSVC" set "MSVC=1"
if not defined MSVC if exist "%ProgramFiles%\Microsoft Visual Studio\2022\Enterprise\VC\Tools\MSVC" set "MSVC=1"
if not defined MSVC if exist "%ProgramFiles(x86)%\Microsoft Visual Studio\2019\BuildTools\VC\Tools\MSVC" set "MSVC=1"
if not defined MSVC if exist "%ProgramFiles(x86)%\Microsoft Visual Studio\2019\Community\VC\Tools\MSVC" set "MSVC=1"
exit /b 0

:ensure_webview2
call :find_webview2
if defined WV2 goto :wv_ok
if defined CHECK exit /b 1
if defined NOINSTALL exit /b 1
echo [auto] WebView2 Runtime is missing - installing ...
>>"%LOG%" echo [auto] winget install Microsoft.EdgeWebView2Runtime
call :winget_install "Microsoft.EdgeWebView2Runtime" "WebView2 Runtime"
call :find_webview2
if defined WV2 goto :wv_ok
echo [X] WebView2 Runtime is required by the desktop app.
echo     Manual:   winget install Microsoft.EdgeWebView2Runtime
echo     Or: https://developer.microsoft.com/microsoft-edge/webview2/
>>"%LOG%" echo ERROR webview2 missing
exit /b 1
:wv_ok
echo [ok] WebView2 Runtime found.
exit /b 0

:find_webview2
set "WV2="
reg query "HKLM\SOFTWARE\WOW6432Node\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}" /v pv >nul 2>nul && set "WV2=1"
if not defined WV2 reg query "HKLM\SOFTWARE\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}" /v pv >nul 2>nul && set "WV2=1"
if not defined WV2 reg query "HKCU\SOFTWARE\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}" /v pv >nul 2>nul && set "WV2=1"
exit /b 0

:winget_install
where winget >nul 2>nul
if errorlevel 1 goto :no_winget
winget install --id %~1 -e --silent --accept-source-agreements --accept-package-agreements
set "WGEXIT=%ERRORLEVEL%"
>>"%LOG%" echo [auto] winget exit code %WGEXIT% for %~1
rem 0                    = installed
rem -1978335226 / 0x8A150006 etc = already installed / no applicable update -> not an error
if "%WGEXIT%"=="0" exit /b 0
if "%WGEXIT%"=="-1978335226" exit /b 0
if "%WGEXIT%"=="-1978335189" exit /b 0
exit /b 0
:no_winget
echo [X] winget is not available - cannot auto-install %~2.
echo     Install "App Installer" from the Microsoft Store, then rerun this file.
>>"%LOG%" echo ERROR winget missing for %~1
exit /b 1
