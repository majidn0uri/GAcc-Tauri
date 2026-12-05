@echo off
rem ============================================================================
rem  GAcc 2 | fix-rust.bat   v2026-12-05.24
rem  Installs the Rust toolchain on machines where the download fails.
rem
rem  Two proven root causes are handled automatically:
rem
rem   1. SYSTEM PROXY. Browsers use the Windows proxy setting, curl and rustup
rem      do not - they only read HTTPS_PROXY / HTTP_PROXY. So a page opens in
rem      the browser while every command-line download times out. The proxy is
rem      read from the registry here and handed to curl and rustup.
rem
rem   2. DEAD IPv6 ROUTE. Browsers race IPv4 and IPv6 in parallel, curl does
rem      not. Every probe below therefore tries IPv4 explicitly.
rem
rem  Then, if the official server still refuses, it scans five Rust mirrors and
rem  installs stable-x86_64-pc-windows-msvc from the first one that answers.
rem  Finally it checks crates.io (needed by cargo test) and only if that is
rem  unreachable writes a cargo source replacement into ~/.cargo/config.toml.
rem
rem  Switches:  /auto    no pauses, used by run-pc.bat
rem  Output:    fix-rust.log next to this file
rem ============================================================================
setlocal DisableDelayedExpansion
set "BATVER=2026-12-05.24"
chcp 65001 >nul
title GAcc 2 - Rust fix
set "HERE=%~dp0"
set "LOG=%HERE%fix-rust.log"
set "RSCH=stable-x86_64-pc-windows-msvc"
set "RUSTUP=%USERPROFILE%\.cargo\bin\rustup.exe"
set "MIRROR="
set "MIRRORNAME="
set "PROXYUSED="
set "SYS_PROXY="
set "AUTO="
if /i "%~1"=="/auto" set "AUTO=1"
>>"%LOG%" echo.
>>"%LOG%" echo ==== %DATE% %TIME% fix-rust v2026-12-05.24 start

echo.
echo  ============================================================
echo   GAcc 2 - Rust toolchain repair   v%BATVER%
echo   log: %LOG%
echo  ============================================================
echo.

rem ---------- 0) already installed ----------
set "HAVE="
for /f "tokens=*" %%v in ('rustc --version 2^>nul') do set "HAVE=%%v"
if not defined HAVE goto :step1
echo  Rust is already active: %HAVE%
echo  Nothing to repair - run run-pc.bat
>>"%LOG%" echo [auto] rustc present already: %HAVE%
goto :done_ok

:step1
echo [1/5] checking curl and rustup ...
where curl >nul 2>nul
if errorlevel 1 goto :no_curl
if not exist "%RUSTUP%" goto :no_rustup
echo       ok
>>"%LOG%" echo [auto] curl and rustup found

rem ---------- 2) system proxy ----------
echo.
echo [2/5] detecting the Windows system proxy ...
set "SYS_PROXY="
set "PROXYEN="
for /f "tokens=3" %%a in ('reg query "HKCU\Software\Microsoft\Windows\CurrentVersion\Internet Settings" /v ProxyEnable 2^>nul ^| find /i "ProxyEnable"') do set "PROXYEN=%%a"
for /f "tokens=3" %%a in ('reg query "HKCU\Software\Microsoft\Windows\CurrentVersion\Internet Settings" /v ProxyServer 2^>nul ^| find /i "ProxyServer"') do set "SYS_PROXY=%%a"
if defined SYS_PROXY for /f "tokens=2 delims==" %%b in ("%SYS_PROXY%") do set "SYS_PROXY=%%b"
if not "%PROXYEN%"=="0x1" set "SYS_PROXY="
if not defined SYS_PROXY goto :noproxy
echo       proxy found: %SYS_PROXY%
echo       (this is why the browser works while curl times out)
>>"%LOG%" echo [auto] system proxy: %SYS_PROXY%
goto :probe

:noproxy
echo       none set - probing without a proxy
>>"%LOG%" echo [auto] no system proxy

rem ---------- 3) find a working source ----------
:probe
echo.
echo [3/5] looking for a Rust download source that answers ...
call :scan "official" "https://static.rust-lang.org"
if defined MIRROR goto :have_source
call :scan "aliyun" "https://mirrors.aliyun.com/rustup"
if defined MIRROR goto :have_source
call :scan "tuna" "https://mirrors.tuna.tsinghua.edu.cn/rustup"
if defined MIRROR goto :have_source
call :scan "ustc" "https://mirrors.ustc.edu.cn/rust-static"
if defined MIRROR goto :have_source
call :scan "sjtu" "https://mirrors.sjtug.sjtu.edu.cn/rust-static"
if defined MIRROR goto :have_source
call :scan "rsproxy" "https://rsproxy.cn"
if defined MIRROR goto :have_source
goto :no_source

:have_source
echo.
echo [4/5] installing %RSCH% from %MIRRORNAME% ...
rem the toolchain may already be present from an earlier partial run
set "RCVER="
for /f "tokens=*" %%v in ('rustc --version 2^>nul') do set "RCVER=%%v"
if not defined RCVER goto :do_install
echo       already active: %RCVER% - skipping the download
goto :after_install
:do_install
if /i not "%MIRROR%"=="https://static.rust-lang.org" set "RUSTUP_DIST_SERVER=%MIRROR%"
if /i "%MIRRORNAME%"=="rsproxy" set "RUSTUP_UPDATE_ROOT=https://rsproxy.cn/rustup"
if defined PROXYUSED set "HTTPS_PROXY=http://%PROXYUSED%"
if defined PROXYUSED set "HTTP_PROXY=http://%PROXYUSED%"
set "PATH=%PATH%;%USERPROFILE%\.cargo\bin"
>>"%LOG%" echo [auto] install source=%MIRROR% proxy=%PROXYUSED%

call "%RUSTUP%" -v toolchain install "%RSCH%" --profile minimal --no-self-update >>"%LOG%" 2>&1
set "RC=%ERRORLEVEL%"
>>"%LOG%" echo [auto] toolchain install exit %RC%
if not "%RC%"=="0" goto :install_failed
call "%RUSTUP%" default "%RSCH%" >>"%LOG%" 2>&1
>>"%LOG%" echo [auto] rustup default exit %ERRORLEVEL%

:after_install
set "RCVER="
for /f "tokens=*" %%v in ('rustc --version 2^>nul') do set "RCVER=%%v"
if not defined RCVER goto :install_failed
echo       OK: %RCVER%
>>"%LOG%" echo [auto] toolchain ready: %RCVER%
call "%RUSTUP%" set auto-self-update disable >nul 2>&1
if not defined SYS_PROXY goto :after_proxy_hint
echo.
echo       Cargo needs this proxy too - writing ~/.cargo/config.toml ...
call :write_proxy
:after_proxy_hint

rem ---------- 5) crates.io ----------
echo.
echo [5/5] crates.io (cargo needs it for 'cargo test') ...
call :probe_url "https://index.crates.io/config.json"
if "%CODE%"=="200" goto :crates_ok
echo       crates.io NOT reachable - setting up a cargo mirror
call :probe_url "https://rsproxy.cn/index/config.json"
if not "%CODE%"=="200" goto :crates_nomirror
call :write_cargo
goto :summary

:crates_ok
echo       ok
>>"%LOG%" echo [auto] crates.io reachable
goto :summary

:crates_nomirror
echo       no cargo mirror either - 'cargo test' may fail, send fix-rust.log
>>"%LOG%" echo [auto] crates.io and its mirror unreachable
goto :summary

:summary
echo.
echo  ============================================================
echo   DONE - Rust is ready
echo  ============================================================
rustc --version
cargo --version
echo.
echo   source: %MIRRORNAME%
if defined PROXYUSED echo   proxy:  %PROXYUSED%
if defined SYS_PROXY echo.
if defined SYS_PROXY echo   Your browser works because of this proxy but curl/rustup do not
if defined SYS_PROXY echo   read the Windows setting. Keep it for cargo too:
if defined SYS_PROXY echo       setx HTTPS_PROXY http://%SYS_PROXY%
if defined SYS_PROXY echo       setx HTTP_PROXY  http://%SYS_PROXY%
if defined SYS_PROXY echo       http.proxy is already in ~/.cargo/config.toml, so cargo works too
if /i not "%MIRROR%"=="https://static.rust-lang.org" echo   Keep the mirror after a reboot:
if /i not "%MIRROR%"=="https://static.rust-lang.org" echo       setx RUSTUP_DIST_SERVER %MIRROR%
if /i "%MIRRORNAME%"=="rsproxy" echo       setx RUSTUP_UPDATE_ROOT https://rsproxy.cn/rustup
echo.
echo   Next: close this window, open a NEW terminal in the project and run
echo       run-pc.bat
echo.
>>"%LOG%" echo [auto] fix-rust finished OK source=%MIRRORNAME% proxy=%PROXYUSED%
goto :done_ok

rem ============================================================================
rem  helpers
rem ============================================================================

:scan
rem  %1 label   %2 base url
set "SNAME=%~1"
set "SBASE=%~2"
if not defined SYS_PROXY goto :scan_direct
call :probe_url "%SBASE%/dist/channel-rust-stable.toml"
if "%CODE%"=="200" goto :scan_hit_proxy
:scan_direct
call :probe_url "%SBASE%/dist/channel-rust-stable.toml"
if "%CODE%"=="200" goto :scan_hit_direct
echo       [--] %SNAME%
exit /b 1
:scan_hit_proxy
echo       [OK] %SNAME%   via system proxy
>>"%LOG%" echo probe [%SNAME%] %SBASE% -> 200 via proxy
set "MIRROR=%SBASE%"
set "MIRRORNAME=%SNAME%"
set "PROXYUSED=%SYS_PROXY%"
exit /b 0
:scan_hit_direct
echo       [OK] %SNAME%   direct
>>"%LOG%" echo probe [%SNAME%] %SBASE% -> 200 direct
set "MIRROR=%SBASE%"
set "MIRRORNAME=%SNAME%"
set "PROXYUSED="
exit /b 0

:probe_url
rem  %1 url - sets CODE. No temp file: two instances used to lock each other.
set "CODE=000"
set "PRX="
if defined SYS_PROXY set "PRX=http://%SYS_PROXY%"
for /f "delims=" %%c in ('curl -sS -4 -o nul -w "%%{http_code}" --connect-timeout 8 --max-time 15 --proxy "%PRX%" "%~1" 2^>nul') do set "CODE=%%c"
if "%CODE%"=="200" exit /b 0
for /f "delims=" %%c in ('curl -sS -4 -o nul -w "%%{http_code}" --connect-timeout 8 --max-time 15 --noproxy "*" "%~1" 2^>nul') do set "CODE=%%c"
exit /b 0

:write_proxy
if not exist "%USERPROFILE%\.cargo" mkdir "%USERPROFILE%\.cargo" >nul 2>&1
if exist "%USERPROFILE%\.cargo\config.toml" copy /y "%USERPROFILE%\.cargo\config.toml" "%USERPROFILE%\.cargo\config.toml.bak" >nul 2>&1
>>"%USERPROFILE%\.cargo\config.toml" echo [http]
>>"%USERPROFILE%\.cargo\config.toml" echo proxy = "http://%SYS_PROXY%"
>>"%LOG%" echo [auto] cargo proxy written: http://%SYS_PROXY%
echo       done - old file kept as config.toml.bak
exit /b 0

:write_cargo
echo       writing %USERPROFILE%\.cargo\config.toml
if not exist "%USERPROFILE%\.cargo" mkdir "%USERPROFILE%\.cargo" >nul 2>&1
if exist "%USERPROFILE%\.cargo\config.toml" copy /y "%USERPROFILE%\.cargo\config.toml" "%USERPROFILE%\.cargo\config.toml.bak" >nul 2>&1
>>"%USERPROFILE%\.cargo\config.toml" echo [source.crates-io]
>>"%USERPROFILE%\.cargo\config.toml" echo replace-with = "rsproxy-sparse"
>>"%USERPROFILE%\.cargo\config.toml" echo.
>>"%USERPROFILE%\.cargo\config.toml" echo [source.rsproxy-sparse]
>>"%USERPROFILE%\.cargo\config.toml" echo registry = "sparse+https://rsproxy.cn/index/"
>>"%LOG%" echo [auto] cargo source replacement written
echo       done - old file kept as config.toml.bak
exit /b 0

rem ============================================================================
rem  exits
rem ============================================================================

:no_source
echo.
echo [X] No Rust download source answered at all.
echo     Not even mirrors - so the whole machine cannot reach them.
echo     Send fix-rust.log and the output of these two commands:
echo         curl -sS -4 -o nul -w "%%{http_code}" --max-time 20 https://mirrors.aliyun.com/rustup/dist/channel-rust-stable.toml
echo         ipconfig /all
>>"%LOG%" echo ERROR no source answered
goto :done_fail

:install_failed
echo.
echo [X] Download failed even though the source answered.
echo     Last lines of the rustup transcript:
echo.
powershell -NoProfile -Command "Get-Content -Path '%LOG%' -Tail 25" 2>nul
>>"%LOG%" echo ERROR install failed rc=%RC%
goto :done_fail

:no_curl
echo [X] curl.exe was not found. It ships with Windows 10 1803 and newer.
>>"%LOG%" echo ERROR curl missing
goto :done_fail

:no_rustup
echo [X] rustup is not installed:
echo       %RUSTUP%
echo     Run run-pc.bat - it installs rustup with winget first.
>>"%LOG%" echo ERROR rustup missing
goto :done_fail

:done_ok
echo.
if defined AUTO exit /b 0
pause
exit /b 0

:done_fail
echo.
echo  Full evidence: %LOG%
echo.
if defined AUTO exit /b 1
echo  Press any key to close . . .
pause >nul
exit /b 1
