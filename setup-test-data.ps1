# Test Account & Seed Data Setup Script for Windows PowerShell
# This script loads environment variables and runs the Node.js setup script

Write-Host ""
Write-Host "===================================" -ForegroundColor Cyan
Write-Host " TTP SaaS Platform - Setup Wizard" -ForegroundColor Cyan
Write-Host "===================================" -ForegroundColor Cyan
Write-Host ""

# Check if Node.js is installed
node --version >$null 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "Error: Node.js is not installed or not in PATH" -ForegroundColor Red
    Write-Host "Please install Node.js from https://nodejs.org/" -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit 1
}

# Check if .env.local exists
if (-not (Test-Path ".env.local")) {
    Write-Host "Error: .env.local file not found" -ForegroundColor Red
    Write-Host ""
    Write-Host "Please create .env.local with your Supabase credentials:" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Example:" -ForegroundColor Yellow
    Write-Host "  NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co" -ForegroundColor Gray
    Write-Host "  NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key" -ForegroundColor Gray
    Write-Host ""
    Read-Host "Press Enter to exit"
    exit 1
}

# Load environment variables from .env.local
Write-Host "Loading configuration from .env.local..." -ForegroundColor Yellow
Get-Content .env.local | ForEach-Object {
    if ($_ -match "^([^=]+)=(.*)$") {
        [Environment]::SetEnvironmentVariable($matches[1], $matches[2])
    }
}

# Verify required variables
if (-not $env:NEXT_PUBLIC_SUPABASE_URL) {
    Write-Host "Error: NEXT_PUBLIC_SUPABASE_URL not found in .env.local" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}

if (-not $env:NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    Write-Host "Error: NEXT_PUBLIC_SUPABASE_ANON_KEY not found in .env.local" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host ""
Write-Host "Setup Configuration:" -ForegroundColor Cyan
Write-Host ("  URL: " + $env:NEXT_PUBLIC_SUPABASE_URL) -ForegroundColor Gray
Write-Host ("  Key: " + $env:NEXT_PUBLIC_SUPABASE_ANON_KEY.Substring(0, 20) + "...") -ForegroundColor Gray
Write-Host ""
Write-Host "Running setup script..." -ForegroundColor Yellow
Write-Host ""

# Run the setup script
node setup-test-data.js

# Wait for user input before closing
Read-Host "Press Enter to exit"
