@echo off
rem ============================================================================
rem  GAcc 2 | fix-rust.bat   v2026-12-04.9
rem  Standalone repair for the Rust toolchain download.
rem  Use it when run-pc.bat says the toolchain could not be installed.
rem
rem  Why this exists: on some connections static.rust-lang.org answers a
rem  browser but NOT curl/rustup. The usual reason is a dead IPv6 route -
rem  browsers fall back to IPv4 automatically, curl and rustup just hang
rem  until the timeout, which looks exactly like a "filtered" domain.
rem
rem  What it does:
rem    1. tests static.rust-lang.org over IPv4 and over the default DNS
rem    2. if both fail, scans Rust mirrors and takes the first that answers:
rem       aliyun, tuna, ustc, sjtu, rsproxy.cn
rem    3. installs stable-x86_64-pc-windows-msvc from the working source
rem    4. verifies rustc --version and prints how to persist the mirror
rem    5. checks crates.io; only if it is unreachable it writes a cargo
rem       source-replacement config so cargo can still fetch crates
rem
rem  Every probe and the full rustup -v output go to fix-rust.log.
rem ============================================================================
setlocal DisableDelayedExpansion
chcp 65001 >nul
title GAcc 2 - Rust fix
set "HERE=%~dp0"
set "LOG=%HERE%fix-rust.log"
set "PROBE=%HERE%fix-rust.tmp"
set "RSCH=stable-x86_64-pc-windows-msvc"
set "RUSTUP=%USERPROFILE%\.cargo\bin\rustup.exe"
set "MIRROR="
set "MIRRORNAME="
set "USED="
set "USEDNAME="
set "AUTO="
if /i "%~1"=="/auto" set "AUTO=1"
>>"%LOG%" echo ==== %DATE% %TIME% fix-rust start

echo.
echo  ============================================================
echo   GAcc 2 - Rust download repair
echo   log: %LOG%
echo  ============================================================
echo.

rem ---------- 0) already installed? ----------
set "HAVE="
for /f "tokens=*" %%v in ('rustc --version 2^>nul') do set "HAVE=%%v"
if not defined HAVE goto :step1
echo  Rust is already active: %HAVE%
echo  Nothing to repair. Run run-pc.bat.
>>"%LOG%" echo [auto] rustc already present: %HAVE%
goto :stop0

:step1
echo [1/5] curl present?
where curl >nul 2>nul
if errorlevel 1 goto :no_curl
echo       ok
>>"%LOG%" echo [auto] curl found
if not exist "%RUSTUP%" goto :no_rustup

echo.
echo [2/5] official server: IPv4 first, then default DNS
call :try "official IPv4" "https://static.rust-lang.org" "-4" "/dist/channel-rust-stable.toml"
if not errorlevel 1 goto :net_official
call :try "official default" "https://static.rust-lang.org" "" "/dist/channel-rust-stable.toml"
if not errorlevel 1 goto :net_official

echo.
echo [3/5] official server unreachable - scanning mirrors
call :try "aliyun" "https://mirrors.aliyun.com/rustup" "-4" "/dist/channel-rust-stable.toml"
if not errorlevel 1 goto :net_mirror
call :try "tuna" "https://mirrors.tuna.tsinghua.edu.cn/rustup" "-4" "/dist/channel-rust-stable.toml"
if not errorlevel 1 goto :net_mirror
call :try "ustc" "https://mirrors.ustc.edu.cn/rust-static" "-4" "/dist/channel-rust-stable.toml"
if not errorlevel 1 goto :net_mirror
call :try "sjtu" "https://mirrors.sjtug.sjtu.edu.cn/rust-static" "-4" "/dist/channel-rust-stable.toml"
if not errorlevel 1 goto :net_mirror
call :try "rsproxy.cn" "https://rsproxy.cn" "-4" "/dist/channel-rust-stable.toml"
if not errorlevel 1 goto :net_mirror

echo.
echo [X] Neither the official server nor any known mirror answered.
echo     So this PC cannot reach ANY Rust download host - that is a
echo     routing / proxy / firewall problem, not a rustup problem.
echo     Things to check, in this order:
echo       1. ipconfig /flushdns
echo       2. netsh winhttp reset proxy
echo       3. ipconfig /all  - look at the DNS server address
echo       4. set Windows DNS to 1.1.1.1 or 8.8.8.8
echo       5. temporarily disable the antivirus web shield
echo     Then run this file again.
echo.
echo     Evidence: %LOG%
>>"%LOG%" echo ERROR all rust probes failed
goto :stop1

:net_official
echo.
echo [3/5] official server works - no mirror needed.
set "MIRRORNAME="
goto :install

:net_mirror
echo.
echo [3/5] mirror selected: %MIRRORNAME%
echo       %MIRROR%
goto :install

:install
echo.
echo [4/5] installing %RSCH% ...
set "USED="
set "USEDNAME="
if defined MIRRORNAME set "USED=%MIRROR%"
if defined MIRRORNAME set "USEDNAME=%MIRRORNAME%"
set "PATH=%PATH%;%USERPROFILE%\.cargo\bin"
set "RUSTUP_DIST_SERVER=%MIRROR%"
set "RUSTUP_UPDATE_ROOT="
if /i "%MIRROR%"=="https://rsproxy.cn" set "RUSTUP_UPDATE_ROOT=https://rsproxy.cn/rustup"
call "%RUSTUP%" -v default "%RSCH%" --profile minimal --no-self-update >>"%LOG%" 2>&1
set "RC=%ERRORLEVEL%"
>>"%LOG%" echo [auto] install exit %RC%
set "RCVER="
for /f "tokens=*" %%v in ('rustc --version 2^>nul') do set "RCVER=%%v"
if defined RCVER goto :verify_ok
echo.
echo [X] The download still failed although the source answered.
echo     rustup -v explains it in the log - last lines:
echo.
powershell -NoProfile -Command "Get-Content -Path '%LOG%' -Tail 25"
>>"%LOG%" echo ERROR install failed rc=%RC%
goto :stop1

:verify_ok
echo       OK: %RCVER%
call "%RUSTUP%" set auto-self-update disable >nul 2>&1
>>"%LOG%" echo [auto] toolchain installed: %RCVER%

echo.
echo [5/5] crates.io - cargo needs it for 'cargo test'
call :try "crates.io IPv4" "https://index.crates.io" "-4" "/config.json"
if not errorlevel 1 goto :crates_ok
call :try "crates.io default" "https://index.crates.io" "" "/config.json"
if not errorlevel 1 goto :crates_ok
echo       crates.io is NOT reachable - cargo would fail to fetch crates.
call :try "rsproxy crates index" "https://rsproxy.cn/index" "-4" "/config.json"
if errorlevel 1 goto :crates_nomirror
call :write_cargo
goto :done

:crates_ok
echo       ok - cargo can fetch crates normally.
>>"%LOG%" echo [auto] crates.io reachable
goto :done

:crates_nomirror
echo       No cargo mirror answered either. 'cargo test' may fail -
echo       run run-pc.bat and send fix-rust.log if it does.
>>"%LOG%" echo [auto] crates.io and mirror both unreachable
goto :done

:done
echo.
echo  ============================================================
echo   DONE - Rust is ready
echo  ============================================================
rustc --version
cargo --version
echo.
if not defined USEDNAME echo   source: official server
if defined USEDNAME echo   source: %USEDNAME%
if defined USED echo   to keep this mirror after a reboot run:
if defined USED echo       setx RUSTUP_DIST_SERVER %USED%
if /i "%USED%"=="https://rsproxy.cn" echo       setx RUSTUP_UPDATE_ROOT https://rsproxy.cn/rustup
echo.
echo   Next: close this window, open a NEW terminal, cd to the repo:
echo       cd /d C:\path\to\max-project
echo       run-pc.bat
echo.
>>"%LOG%" echo [auto] fix-rust finished OK
if defined AUTO exit /b 0
pause
exit /b 0

rem ============================================================================
rem  helpers
rem ============================================================================
:try
rem  %1 name   %2 base url   %3 curl flags   %4 path
set "TNAME=%~1"
set "TBASE=%~2"
set "TFLAG=%~3"
set "TPATH=%~4"
set "CODE=000"
curl -sS %TFLAG% -o nul -w "%%{http_code}" --max-time 20 "%TBASE%%TPATH%" >"%PROBE%" 2>nul
set /p CODE=<"%PROBE%"
>>"%LOG%" echo probe [%TNAME%] %TBASE%%TPATH% -> %CODE%
if "%CODE%"=="200" goto :try_hit
echo       [--] %TNAME%  code %CODE%
exit /b 1
:try_hit
echo       [OK] %TNAME%
set "MIRROR=%TBASE%"
set "MIRRORNAME=%TNAME%"
exit /b 0

:write_cargo
echo       writing cargo source replacement to %USERPROFILE%\.cargo\config.toml
if not exist "%USERPROFILE%\.cargo" mkdir "%USERPROFILE%\.cargo" >nul 2>&1
if exist "%USERPROFILE%\.cargo\config.toml" copy /y "%USERPROFILE%\.cargo\config.toml" "%USERPROFILE%\.cargo\config.toml.bak" >nul 2>&1
>>"%USERPROFILE%\.cargo\config.toml" echo [source.crates-io]
>>"%USERPROFILE%\.cargo\config.toml" echo replace-with = "rsproxy-sparse"
>>"%USERPROFILE%\.cargo\config.toml" echo.
>>"%USERPROFILE%\.cargo\config.toml" echo [source.rsproxy-sparse]
>>"%USERPROFILE%\.cargo\config.toml" echo registry = "sparse+https://rsproxy.cn/index/"
>>"%LOG%" echo [auto] cargo source replacement written
echo       done - backup at config.toml.bak
exit /b 0

rem ============================================================================
rem  exits
rem ============================================================================
:no_curl
echo [X] curl.exe was not found. It ships with Windows 10 1803 and newer.
echo     Update Windows or install curl, then run this file again.
>>"%LOG%" echo ERROR curl missing
goto :stop1

:no_rustup
echo [X] rustup is not installed:
echo       %RUSTUP%
echo     Install it first:   winget install Rustlang.Rustup
echo     or simply run      run-pc.bat
>>"%LOG%" echo ERROR rustup missing
goto :stop1

:stop0
echo.
if defined AUTO exit /b 0
pause
exit /b 0

:stop1
echo.
if defined AUTO exit /b 1
echo  Press any key to close . . .
pause >nul
exit /b 1
