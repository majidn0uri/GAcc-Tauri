@echo off
rem ============================================================================
rem  GAcc 2 — اجرای نسخهٔ وب (React + Vite + PWA)
rem  پیش‌نیاز: Node.js 20 یا بالاتر
rem ============================================================================
setlocal
cd /d "%~dp0"

echo [1/3] بررسی Node.js …
where node >nul 2>nul || (echo Node.js نصب نیست — از nodejs.org نسخهٔ LTS را نصب کنید. & exit /b 1)

echo [2/3] نصب وابستگی‌ها (در صورت نیاز) …
if not exist node_modules call npm install --no-audit --no-fund

echo [3/3] اجرای سرور توسعه …
call npm run dev
