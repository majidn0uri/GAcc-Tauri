@echo off
rem ============================================================================
rem  GAcc 2 | cargo-net.bat   v2026-12-05.23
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
rem    4. runs 'cargo build' to prove it (host target only), longer timeout
rem
rem  The previous config.toml is saved once as config.toml.gacc.bak.
rem  Switches:  /auto   no pauses (used by run-pc.bat)
rem  Log:       cargo-net.log
rem ============================================================================
setlocal DisableDelayedExpansion
set "BATVER=2026-12-05.23"
chcp 65001 >nul
title GAcc 2 - cargo network fix
set "HERE=%~dp0"
set "LOG=%HERE%cargo-net.log"
set "CFG=%USERPROFILE%\.cargo\config.toml"
set "SYS_PROXY="
set "PROXYEN="
set "USE_MIRROR="
set "AUTO="
set "RESETLOCK="
if /i "%~1"=="/auto" set "AUTO=1"
if /i "%~1"=="--reset-lock" set "RESETLOCK=1"
if /i "%~2"=="--reset-lock" set "RESETLOCK=1"
>>"%LOG%" echo.
>>"%LOG%" echo ==== %DATE% %TIME% cargo-net v2026-12-05.23 start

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
rem Direct test: clear the proxy variables for this call instead of using
rem --noproxy "*". Inside a `for /f` the quotes around the star get eaten and
rem curl then fails with "option --proxy: expected a parameter", which used to
rem make every machine look "blocked" (direct=000) and force the mirror.
set "OLD_HTTP=%HTTP_PROXY%"
set "OLD_HTTPS=%HTTPS_PROXY%"
set "HTTP_PROXY="
set "HTTPS_PROXY="
set "ALL_PROXY="
for /f "delims=" %%c in ('curl -sS -4 -o nul -w "%%{http_code}" --connect-timeout 6 --max-time 12 "https://index.crates.io/config.json" 2^>nul') do set "DIRECT=%%c"
set "HTTP_PROXY=%OLD_HTTP%"
set "HTTPS_PROXY=%OLD_HTTPS%"
if not defined SYS_PROXY goto :registry_known
for /f "delims=" %%c in ('curl -sS -4 -x "http://%SYS_PROXY%" -o nul -w "%%{http_code}" --connect-timeout 6 --max-time 12 "https://index.crates.io/config.json" 2^>nul') do set "VIA=%%c"
:registry_known
echo       crates.io direct=%DIRECT%  via-proxy=%VIA%
>>"%LOG%" echo [auto] crates.io direct=%DIRECT% proxy=%VIA%
if "%DIRECT%"=="200" goto :no_mirror
if "%VIA%"=="200" goto :proxy_only

rem Both probes failed. Two very different causes, and the message matters:
rem
rem  (a) the proxy is simply NOT RUNNING. v2rayN/Clash on 127.0.0.1 only
rem      listens while the client is up. curl then returns 000 with no
rem      connection at all - this is the common case, not censorship.
rem  (b) the proxy is up but crates.io is genuinely blocked through it.
rem
rem Distinguish them by probing a host that is never filtered - if the proxy
rem cannot even reach example.com it is down, not blocked.
set "PROXYDEAD=0"
if not defined SYS_PROXY goto :decided
for /f "delims=" %%c in ('curl -sS -4 -x "http://%SYS_PROXY%" -o nul -w "%%{http_code}" --connect-timeout 5 --max-time 8 "https://www.example.com" 2^>nul') do set "PROXYANY=%%c"
if not "%PROXYANY%"=="200" set "PROXYDEAD=1"

:decided
if "%PROXYDEAD%"=="1" (
    echo       proxy %SYS_PROXY% answers nothing - it looks CLOSED, not filtered
    >>"%LOG%" echo [auto] proxy unreachable even for example.com - proxy is down
    echo       start v2rayN/Clash first, then rerun. Using the mirror meanwhile.
) else (
    echo       crates.io blocked even through a working proxy - using rsproxy.cn
)
set "USE_MIRROR=1"
>>"%LOG%" echo [auto] mirror required

rem IMPORTANT: switching the registry throws the whole cache away. Cargo
rem keys registries by URL, so pointing crates-io at rsproxy means every
rem crate is "not found" until it is downloaded again from the mirror -
rem --offline then fails on crates that ARE present on disk, under the old
rem registry directory. This is why `cargo test --offline` reported
rem "no matching package named rusqlite" while the .crate file existed.
rem
rem Pick a mirror that actually answers from THIS machine. rsproxy.cn sits in
rem China and is often no better than crates.io from Iran - choosing it
rem blindly just moves the timeout. Probe the candidates and take the first
rem one that returns 200; MIRROR overrides the whole search when preset.
if defined MIRROR goto :mirror_chosen
set "MIRRORCN=000"
set "MIRRORTUNA=000"
set "MIRRORSJTU=000"
for /f "delims=" %%c in ('curl -sS -4 -o nul -w "%%{http_code}" --connect-timeout 5 --max-time 8 "https://rsproxy.cn/index/config.json" 2^>nul') do set "MIRRORCN=%%c"
for /f "delims=" %%c in ('curl -sS -4 -o nul -w "%%{http_code}" --connect-timeout 5 --max-time 8 "https://mirrors.tuna.tsinghua.edu.cn/crates.io-index/config.json" 2^>nul') do set "MIRRORTUNA=%%c"
for /f "delims=" %%c in ('curl -sS -4 -o nul -w "%%{http_code}" --connect-timeout 5 --max-time 8 "https://mirrors.sjtug.sjtu.edu.cn/crates.io-index/config.json" 2^>nul') do set "MIRRORSJTU=%%c"
echo       mirrors: rsproxy=%MIRRORCN%  tuna=%MIRRORTUNA%  sjtu=%MIRRORSJTU%
>>"%LOG%" echo [auto] mirrors rsproxy=%MIRRORCN% tuna=%MIRRORTUNA% sjtu=%MIRRORSJTU%
if "%MIRRORCN%"=="200" goto :mirror_cn
if "%MIRRORTUNA%"=="200" goto :mirror_tuna
if "%MIRRORSJTU%"=="200" goto :mirror_sjtu
goto :mirror_none

:mirror_cn
set "MIRROR=https://rsproxy.cn/index/"
goto :mirror_chosen

:mirror_tuna
set "MIRROR=https://mirrors.tuna.tsinghua.edu.cn/crates.io-index/"
goto :mirror_chosen

:mirror_sjtu
set "MIRROR=https://mirrors.sjtug.sjtu.edu.cn/crates.io-index/"
goto :mirror_chosen

:mirror_none
rem Nothing answers: keep rsproxy as the documented default so the failure is
rem reproducible, but say so loudly instead of pretending it worked.
set "MIRROR=https://rsproxy.cn/index/"
echo       WARNING: no mirror answered. Keeping rsproxy.cn as a last resort.
>>"%LOG%" echo [auto] no mirror reachable - defaulting to rsproxy.cn
goto :mirror_chosen

:mirror_chosen
echo       using mirror: %MIRROR%
>>"%LOG%" echo [auto] mirror=%MIRROR%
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
>>"%CFG%" echo registry = "sparse+%MIRROR%"
>>"%CFG%" echo.
>>"%CFG%" echo [registries.rsproxy]
>>"%CFG%" echo index = "sparse+%MIRROR%"
echo       mirror written
>>"%LOG%" echo [auto] mirror written

:cfg_done
echo.
echo       resulting config:
type "%CFG%"
>>"%LOG%" echo [auto] config written - contents above


:cleanup
rem Deleting the WHOLE sparse index forces cargo to re-download every version
rem list from scratch - hundreds of megabytes on a slow link. We only need to
rem drop entries that still point at crates.io so the mirror is consulted; the
rem .crate archive cache is kept untouched.
rem
rem Cargo.lock is NOT touched. Dropping it re-resolves every version and can
rem silently bump dependencies; it does not fix a network problem at all.
rem Pass --reset-lock if a corrupted lock really has to be thrown away.
echo.
echo [4/4] clearing the old index cache ...
for /d %%d in ("%USERPROFILE%\.cargo\registry\index\index.crates.io-*") do (
    echo       dropping stale index: %%~nxd
    rd /s /q "%%d" >nul 2>&1
)
if not defined RESETLOCK goto :cleanup_done
if exist "%HERE%src-tauri\Cargo.lock" (
    echo       --reset-lock: removing src-tauri\Cargo.lock
    del /f /q "%HERE%src-tauri\Cargo.lock" >nul 2>&1
)
:cleanup_done
echo       done
>>"%LOG%" echo [auto] index cache cleared (lock kept unless --reset-lock)

echo.
rem 
rem `cargo fetch` resolves EVERY target platform, so it also pulls
rem android/ios-only crates (`android_system_properties`, ...) that a Windows
rem build never touches - a lot of extra megabytes, and a failure mode that
rem looks like "network broken" when it is not.
rem `cargo build` resolves exactly what this host needs, which is also exactly
rem what `tauri dev` needs next. That is the right thing to warm up.
echo       running: cargo build (this proves the fix works)
pushd "%HERE%src-tauri"
set "CARGO_HTTP_TIMEOUT=120"
if defined SYS_PROXY set "HTTPS_PROXY=http://%SYS_PROXY%"
if defined SYS_PROXY set "HTTP_PROXY=http://%SYS_PROXY%"
cargo build >>"%LOG%" 2>&1
set "FRC=%ERRORLEVEL%"
popd
>>"%LOG%" echo [auto] cargo build exit %FRC%
if not "%FRC%"=="0" goto :fetch_failed

rem ------------------------------------------------------------------
rem THE MIRROR MUST NOT SURVIVE THIS SCRIPT.
rem
rem Cargo keys its cache by registry URL. While
rem   [source.crates-io] replace-with = "rsproxy-sparse"
rem sits in config.toml, EVERY crate is looked up under rsproxy-sparse,
rem not under index.crates.io-*. The 300+ .crate files already on disk
rem become invisible and `--offline` fails with
rem   "no matching package named rusqlite found"
rem even though nothing is actually missing. That is exactly what made
rem every launch need the internet again.
rem
rem So: the mirror is a TEMPORARY rescue hatch. Once the build works we
rem remove the redirect and keep only the proxy. The crates that were just
rem downloaded from the mirror still land in the local cache, and cargo
rem re-resolves them under crates-io on the next run - offline, no network.
if not defined USE_MIRROR goto :cfg_keep
echo       removing the temporary mirror - restoring crates-io
>>"%LOG%" echo [auto] removing temporary mirror redirect

rem Cargo stores a SEPARATE cache per registry URL, so everything the mirror
rem just downloaded sits under index.rsproxy-* / index.<mirror-hash>-*, not
rem under index.crates.io-*. Move those .crate archives across before the
rem redirect disappears, otherwise the offline build afterwards cannot see
rem them and we would be back to "no matching package found".
for /d %%d in ("%USERPROFILE%\.cargo\registry\cache\index.*") do (
    if /i not "%%~nxd"=="index.crates.io-1949cf8c6b5b557f" (
        echo       importing crates from %%~nxd
        if not exist "%USERPROFILE%\.cargo\registry\cache\index.crates.io-1949cf8c6b5b557f" mkdir "%USERPROFILE%\.cargo\registry\cache\index.crates.io-1949cf8c6b5b557f" >nul 2>&1
        copy /y "%%d\*.crate" "%USERPROFILE%\.cargo\registry\cache\index.crates.io-1949cf8c6b5b557f\" >nul 2>&1
    )
)

rem rebuild config.toml with ONLY the proxy section (no source redirect)
copy /y nul "%CFG%" >nul 2>&1
if not defined SYS_PROXY goto :cfg_keep
>>"%CFG%" echo [http]
>>"%CFG%" echo proxy = "http://%SYS_PROXY%"
>>"%CFG%" echo timeout = 120
:cfg_keep
echo.
echo  ============================================================
echo   OK - cargo can download crates now
echo  ============================================================
if defined SYS_PROXY echo   proxy:  http://%SYS_PROXY%
echo   config: %CFG%
if defined USE_MIRROR echo   mirror was used once and removed again
echo.
>>"%LOG%" echo [auto] cargo build OK
goto :done_ok

:fetch_failed
echo.
echo [X] cargo build still failed. Last lines of the log:
echo.
powershell -NoProfile -Command "Get-Content -Path '%LOG%' -Tail 20" 2>nul
echo.
echo     If the proxy is a local VPN client, make sure it is RUNNING
echo     and that its port really is %SYS_PROXY%.
echo     Then run this window again.
>>"%LOG%" echo ERROR cargo build failed
goto :done_fail

:done_ok
echo.
rem 
rem `setlocal` above means a plain `exit /b` only ends the SETLOCAL scope and
rem restores the caller's errorlevel - the exit code is lost. `endlocal &`
rem runs the ENDLOCAL first and then exits from the outer (caller) scope, so
rem run-pc.bat actually sees the failure. Without this the old script printed
rem its failure text and still told the caller "everything is fine".
if defined AUTO endlocal & exit /b 0
pause
endlocal & exit /b 0

:done_fail
echo.
if defined AUTO endlocal & exit /b 1
echo  Press any key to close . . .
pause >nul
endlocal & exit /b 1
