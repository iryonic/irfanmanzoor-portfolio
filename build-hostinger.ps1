$ErrorActionPreference = 'Stop'

Write-Host '1/3 Building React frontend into backend/public/app...' -ForegroundColor Cyan
Set-Location 'c:\xampp\htdocs\Myportfolio\frontend'
npm run build

Write-Host '2/3 Optimizing Laravel caches for inspection (clearing local dev caches)...' -ForegroundColor Cyan
Set-Location 'c:\xampp\htdocs\Myportfolio\backend'
php artisan optimize:clear

Write-Host '3/3 Done! Compiled SPA lives in backend/public/app/' -ForegroundColor Green
Write-Host 'Next: follow DEPLOY_HOSTINGER.md to upload backend/ and configure MySQL + .env on Hostinger.' -ForegroundColor Yellow
