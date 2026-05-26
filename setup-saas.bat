@echo off
setlocal
title CRM SaaS Setup

set "SCRIPT_DIR=%~dp0"
set "PS1=%SCRIPT_DIR%setup-saas.ps1"

echo.
echo ===============================================
echo   CRM SaaS - Auto Setup
echo   Target: %SCRIPT_DIR%
echo ===============================================
echo.

if not exist "%PS1%" (
    echo [ERROR] No se encontro setup-saas.ps1 junto a este .bat
    echo Asegurate de que setup-saas.bat y setup-saas.ps1 esten en la misma carpeta.
    pause
    exit /b 1
)

where node >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js no esta instalado o no esta en el PATH.
    echo Instala Node 20+ desde https://nodejs.org y vuelve a ejecutar.
    pause
    exit /b 1
)

where npm >nul 2>&1
if errorlevel 1 (
    echo [ERROR] npm no esta en el PATH.
    pause
    exit /b 1
)

powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%PS1%"
set "EXITCODE=%ERRORLEVEL%"

echo.
if "%EXITCODE%"=="0" (
    echo === DONE ===
    echo Proyecto generado en: %SCRIPT_DIR%
    echo.
    echo Siguientes pasos:
    echo   1. Edita backend\.env con tu DATABASE_URL de PostgreSQL
    echo   2. cd backend ^&^& npx prisma migrate dev --name init
    echo   3. cd backend ^&^& npm run start:dev    (puerto 3001)
    echo   4. cd frontend ^&^& npm run dev         (puerto 3000)
) else (
    echo === FAILED (exit %EXITCODE%) ===
)
echo.
pause
exit /b %EXITCODE%
