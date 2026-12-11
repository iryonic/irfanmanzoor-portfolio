#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_DIR="$SCRIPT_DIR"
REPO_NAME="$(basename "$REPO_DIR")"
DOMAIN_ROOT="${DOMAIN_ROOT:-$(dirname "$REPO_DIR")}"
BACKEND_DIR="$REPO_DIR/backend"
SHARED_DIR="${SHARED_DIR:-$DOMAIN_ROOT/shared}"
PUBLIC_HTML="${PUBLIC_HTML:-$DOMAIN_ROOT/public_html}"
BRANCH="${DEPLOY_BRANCH:-main}"

echo "==> Deploying '$BRANCH' for $DOMAIN_ROOT"

# 1. Pick a PHP >= 8.3 CLI binary cleanly
PHP_BIN="${PHP_BIN:-}"
if [ -z "$PHP_BIN" ]; then
  for candidate in "$(command -v php || true)" /opt/alt/php84/usr/bin/php /opt/alt/php83/usr/bin/php /opt/alt/php85/usr/bin/php /usr/bin/php; do
    if [ -n "$candidate" ] && [ -x "$candidate" ]; then
      if "$candidate" -r 'exit(version_compare(PHP_VERSION, "8.3.0", ">=") ? 0 : 1);' 2>/dev/null; then
        PHP_BIN="$candidate"
        break
      fi
    fi
  done
fi

if [ -z "$PHP_BIN" ]; then
  echo "ERROR: PHP >= 8.3 CLI binary not found." >&2
  exit 1
fi

COMPOSER_BIN="${COMPOSER_BIN:-$(command -v composer || true)}"
if [ -z "$COMPOSER_BIN" ]; then
  echo "ERROR: composer binary not found." >&2
  exit 1
fi

# 2. Keep .env and uploaded files permanently in shared/ outside git-controlled files
mkdir -p "$SHARED_DIR" "$SHARED_DIR/uploads"

if [ ! -f "$SHARED_DIR/.env" ]; then
  if [ -f "$BACKEND_DIR/.env" ] && [ ! -L "$BACKEND_DIR/.env" ]; then
    echo "==> Moving existing backend/.env to persistent shared/.env"
    cp "$BACKEND_DIR/.env" "$SHARED_DIR/.env"
  else
    echo "==> Initializing shared/.env from .env.hostinger.example"
    cp "$BACKEND_DIR/.env.hostinger.example" "$SHARED_DIR/.env"
  fi
fi

chmod 600 "$SHARED_DIR/.env" || true

# Normalize accidental Windows CRLF if present in shared/.env
if grep -q $'\r' "$SHARED_DIR/.env" 2>/dev/null; then
  tr -d '\r' < "$SHARED_DIR/.env" > "$SHARED_DIR/.env.tmp" && mv "$SHARED_DIR/.env.tmp" "$SHARED_DIR/.env"
  chmod 600 "$SHARED_DIR/.env" || true
fi

# Preserve any existing uploads before resetting git working tree
if [ -d "$BACKEND_DIR/storage/app/public/uploads" ] && [ ! -L "$BACKEND_DIR/storage/app/public/uploads" ]; then
  echo "==> Syncing existing uploads into persistent shared/uploads"
  cp -an "$BACKEND_DIR/storage/app/public/uploads/." "$SHARED_DIR/uploads/" 2>/dev/null || \
    cp -a "$BACKEND_DIR/storage/app/public/uploads/." "$SHARED_DIR/uploads/" 2>/dev/null || true
fi

# 3. Sync clean code from GitHub (never touches shared/.env or shared/uploads)
echo "==> Updating code from origin/$BRANCH"
git -C "$REPO_DIR" fetch origin "$BRANCH"
git -C "$REPO_DIR" reset --hard "origin/$BRANCH"
rm -f "$BACKEND_DIR/.env.save"*

# 4. Symlink persistent .env and uploads into backend/
ln -sfn "$SHARED_DIR/.env" "$BACKEND_DIR/.env"
mkdir -p "$BACKEND_DIR/storage/app/public"
rm -rf "$BACKEND_DIR/storage/app/public/uploads"
ln -sfn "$SHARED_DIR/uploads" "$BACKEND_DIR/storage/app/public/uploads"

# 5. Install PHP dependencies cleanly without relying on proc_open
echo "==> Installing Composer packages with PHP $("$PHP_BIN" -r 'echo PHP_VERSION;')"
"$PHP_BIN" "$COMPOSER_BIN" install \
  --no-dev \
  --optimize-autoloader \
  --no-scripts \
  --no-interaction \
  --working-dir="$BACKEND_DIR"

"$PHP_BIN" "$BACKEND_DIR/artisan" package:discover --ansi

# 6. Generate APP_KEY only when empty/placeholder; run migrations idempotently
if grep -Eq '^APP_KEY=([[:space:]]*|base64:REPLACE_WITH_YOUR_GENERATED_KEY)[[:space:]]*$' "$SHARED_DIR/.env"; then
  echo "==> Generating initial APP_KEY"
  "$PHP_BIN" "$BACKEND_DIR/artisan" key:generate --force
fi

echo "==> Running database migrations"
"$PHP_BIN" "$BACKEND_DIR/artisan" migrate --force

PROFILE_COUNT="$("$PHP_BIN" -r '
  require "'"$BACKEND_DIR"'/vendor/autoload.php";
  $app = require "'"$BACKEND_DIR"'/bootstrap/app.php";
  $app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
  echo \App\Models\PortfolioProfile::count();
')"

if [ "$PROFILE_COUNT" = "0" ]; then
  echo "==> Empty database detected; running initial PortfolioSeeder"
  "$PHP_BIN" "$BACKEND_DIR/artisan" db:seed --class=PortfolioSeeder --force
fi

# 7. Ensure writable directories (using +X preserves clean git file modes) and warm caches
chmod -R u+rwX,go+rX "$BACKEND_DIR/storage" "$BACKEND_DIR/bootstrap/cache" "$SHARED_DIR/uploads"
"$PHP_BIN" "$BACKEND_DIR/artisan" optimize:clear
"$PHP_BIN" "$BACKEND_DIR/artisan" optimize

# 8. Sync public_html while preserving .well-known SSL folder and removing static Node leftovers
echo "==> Updating $PUBLIC_HTML"
mkdir -p "$PUBLIC_HTML"
rm -rf "$PUBLIC_HTML/assets" "$PUBLIC_HTML/index.html" "$PUBLIC_HTML/favicon.svg" "$PUBLIC_HTML/icons.svg" "$PUBLIC_HTML/app" "$PUBLIC_HTML/storage"
cp -f "$BACKEND_DIR/public/.htaccess" "$PUBLIC_HTML/.htaccess"
cp -f "$BACKEND_DIR/public/favicon.ico" "$PUBLIC_HTML/favicon.ico"
cp -f "$BACKEND_DIR/public/robots.txt" "$PUBLIC_HTML/robots.txt"
cp -a "$BACKEND_DIR/public/app" "$PUBLIC_HTML/app"
ln -sfn "../$REPO_NAME/backend/storage/app/public" "$PUBLIC_HTML/storage"

cat > "$PUBLIC_HTML/index.php" <<EOF
<?php

use Illuminate\Foundation\Application;
use Illuminate\Http\Request;

define('LARAVEL_START', microtime(true));

if (file_exists(\$maintenance = __DIR__.'/../$REPO_NAME/backend/storage/framework/maintenance.php')) {
    require \$maintenance;
}

require __DIR__.'/../$REPO_NAME/backend/vendor/autoload.php';

/** @var Application \$app */
\$app = require_once __DIR__.'/../$REPO_NAME/backend/bootstrap/app.php';

\$app->handleRequest(Request::capture());
EOF

echo "==> Deploy complete!"
