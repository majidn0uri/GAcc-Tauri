@echo off
rem ============================================================================
rem  GAcc 2 — اجرای نسخهٔ ویندوز (Tauri 2 + Rust)
rem  پیش‌نیازها:
rem    - Node.js 20+
rem    - Rust (rustup.rs) + Microsoft C++ Build Tools
rem    - WebView2 Runtime (ویندوز ۱۰/۱۱ معمولاً از قبل دارد)
rem ============================================================================
setlocal
cd /d "%~dp0"

echo [1/4] بررسی Node.js …
where node >nul 2>nul || (echo Node.js نصب نیست. & exit /b 1)

echo [2/4] بررسی Rust …
where cargo >nul 2>nul || (echo Rust نصب نیست — از rustup.rs نصب کنید. & exit /b 1)

echo [3/4] نصب وابستگی‌ها (در صورت نیاز) …
if not exist node_modules call npm install --no-audit --no-fund

echo [4/4] اجرای اپ ویندوز در حالت توسعه …
call npm run tauri:dev
