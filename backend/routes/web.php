<?php

use App\Http\Controllers\Api\PortfolioController;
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
        $html = File::get($spaIndex);

        try {
            $payload = PortfolioController::payload();
            if (!empty($payload['profile'])) {
                $encoded = json_encode(
                    $payload,
                    JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT
                );
                if (is_string($encoded)) {
                    $bootstrap = '<script>window.__INITIAL_PORTFOLIO__=' . $encoded . ';</script>';
                    if (str_contains($html, '</head>')) {
                        $html = str_replace('</head>', $bootstrap . "\n  </head>", $html);
                    } else {
                        $html = $bootstrap . $html;
                    }
                }

                $metaTitle = $payload['profile']->meta_title ?? null;
                if (is_string($metaTitle) && trim($metaTitle) !== '') {
                    $html = preg_replace_callback(
                        '/<title>.*?<\/title>/is',
                        fn () => '<title>' . e($metaTitle) . '</title>',
                        $html,
                        1
                    ) ?? $html;
                }
            }
        } catch (\Throwable) {
            // Keep static SPA HTML fallback if DB is not initialized yet
        }

        return response($html, 200)
            ->header('Content-Type', 'text/html; charset=UTF-8')
            ->header('Cache-Control', 'no-store, no-cache, must-revalidate');
    }

    return response(
        'Frontend build not found at public/app/index.html. Run "npm run build" in project root or "npm run build:laravel" inside frontend/ or start Vite dev server.',
        200
    );
})->where('any', '^(?!api|storage|up).*$');
