@echo off
rem ============================================================================
rem  GAcc 2 | run-pc.bat   v2026-12-04.8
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
rem
rem  every step is also written to run-pc.log next to this file,
rem  so even a window that flashes shut leaves evidence behind.
rem ============================================================================
set "BATVER=2026-12-04.8"
set "LOG=%~dp0run-pc.log"
set "HERE=%~dp0"
set "ARGS=%*"

>>"%LOG%" echo ==== %DATE% %TIME%  start  bat=v%BATVER%  args=[%ARGS%]

setlocal DisableDelayedExpansion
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
if defined FORCE_INSTALL goto :npm_install
if not exist "%ROOT%\node_modules" goto :npm_install
echo [3/6] Dependencies present ^(use --install to refresh^)
>>"%LOG%" echo [3/6] node_modules present
goto :after_install

:npm_install
echo [3/6] npm install ...
>>"%LOG%" echo [3/6] npm install
call npm install --no-audit --no-fund
if errorlevel 1 goto :e_fail
goto :after_install

:after_install

rem ---------- 4) Rust core self-test ----------
echo [4/6] Rust core: cargo test ...
>>"%LOG%" echo [4/6] cargo test start
pushd "%ROOT%\src-tauri"
cargo test --quiet
set "TESTFAIL=%errorlevel%"
popd
if not "%TESTFAIL%"=="0" goto :e_fail
>>"%LOG%" echo [4/6] cargo test OK

rem ---------- 5) build the frontend bundle ----------
echo [5/6] Frontend production build ...
>>"%LOG%" echo [5/6] frontend build start
call npm run build --workspace web
if errorlevel 1 goto :e_fail
>>"%LOG%" echo [5/6] frontend build OK

rem ---------- 6) run Tauri ----------
if defined BUNDLE goto :bundle
echo [6/6] Tauri dev - starting the desktop app ^(Ctrl+C to stop^)
>>"%LOG%" echo [6/6] tauri dev start
call npm run tauri:dev
if errorlevel 1 goto :e_fail
>>"%LOG%" echo app stopped
exit /b 0

:bundle
echo [6/6] Tauri bundle ^(NSIS/MSI^) - this may take a few minutes ...
>>"%LOG%" echo [6/6] tauri build start
call npm run tauri:build
if errorlevel 1 goto :e_fail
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

:e_fail
echo.
echo [X] A step failed. The messages above say why.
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
if defined CHECK exit /b 1
if defined NOINSTALL exit /b 1
if not exist "%USERPROFILE%\.cargo\bin\rustup.exe" goto :rust_bad
set "RUSTUP=%USERPROFILE%\.cargo\bin\rustup.exe"
set "PATH=%PATH%;%USERPROFILE%\.cargo\bin"
set "RUSTLOG=%HERE%rustup-diag.log"
set "RSURL=https://static.rust-lang.org/dist/channel-rust-stable.toml"
set "RSCH=stable-x86_64-pc-windows-msvc"

echo [auto] rustup is installed but no toolchain is active.
>>"%LOG%" echo [auto] rustup detected at %RUSTUP%
call "%RUSTUP%" show >"%RUSTLOG%" 2>&1
call "%RUSTUP%" --version >>"%RUSTLOG%" 2>&1
>>"%RUSTLOG%" echo ---- probe %RSURL%

rem ---- diagnose the network BEFORE downloading 300 MB ----
rem curl ships with Windows 10 1803+ so it is always present.
set "NETOK=?"
set "NETRC=skipped"
where curl >nul 2>nul
if errorlevel 1 goto :rust_dl
curl -sS -o nul -w "http=%%{http_code} err=%%{errormsg}\n" --max-time 25 "%RSURL%" >"%HERE%rustup-net.txt" 2>&1
set "NETRC=%ERRORLEVEL%"
>>"%RUSTLOG%" type "%HERE%rustup-net.txt"
>>"%RUSTLOG%" echo ---- curl exit %NETRC%
set "NETOK=no"
if "%NETRC%"=="0" set "NETOK=yes"

if "%NETOK%"=="no" goto :rust_net_bad

:rust_dl
if not "%NETOK%"=="no" echo [auto] network to static.rust-lang.org: OK - downloading stable toolchain ...
>>"%LOG%" echo [auto] prereq check: reachable - starting download
call "%RUSTUP%" default "%RSCH%" --profile minimal --no-self-update >>"%LOG%" 2>&1
set "RC=%ERRORLEVEL%"
>>"%LOG%" echo [auto] download exit code %RC%
if "%RC%"=="0" goto :rust_verify
if exist "%USERPROFILE%\.rustup\toolchains" goto :rust_check_dirs
goto :rust_retry

:rust_net_bad
echo [X] static.rust-lang.org is NOT reachable from this PC.
>>"%LOG%" echo [auto] prereq check: UNREACHABLE
>>"%LOG%" type "%HERE%rustup-net.txt"
echo     So this is a network problem - not a Rust/rustup problem.
echo     Test it yourself in this window:
echo       curl -I https://static.rust-lang.org/dist/channel-rust-stable.toml
echo       ping static.rust-lang.org
echo       nslookup static.rust-lang.org
echo.
echo     Most common causes on Iranian connections:
echo       a. a stale proxy/hosts entry pointing the domain at 127.0.0.1
echo       b. DNS returns a blocked/black-holed address (SNI filtering answers 200)
echo       c. antivirus/firewall TLS inspection breaking the certificate
echo       d. Windows TLS 1.2 disabled in Internet Options
echo.
echo     Quick fixes to try in THIS window, one by one:
echo       1. set RUSTUP_DIST_SERVER=https://rsproxy.cn
echo          set RUSTUP_UPDATE_ROOT=https://rsproxy.cn/rustup
echo          "%RUSTUP%" default stable
echo       2. netsh winhttp reset proxy
echo          ipconfig /flushdns
echo       3. ipconfig /all   (look at the DNS server) then add 1.1.1.1 in
echo          Control Panel - Network - Adapter - IPv4 - DNS
echo.
echo     Full evidence saved to:  %RUSTLOG%
echo                              %HERE%rustup-net.txt
>>"%LOG%" echo ERROR static.rust-lang.org unreachable - see rustup-diag.log
exit /b 1

:rust_retry
echo [auto] first download failed (exit %RC%) - retrying ...
>>"%LOG%" echo [auto] retry 1: fresh attempt, clean env
call "%RUSTUP%" default "%RSCH%" --profile minimal --no-self-update >>"%LOG%" 2>&1
set "RC=%ERRORLEVEL%"
>>"%LOG%" echo [auto] retry 1 exit code %RC%
if "%RC%"=="0" goto :rust_verify

echo [auto] retry 2: rsproxy.cn mirror ...
>>"%LOG%" echo [auto] retry 2: rsproxy.cn
set "RUSTUP_DIST_SERVER=https://rsproxy.cn"
set "RUSTUP_UPDATE_ROOT=https://rsproxy.cn/rustup"
call "%RUSTUP%" default "%RSCH%" --profile minimal --no-self-update >>"%LOG%" 2>&1
set "RC=%ERRORLEVEL%"
>>"%LOG%" echo [auto] retry 2 exit code %RC%
if "%RC%"=="0" goto :rust_ok_mirror

echo [auto] retry 3: resetting rustup and reinstalling the toolchain ...
>>"%LOG%" echo [auto] retry 3: rustup self uninstall of toolchain state
call "%RUSTUP%" toolchain uninstall stable >nul 2>&1
set "RUSTUP_DIST_SERVER="
set "RUSTUP_UPDATE_ROOT="
call "%RUSTUP%" default "%RSCH%" >>"%LOG%" 2>&1
>>"%LOG%" echo [auto] retry 3 exit code %ERRORLEVEL%
goto :rust_check_dirs

:rust_check_dirs
goto :rust_verify

:rust_ok_mirror
>>"%LOG%" echo [auto] rust ready (via mirror)
echo [auto] Succeeded through the rsproxy.cn mirror.
echo        To keep working after a reconnect, set these permanently:
echo          setx RUSTUP_DIST_SERVER https://rsproxy.cn
echo          setx RUSTUP_UPDATE_ROOT https://rsproxy.cn/rustup
set "RUSTUP_DIST_SERVER=https://rsproxy.cn"
set "RUSTUP_UPDATE_ROOT=https://rsproxy.cn/rustup"
call "%RUSTUP%" set auto-self-update disable >nul 2>&1
goto :rust_verify

:rust_verify
set "RCVER="
for /f "tokens=*" %%v in ('rustc --version 2^>nul') do set "RCVER=%%v"
if defined RCVER goto :rust_ok
echo [X] Toolchain still not active after 4 attempts.
echo     Network: %NETOK%   (curl probe exit %NETRC%)
echo     Look inside %LOG% right after "[auto] download exit code" - the
echo     rustup error text there says exactly which host failed.
echo     Evidence: %RUSTLOG%
>>"%LOG%" echo ERROR rust toolchain activation failed after retries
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
if defined FORCE_INSTALL goto :npm_install
if not exist "%ROOT%\node_modules" goto :npm_install
echo [3/6] Dependencies present ^(use --install to refresh^)
>>"%LOG%" echo [3/6] node_modules present
goto :after_install

:npm_install
echo [3/6] npm install ...
>>"%LOG%" echo [3/6] npm install
call npm install --no-audit --no-fund
if errorlevel 1 goto :e_fail
goto :after_install

:after_install

rem ---------- 4) Rust core self-test ----------
echo [4/6] Rust core: cargo test ...
>>"%LOG%" echo [4/6] cargo test start
pushd "%ROOT%\src-tauri"
cargo test --quiet
set "TESTFAIL=%errorlevel%"
popd
if not "%TESTFAIL%"=="0" goto :e_fail
>>"%LOG%" echo [4/6] cargo test OK

rem ---------- 5) build the frontend bundle ----------
echo [5/6] Frontend production build ...
>>"%LOG%" echo [5/6] frontend build start
call npm run build --workspace web
if errorlevel 1 goto :e_fail
>>"%LOG%" echo [5/6] frontend build OK

rem ---------- 6) run Tauri ----------
if defined BUNDLE goto :bundle
echo [6/6] Tauri dev - starting the desktop app ^(Ctrl+C to stop^)
>>"%LOG%" echo [6/6] tauri dev start
call npm run tauri:dev
if errorlevel 1 goto :e_fail
>>"%LOG%" echo app stopped
exit /b 0

:bundle
echo [6/6] Tauri bundle ^(NSIS/MSI^) - this may take a few minutes ...
>>"%LOG%" echo [6/6] tauri build start
call npm run tauri:build
if errorlevel 1 goto :e_fail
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

:e_fail
echo.
echo [X] A step failed. The messages above say why.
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
echo [auto] attempt 1/3: official server static.rust-lang.org ...
>>"%LOG%" echo [auto] attempt 1: official server
call "%RUSTUP%" default stable >>"%LOG%" 2>&1
set "RC=%ERRORLEVEL%"
>>"%LOG%" echo [auto] attempt 1 exit code %RC%
if "%RC%"=="0" goto :rust_verify
if exist "%USERPROFILE%\.rustup\toolchains" goto :rust_check_dirs

echo [auto] attempt 2/3: mirror in China (rsproxy.cn - usually reachable from Iran) ...
>>"%LOG%" echo [auto] attempt 2: rsproxy.cn mirror
set "RUSTUP_DIST_SERVER=https://rsproxy.cn"
set "RUSTUP_UPDATE_ROOT=https://rsproxy.cn/rustup"
call "%RUSTUP%" default stable >>"%LOG%" 2>&1
set "RC=%ERRORLEVEL%"
>>"%LOG%" echo [auto] attempt 2 exit code %RC%
if "%RC%"=="0" goto :rust_ok_mirror
if exist "%USERPROFILE%\.rustup\toolchains" goto :rust_check_dirs

echo [auto] attempt 3/3: minimal profile on the official server ...
>>"%LOG%" echo [auto] attempt 3: official minimal
call "%RUSTUP%" toolchain install stable --profile minimal >>"%LOG%" 2>&1
>>"%LOG%" echo [auto] attempt 3 install exit code %ERRORLEVEL%
call "%RUSTUP%" default stable >>"%LOG%" 2>&1
>>"%LOG%" echo [auto] attempt 3 default exit code %ERRORLEVEL%
goto :rust_check_dirs

:rust_check_dirs
goto :rust_verify

:rust_ok_mirror
>>"%LOG%" echo [auto] rust ready (via mirror)
echo [auto] Succeeded through the rsproxy.cn mirror.
echo        Setting it permanently for this user so future updates work:
set "RUSTUP_DIST_SERVER=https://rsproxy.cn"
set "RUSTUP_UPDATE_ROOT=https://rsproxy.cn/rustup"
"%RUSTUP%" set auto-self-update disable >nul 2>&1
>>"%LOG%" echo [auto] mirror succeeded; env vars set for this session
echo        (If your network changes, remove RUSTUP_DIST_SERVER from the user environment)
goto :rust_verify

:rust_verify
set "RCVER="
for /f "tokens=*" %%v in ('rustc --version 2^>nul') do set "RCVER=%%v"
if defined RCVER goto :rust_ok
echo [X] rustup could not download the stable toolchain.
echo     Cause is almost always the network: static.rust-lang.org is filtered
echo     or a proxy/antivirus intercepts HTTPS.
echo.
echo     Manual options (run one of them in THIS window):
echo       1. through a VPN/proxy, then:  "%RUSTUP%" default stable
echo       2. or use the China mirror:   set RUSTUP_DIST_SERVER=https://rsproxy.cn
echo                                     "%RUSTUP%" default stable
echo       3. or open https://rsproxy.cn in a browser and follow its instructions
echo.
echo     The full rustup output is in:  %LOG%
>>"%LOG%" echo ERROR rust toolchain activation failed - see rustup output above
exit /b 1

:rust_bad
echo [X] Rust is required but could not be installed automatically.
echo     Manual:   winget install Rustlang.Rustup    then reopen this window
echo     Download: https://rustup.rs
>>"%LOG%" echo ERROR rust install failed
exit /b 1

:rust_ok
>>"%LOG%" echo [auto] rust ready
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
