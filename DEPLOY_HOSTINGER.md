# Deploying to Hostinger Shared / Cloud Hosting

This portfolio is built as a **unified Laravel + React deployment**:
- `frontend/` compiles via Vite (`npm run build`) directly into `backend/public/app/`.
- `backend/` (Laravel + MySQL + Sanctum) serves:
  - The React portfolio (`/`), Admin dashboard (`/admin`), and assets (`/app/*`)
  - Public & Sanctum-protected API routes (`/api/*`)
  - Uploaded media fallback (`/storage/*`) even when symbolic links are disabled on shared hosting.

---

## 1. Build Locally Before Upload

Run from PowerShell in the project root:

```powershell
.\build-hostinger.ps1
```

This compiles `frontend/` into `backend/public/app/`.

---

## 2. Hostinger Setup Checklist

1. **PHP Version**: In Hostinger hPanel → **Advanced → PHP Configuration**, select **PHP 8.3** or **PHP 8.4** (or **8.5** if available).
2. **MySQL Database**: In Hostinger hPanel → **Databases → Management**, create a MySQL database, user, and password.
3. **Upload Files** (Recommended clean layout so `.env` stays outside `public_html`):
   - Upload everything inside `backend/` **except `public/`** into a folder beside `public_html` (for example: `domains/yourdomain.com/laravel/`).
   - Upload everything inside `backend/public/` (including `.htaccess` and `app/`) directly into `domains/yourdomain.com/public_html/`.
   - Edit `public_html/index.php` so these paths point to your `laravel/` folder:
     ```php
     if (file_exists($maintenance = __DIR__.'/../laravel/storage/framework/maintenance.php')) {
         require $maintenance;
     }

     require __DIR__.'/../laravel/vendor/autoload.php';

     $app = require_once __DIR__.'/../laravel/bootstrap/app.php';
     ```
   - *(Alternative)*: If your Hostinger plan lets you set custom **Document Root**, upload `backend/` and point the domain's Document Root to `backend/public/`.

---

## 3. Configure Production `.env`

In `laravel/.env` (use `backend/.env.hostinger.example` as your template):

```env
APP_ENV=production
APP_DEBUG=false
APP_URL=https://yourdomain.com

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=your_hostinger_db
DB_USERNAME=your_hostinger_user
DB_PASSWORD=your_hostinger_password

SESSION_DRIVER=file
CACHE_STORE=file
FILESYSTEM_DISK=public
```

Make sure `laravel/storage/` and `laravel/bootstrap/cache/` are writable (`755`).

---

## 4. Migrate & Seed Database

If SSH is enabled on Hostinger:

```bash
cd ~/domains/yourdomain.com/laravel
php artisan key:generate --force
php artisan migrate --seed --force
php artisan storage:link
php artisan optimize
```

*(If SSH is not available on your plan: export your local `myportfolio` database from phpMyAdmin in XAMPP and import the `.sql` file via Hostinger phpMyAdmin, then copy your generated `APP_KEY` from local `backend/.env`.)*

---

## 5. First Admin Login

- Open `https://yourdomain.com/admin`
- Default seeded admin email: `hire.iry@gmail.com`
- Default seeded password: `IrfanAdmin@2026`
- Immediately open **Security → Change admin password** inside `/admin` and set a private password.
