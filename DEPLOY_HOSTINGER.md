# Deploying to Hostinger Shared / Cloud Hosting

This portfolio is a **unified Laravel + React deployment**:
- `frontend/` compiles via Vite into `backend/public/app/` (with `--base=/app/`) for Laravel, and into `dist/` for standalone static previews.
- `backend/` (Laravel + MySQL + Sanctum) serves:
  - Server-bootstrapped SPA entrypoints (`/`, `/admin`) with zero reload flash (`window.__INITIAL_PORTFOLIO__`)
  - Public & Sanctum-protected API routes (`/api/*`)
  - Uploaded media under `storage/app/public/uploads/` via symlink or `/storage/{path}` fallback in `backend/routes/web.php`.

---

## Production Directory Layout (Persistent `.env` & Uploads)

On Hostinger, keep your secrets and uploads in a persistent `shared/` folder **outside** the Git working tree (`repo/`), so `git pull` / `git reset` / code updates **never** reset `.env` or wipe user uploads:

```text
domains/yourdomain.com/
├── shared/
│   ├── .env                 # Persistent DB credentials + APP_KEY + APP_URL (never overwritten)
│   └── uploads/             # Persistent admin image uploads (never overwritten)
├── repo/                    # Git clone of this repository
│   └── backend/
│       ├── .env -> ../../shared/.env
│       └── storage/app/public/uploads -> ../../../../shared/uploads
└── public_html/             # Apache/LiteSpeed web root synced cleanly by deploy-hostinger.sh
```

> **Important:** In Hostinger hPanel, **disconnect any Node.js / Static Git Web App auto-deploy** (`hbuilds`) for this domain. Otherwise Hostinger's static Node builder syncs `dist/` into `public_html/` on every push and overwrites `public_html/index.php`.

---

## Deploying Updates via SSH (Zero-Reset Script)

Every update only needs one command in SSH (`u...@ip -p 65002`):

```bash
bash ~/domains/yourdomain.com/repo/deploy-hostinger.sh
```

`deploy-hostinger.sh`:
1. Preserves `shared/.env` and `shared/uploads` (never overwrites `.env` if it already exists).
2. Fetches and resets `repo/` cleanly to `origin/main` (`--ff-only` / clean working tree).
3. Runs `composer install --no-dev --optimize-autoloader --no-scripts` + `php artisan package:discover` (works even when `proc_open` and `exec` are disabled).
4. Runs `php artisan migrate --force` without overwriting CMS data (`PortfolioSeeder` runs **only** if `portfolio_profiles` is empty).
5. Rebuilds Laravel caches (`optimize:clear` + `optimize`) and syncs `public_html/` (`index.php`, `.htaccess`, `app/`, `storage` symlink) while keeping `.well-known/` SSL files intact.

---

## Automatic Push-to-Deploy (GitHub Actions CI/CD)

[deploy.yml](.github/workflows/deploy.yml) runs `npm run build`, `npm run lint`, and `php artisan test` on every push to `main`, and automatically runs `deploy-hostinger.sh` over SSH when these repository **Actions Secrets** are configured:
- `HOSTINGER_SSH_HOST`: Server IP (for example `145.79.30.250`)
- `HOSTINGER_SSH_PORT`: `65002`
- `HOSTINGER_SSH_USER`: Hostinger SSH username
- `HOSTINGER_SSH_KEY`: Private SSH key matching an entry in `~/.ssh/authorized_keys` on Hostinger
- *(Optional)* `HOSTINGER_DEPLOY_PATH`: Full path to `deploy-hostinger.sh` (defaults to `~/domains/varied-mediumblue-stork-54.hostingersite.com/repo/deploy-hostinger.sh`)

---

## First Admin Login

- Open `https://yourdomain.com/admin`
- Initial seeded credentials on an empty database: `hire.iry@gmail.com` / `IrfanAdmin@2026`
- Immediately set a private password under **Security → Change admin password** inside `/admin`.
