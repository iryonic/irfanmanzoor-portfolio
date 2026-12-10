<?php

use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Route;

// Hostinger Shared Hosting fallback: serve public storage files safely even if symlink is absent
Route::get('/storage/{path}', function (string $path) {
    $storageRoot = realpath(storage_path('app/public'));
    $targetPath = $storageRoot ? realpath($storageRoot . DIRECTORY_SEPARATOR . $path) : false;

    if (!$storageRoot || !$targetPath || !str_starts_with($targetPath, $storageRoot) || !is_file($targetPath)) {
        abort(404);
    }

    return response()->file($targetPath);
})->where('path', '.*');

// Serve compiled React SPA bundle for all non-API web routes
Route::get('/{any?}', function () {
    $spaIndex = public_path('app/index.html');

    if (File::exists($spaIndex)) {
        return response(File::get($spaIndex), 200)->header('Content-Type', 'text/html; charset=UTF-8');
    }

    return response(
        'Frontend build not found at public/app/index.html. Run "npm run build" in project root or "npm run build:laravel" inside frontend/ or start Vite dev server.',
        200
    );
})->where('any', '^(?!api|storage|up).*$');
