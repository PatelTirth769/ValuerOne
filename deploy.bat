@echo off
REM ValueRone Deployment Script for Windows
REM This script automates the deployment process to Netlify and Railway/Render

setlocal enabledelayedexpansion

echo ================================
echo ValueRone Deployment Script
echo ================================
echo.

REM Check if .env files exist
:check_env
echo Checking environment files...

if not exist ".env" (
    echo Error: .env file not found in root
    echo Copy .env.example to .env and fill in your configuration
    pause
    exit /b 1
)

if not exist "server\.env" (
    echo Error: server\.env file not found
    echo Copy .env.example to server\.env and fill in your configuration
    pause
    exit /b 1
)

if not exist "client\.env.production" (
    echo Error: client\.env.production file not found
    echo Create client\.env.production with your API URL
    pause
    exit /b 1
)

echo All .env files found
echo.

:menu
echo What would you like to do?
echo.
echo 1) Build frontend only
echo 2) Deploy to Netlify (requires frontend build)
echo 3) Deploy to Railway
echo 4) Full deployment
echo 5) Exit
echo.

set /p choice="Enter your choice (1-5): "

if "%choice%"=="1" goto build_frontend
if "%choice%"=="2" goto deploy_netlify
if "%choice%"=="3" goto deploy_railway
if "%choice%"=="4" goto full_deploy
if "%choice%"=="5" goto end
goto menu

:build_frontend
echo Building Angular frontend...
cd client
call npm install
call npm run build
cd ..
if exist "client\dist" (
    echo Frontend build successful
) else (
    echo Frontend build failed
    pause
    exit /b 1
)
pause
goto menu

:deploy_netlify
echo Deploying to Netlify...
where netlify >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo Installing Netlify CLI...
    call npm install -g netlify-cli
)
cd client
call netlify deploy --prod --dir=dist
cd ..
pause
goto menu

:deploy_railway
echo Deploying to Railway...
where railway >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo Installing Railway CLI...
    call npm install -g @railway/cli
)
call railway up
pause
goto menu

:full_deploy
echo Starting full deployment...
call :build_frontend
call :deploy_netlify
call :deploy_railway
echo Full deployment complete!
pause
goto menu

:end
echo Exiting...
exit /b 0
