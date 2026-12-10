$ErrorActionPreference = 'Stop'

Write-Host '1/3 Building React frontend into backend/public/app...' -ForegroundColor Cyan
Set-Location (Join-Path $PSScriptRoot 'frontend')
npm run build:laravel

Write-Host '2/3 Optimizing Laravel caches for inspection (clearing local dev caches)...' -ForegroundColor Cyan
Set-Location (Join-Path $PSScriptRoot 'backend')
php artisan optimize:clear

Write-Host '3/3 Done! Compiled SPA lives in backend/public/app/' -ForegroundColor Green
Write-Host 'Next: follow DEPLOY_HOSTINGER.md to upload backend/ and configure MySQL + .env on Hostinger.' -ForegroundColor Yellow
