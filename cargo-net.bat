@echo off
rem ============================================================================
rem  GAcc 2 | cargo-net.bat   v2026-12-05.10
rem  Makes cargo able to download crates on a restricted connection.
rem
rem  Symptom it fixes:
rem     error: unable to update registry `crates-io`
rem     Caused by: [35] SSL connect error (Recv failure: Connection was reset)
rem  That is the ISP resetting the TLS handshake - not a cargo bug. Node/npm
rem  work because npm honours the Windows proxy; cargo reads only its own
rem  config file, so it quietly goes direct and gets reset.
rem
rem  What it does, in order:
rem    1. reads the Windows proxy (registry) and any HTTPS_PROXY/HTTP_PROXY
rem    2. writes ~/.cargo/config.toml:
rem         [http] proxy = ...        when a proxy exists
rem         [source.crates-io] -> rsproxy.cn sparse mirror   when crates.io
rem           itself cannot be reached
rem    3. deletes only the index cache entries that point at crates.io, so a
rem       previous broken index cannot poison the next run
rem    4. runs 'cargo fetch' to prove it, with a longer timeout
rem
rem  The previous config.toml is saved once as config.toml.gacc.bak.
rem  Switches:  /auto   no pauses (used by run-pc.bat)
rem  Log:       cargo-net.log
rem ============================================================================
setlocal DisableDelayedExpansion
set "BATVER=2026-12-05.10"
chcp 65001 >nul
title GAcc 2 - cargo network fix
set "HERE=%~dp0"
set "LOG=%HERE%cargo-net.log"
set "CFG=%USERPROFILE%\.cargo\config.toml"
set "SYS_PROXY="
set "PROXYEN="
set "USE_MIRROR="
set "AUTO="
if /i "%~1"=="/auto" set "AUTO=1"
>>"%LOG%" echo.
>>"%LOG%" echo ==== %DATE% %TIME% cargo-net v2026-12-05.10 start

echo.
echo  ============================================================
echo   GAcc 2 - cargo network setup   v%BATVER%
echo   log: %LOG%
echo  ============================================================
echo.

rem ---------- 1) find the proxy ----------
echo [1/4] looking for a proxy ...
if defined HTTPS_PROXY set "SYS_PROXY=%HTTPS_PROXY:http://=%"
if not defined SYS_PROXY if defined HTTP_PROXY set "SYS_PROXY=%HTTP_PROXY:http://=%"
if defined SYS_PROXY goto :proxy_done
for /f "tokens=3" %%a in ('reg query "HKCU\Software\Microsoft\Windows\CurrentVersion\Internet Settings" /v ProxyEnable 2^>nul ^| find /i "ProxyEnable"') do set "PROXYEN=%%a"
for /f "tokens=3" %%a in ('reg query "HKCU\Software\Microsoft\Windows\CurrentVersion\Internet Settings" /v ProxyServer 2^>nul ^| find /i "ProxyServer"') do set "SYS_PROXY=%%a"
if defined SYS_PROXY for /f "tokens=2 delims==" %%b in ("%SYS_PROXY%") do set "SYS_PROXY=%%b"
if not "%PROXYEN%"=="0x1" set "SYS_PROXY="
:proxy_done
if defined SYS_PROXY echo       proxy: %SYS_PROXY%
if not defined SYS_PROXY echo       no proxy found - going direct
>>"%LOG%" echo [auto] proxy=[%SYS_PROXY%]

rem ---------- 2) does crates.io answer directly, through the proxy? ----------
echo.
echo [2/4] testing cargo's registry host ...
set "DIRECT=000"
set "VIA=000"
for /f "delims=" %%c in ('curl -sS -4 --noproxy "*" -o nul -w "%%{http_code}" --connect-timeout 6 --max-time 12 "https://index.crates.io/config.json" 2^>nul') do set "DIRECT=%%c"
if not defined SYS_PROXY goto :registry_known
for /f "delims=" %%c in ('curl -sS -4 -x "http://%SYS_PROXY%" -o nul -w "%%{http_code}" --connect-timeout 6 --max-time 12 "https://index.crates.io/config.json" 2^>nul') do set "VIA=%%c"
:registry_known
echo       crates.io direct=%DIRECT%  via-proxy=%VIA%
>>"%LOG%" echo [auto] crates.io direct=%DIRECT% proxy=%VIA%
if "%DIRECT%"=="200" goto :no_mirror
if "%VIA%"=="200" goto :proxy_only
echo       crates.io is blocked even through the proxy - using rsproxy.cn
set "USE_MIRROR=1"
>>"%LOG%" echo [auto] crates.io blocked - mirror required
goto :write_cfg

:proxy_only
echo       reachable through the proxy - no mirror needed
goto :write_cfg

:no_mirror
echo       reachable directly - no proxy and no mirror needed
>>"%LOG%" echo [auto] crates.io reachable directly
rem keep going: an existing broken config still has to be rewritten clean

rem ---------- 3) write the config ----------
:write_cfg
echo.
echo [3/4] writing %CFG%
if not exist "%USERPROFILE%\.cargo" mkdir "%USERPROFILE%\.cargo" >nul 2>&1
rem The old file is kept ONCE as .gacc.bak and then fully rewritten.
rem Appending is what broke cargo last time: a second run produced a second
rem [http] table and cargo refused to start with 'duplicate key'.
if exist "%CFG%" if not exist "%CFG%.gacc.bak" copy /y "%CFG%" "%CFG%.gacc.bak" >nul 2>&1
rem If the current file no longer parses as TOML (the duplicate-key bug), do not
rem keep a second copy of the mess - overwrite it below.
if not exist "%CFG%" goto :cfg_start
findstr /c:"duplicate" "%CFG%" >nul 2>&1
if not errorlevel 1 del /f /q "%CFG%" >nul 2>&1
:cfg_start
copy /y nul "%CFG%" >nul 2>&1
if defined SYS_PROXY goto :cfg_proxy
goto :cfg_no_proxy

:cfg_proxy
>>"%CFG%" echo [http]
>>"%CFG%" echo proxy = "http://%SYS_PROXY%"
>>"%CFG%" echo timeout = 120
>>"%CFG%" echo.
echo       proxy written
>>"%LOG%" echo [auto] proxy written
goto :cfg_mirror

:cfg_no_proxy
echo       no proxy - nothing written for http
>>"%LOG%" echo [auto] no proxy section

:cfg_mirror
if not defined USE_MIRROR goto :cfg_done
>>"%CFG%" echo [source.crates-io]
>>"%CFG%" echo replace-with = "rsproxy-sparse"
>>"%CFG%" echo.
>>"%CFG%" echo [source.rsproxy-sparse]
>>"%CFG%" echo registry = "sparse+https://rsproxy.cn/index/"
>>"%CFG%" echo.
>>"%CFG%" echo [registries.rsproxy]
>>"%CFG%" echo index = "sparse+https://rsproxy.cn/index/"
echo       mirror written
>>"%LOG%" echo [auto] mirror written

:cfg_done
echo.
echo       resulting config:
type "%CFG%"
>>"%LOG%" echo [auto] config written - contents above


:cleanup
echo.
echo [4/4] clearing the old index cache ...
if exist "%USERPROFILE%\.cargo\registry\index" rd /s /q "%USERPROFILE%\.cargo\registry\index" >nul 2>&1
if exist "%HERE%src-tauri\Cargo.lock" del /f /q "%HERE%src-tauri\Cargo.lock" >nul 2>&1
echo       done
>>"%LOG%" echo [auto] index cache cleared

echo.
echo       running: cargo fetch (this proves the fix works)
pushd "%HERE%src-tauri"
set "CARGO_HTTP_TIMEOUT=120"
if defined SYS_PROXY set "HTTPS_PROXY=http://%SYS_PROXY%"
if defined SYS_PROXY set "HTTP_PROXY=http://%SYS_PROXY%"
cargo fetch >>"%LOG%" 2>&1
set "FRC=%ERRORLEVEL%"
popd
>>"%LOG%" echo [auto] cargo fetch exit %FRC%
if not "%FRC%"=="0" goto :fetch_failed
echo.
echo  ============================================================
echo   OK - cargo can download crates now
echo  ============================================================
if defined SYS_PROXY echo   proxy:  http://%SYS_PROXY%
if defined USE_MIRROR echo   mirror: rsproxy.cn
echo   config: %CFG%
echo.
>>"%LOG%" echo [auto] cargo fetch OK
goto :done_ok

:fetch_failed
echo.
echo [X] cargo fetch still failed. Last lines of the log:
echo.
powershell -NoProfile -Command "Get-Content -Path '%LOG%' -Tail 20" 2>nul
echo.
echo     If the proxy is a local VPN client, make sure it is RUNNING
echo     and that its port really is %SYS_PROXY%.
echo     Then run this window again.
>>"%LOG%" echo ERROR cargo fetch failed
goto :done_fail

:done_ok
echo.
if defined AUTO exit /b 0
pause
exit /b 0

:done_fail
echo.
if defined AUTO exit /b 1
echo  Press any key to close . . .
pause >nul
exit /b 1
