@echo off
REM Test Account & Seed Data Setup Script for Windows
REM This script sets environment variables and runs the Node.js setup script

setlocal enabledelayedexpansion

echo.
echo =================================
echo. TTP SaaS Platform - Setup Wizard
echo =================================
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo Error: Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

REM Check if .env.local exists
if not exist ".env.local" (
    echo Error: .env.local file not found
    echo Please create .env.local with your Supabase credentials
    echo.
    echo Example:
    echo   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
    echo   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
    echo.
    pause
    exit /b 1
)

REM Read variables from .env.local (simple parsing)
for /f "tokens=*" %%i in ('findstr /B "NEXT_PUBLIC_SUPABASE_URL" .env.local') do set "%%i"
for /f "tokens=*" %%i in ('findstr /B "NEXT_PUBLIC_SUPABASE_ANON_KEY" .env.local') do set "%%i"

if not defined NEXT_PUBLIC_SUPABASE_URL (
    echo Error: NEXT_PUBLIC_SUPABASE_URL not found in .env.local
    pause
    exit /b 1
)

if not defined NEXT_PUBLIC_SUPABASE_ANON_KEY (
    echo Error: NEXT_PUBLIC_SUPABASE_ANON_KEY not found in .env.local
    pause
    exit /b 1
)

echo Setup Configuration:
echo   URL: %NEXT_PUBLIC_SUPABASE_URL%
echo   Key: %NEXT_PUBLIC_SUPABASE_ANON_KEY:~0,20%...
echo.
echo Running setup script...
echo.

node setup-test-data.js

pause
