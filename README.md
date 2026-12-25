# Ormen Lange — Client-Ready React + Headless PHP Template

A modern, Lighthouse-focused starter template built with **React 19**, **Vite 7**, **Tailwind CSS v4**, and a zero-dependency **Headless PHP 8.2 API** (`api/`). Designed to be cloned per client, customized quickly via the built-in Admin Dashboard, and shipped with minimal overhead.

## What's Included

- **Modern responsive public pages:** Home, About, Contact, HTML Sitemap (`/sitemap`), and 404 — sleek on mobile and desktop with smooth CSS page transitions (`prefers-reduced-motion` aware).
- **Light / Dark mode toggle** in the footer with anti-flash persistence (`localStorage` + system preference fallback).
- **Full SEO & Open Graph setup:** Dynamic per-route meta tags (`SEO.jsx`), static fallback tags & JSON-LD schema in `index.html`, `public/robots.txt`, static `public/sitemap.xml`, and dynamic `GET /api/sitemap.xml`.
- **Headless PHP 8.2 API (`api/`):**
  - Zero-config **SQLite** database by default (`api/data/app.sqlite`), with a drop-in **MySQL** option in `api/config.php`.
  - **Automatic image optimization** (GD + EXIF + `fileinfo`): validates MIME type & max file size (default `5 MB`), fixes orientation, resizes to `1600px` full / `480px` thumbnail, and saves as WebP.
  - **Configurable SMTP reply mailer** with automatic local fallback (`api/data/mail.log`) when SMTP isn't configured yet.
  - Session auth (`password_hash`/`password_verify`), HttpOnly cookies, CSRF tokens, login & contact rate limiting, and honeypot spam protection.
- **Lazy-loaded Admin Dashboard (`/admin`):** Accessed from the footer **Admin Login** link (excluded from the public landing bundle for top Lighthouse scores).
  - **Inbox:** Search, filter, view, reply to, update status, and delete contact form submissions.
  - **Content & Images:** Edit brand copy, SEO/OG defaults, page headlines, and upload/manage multiple optimized WebP images (with compression stats and hero image toggle).
  - **Color Scheme:** Live palette customizer for both light and dark modes.
  - **Account:** Change admin username and password.

## Quick Start (Local Development)

1. **Install frontend dependencies:**
   ```bash
   npm install
   ```
2. **Configure the PHP API:**
   Copy `api/config.example.php` to `api/config.php` (already done if present locally).
   - Default database is **SQLite** (auto-created at `api/data/app.sqlite` on first request).
   - Under AMPPS, the API is reachable at `http://localhost/ormen-lange/api`.
   - Vite automatically proxies `/api` to `http://localhost/ormen-lange` (override with `VITE_API_PROXY_TARGET` in `.env`).
3. **Run the dev server:**
   ```bash
   npm run dev
   ```
4. **Admin Login (default seeded demo credentials):**
   - URL: `/admin` (or click **Admin Login** in the footer)
   - Username: `admin`
   - Password: `changeme123`
   *(The dashboard shows a reminder banner until you change the password in the **Account** tab.)*

> Even if the PHP API is offline, the frontend falls back seamlessly to `src/data/defaultContent.json` so the demo site always renders cleanly.

## Client Customization Checklist

1. **Clone & update remote** for the new client project.
2. **Copy `api/config.example.php` → `api/config.php`** and update:
   - `app.name` and `app.site_url`
   - `db.driver` (`sqlite` or `mysql` + credentials)
   - `cors.allowed_origins` (include the client's production domain)
   - `auth.cookie_secure` (`true` on HTTPS production)
   - `mail.smtp` (host, port, encryption, username, password)
3. **Log into `/admin`** and:
   - Change the default username and password (**Account** tab).
   - Set the client's brand colors (**Color Scheme** tab).
   - Update brand info, SEO/OG tags, copy, and upload optimized images (**Content & Images** tab).
4. **Update static SEO fallbacks** in `index.html`, `public/robots.txt`, and `public/sitemap.xml` with the client's real domain and social preview image.
5. **Verify before deploying:**
   ```bash
   npm run lint
   npx vitest run
   npm run build
   ```

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite dev server with `/api` proxy |
| `npm run build` | Build production bundle to `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint across the repo |
| `npx vitest run` | Run automated Vitest tests once |
