# Sangrila Nepal Express Pvt. Ltd. — Website

Courier & logistics website for Sangrila Nepal Express (Itahari, Nepal), built for
**Himalayan Host cPanel** shared hosting.

- **Frontend:** Vite + React + Tailwind CSS (static files in `public_html`)
- **Backend:** PHP 8 API in `api/` (PDO, prepared statements, session login)
- **Database:** MySQL / MariaDB created in cPanel (schema in `database/schema.sql`)

Features: parcel tracking, quote requests, contact form, and a staff dashboard at
`/admin` to create shipments, add tracking updates, and read quotes and messages.

---

## 1. Build the site (on your computer)

Requires Node.js 20+ and pnpm (or npm).

```bash
pnpm install
pnpm build
```

This creates a `dist/` folder containing the website **and** the `api/` folder.
Everything inside `dist/` is what you upload.

## 2. Create the database in cPanel

1. Log in to cPanel (Himalayan Host client area → **Login to cPanel**).
2. Open **MySQL® Databases**.
3. Under **Create New Database**, enter `sangrila` → **Create Database**.
   cPanel names it `cpaneluser_sangrila`.
4. Under **MySQL Users → Add New User**, create `sneapi` with a strong password
   (use the Password Generator and save it). Full name: `cpaneluser_sneapi`.
5. Under **Add User To Database**, choose that user and database → **Add** →
   tick **ALL PRIVILEGES** → **Make Changes**.

## 3. Import the tables

1. Open **phpMyAdmin** from cPanel.
2. Click your database (`cpaneluser_sangrila`) in the left sidebar.
3. **Import** tab → choose `database/schema.sql` → **Import** (or **Go**).
4. You should see the tables `admins`, `shipments`, `shipment_events`,
   `quote_requests`, `contact_messages` and `rate_limits`.

## 4. Upload the files

1. Open **File Manager** → `public_html`.
2. Upload a zip of the **contents** of `dist/` (not the `dist` folder itself), then
   **Extract** it. Show hidden files (Settings → *Show Hidden Files*) and confirm that
   `public_html/.htaccess` and `public_html/api/.htaccess` exist.
3. In `public_html/api/`, copy `config.sample.php` to `config.php` and edit it:
   - `name`, `user`, `password`: the database name, user and password from step 2
   - `app_secret`: a long random string
   - `setup_token`: a temporary secret used once in step 5
   - keep `host` as `localhost` and `secure_cookies` as `true`

## 5. Turn on HTTPS and create the admin login

1. In cPanel, run **SSL/TLS Status → AutoSSL** so the site loads over `https://`.
2. In **MultiPHP Manager**, set the domain to **PHP 8.1 or newer**.
3. Visit `https://yourdomain.com/api/install.php`, enter the setup token and create
   your admin account.
4. **Delete `api/install.php`** in File Manager and set `setup_token` to `''` in
   `config.php`.
5. Sign in at `https://yourdomain.com/admin`.

## 6. Day-to-day use

- **New shipment:** Admin → Shipments → *New shipment*. A tracking number such as
  `SNE261715491` is generated. Give it to the customer.
- **Update status:** open a shipment → add an update (location, status, note).
  Customers see it at `/track`.
- **Quotes & messages:** Admin → Inbox.

## Updating the site later

Run `pnpm build` again and re-upload `dist/`, but **keep your existing
`api/config.php`** on the server. It is never part of the build.

## Local development

```bash
cp api/config.sample.php api/config.php   # point it at a local MySQL/MariaDB
# set 'secure_cookies' => false for http://localhost
php -S 127.0.0.1:8080 -t .                # PHP API
pnpm dev                                  # Vite on :5173, proxies /api to :8080
```

## Troubleshooting

| Problem | Fix |
| --- | --- |
| Refreshing `/track` or `/admin` shows 404 | `public_html/.htaccess` is missing. Re-upload it (it is a hidden file). |
| "Database connection failed" | Check the database name, user and password in `api/config.php`, including the `cpaneluser_` prefix, and that the user was added to the database. |
| Can't stay logged in | Use `https://`, or set `secure_cookies` to `false` only for testing. |
| 500 error on `/api/...` | Set PHP 8.1+ in MultiPHP Manager and make sure the `pdo_mysql` extension is enabled under **Select PHP Version**. |
