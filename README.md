# SmartShop — Price Tracker, Verified Coupons & Deals Platform

SmartShop is a full-stack online shopping assistant built with **React + Vite + Tailwind CSS** on the frontend, **Laravel 12 + Sanctum + MySQL/SQLite + Redis** on the backend, and a **Manifest V3 Chrome Extension**.

## Project Structure

```text
/smartshop
  /frontend          # React 19, Vite, Tailwind CSS v4, Framer Motion, Recharts, Lucide, Axios
  /backend           # Laravel 12 REST API, Sanctum, Queue/Scheduler, Retailer Adapters
  /chrome-extension  # Manifest V3 extension (popup, background service worker, floating widget)
  .env.example
  README.md
```

## Key Features Implemented

- **12 Public Pages**: Homepage (`/`), Features (`/features`), Deals (`/deals`), Coupons (`/coupons`), Recent Price Drops (`/price-drops`), URL Price Tracker (`/price-tracker`), Product Details (`/product/:slug`), Category (`/category/:slug`), Stores (`/stores`), Searchable FAQ (`/faq`), About (`/about`), and Contact (`/contact`), plus Legal/Disclosure pages.
- **Modular Price Tracking Engine**: SSRF-protected URL validation (`UrlSafetyValidator`), pluggable retailer adapters (`AmazonDemoAdapter`, `FlipkartDemoAdapter`, `MyntraDemoAdapter`, `AjioDemoAdapter`, `TataCliqDemoAdapter`), timestamped `product_prices` history, and real lowest/average/highest calculations.
- **Demo vs Live Adapter Transparency**: Unconfigured retailer integrations run through clearly labelled `demo_adapter` sources and can be switched to `live_api` with partner endpoints/credentials inside Admin → Stores & Integrations.
- **Cross-Store Price Comparison**: Matches identical items across stores via `match_key`, `upc_ean`, or `brand + model_number`.
- **Verified Coupon Engine**: Store-filtered coupons with verification workflow (`is_verified`), min-order/expiry metadata, and working/broken feedback counters.
- **User Dashboard**: Auth (Register, Login, Forgot/Reset Password, Email Verification, Google OAuth endpoint), Wishlist with side-by-side comparison, Price Alerts with idempotent `price_alert_logs`, Notifications center, and Chrome Extension token generator.
- **Separate Admin Panel (`/admin`)**: Overview KPIs, Product & Price monitoring, Deal approval/publishing, Coupon verification, Store/Adapter configuration, User blocking/roles, Alert retry logs, Reviews moderation, Settings (SEO/SMTP/Affiliate/FCM), and Audit Logs.
- **Manifest V3 Chrome Extension**: Floating price widget on supported product pages, checkout coupon helper with explicit consent toggle, popup tabs for Tracker / Coupons / Drops / Account sync.

## Local Installation & Running

### 1. Backend (Laravel 12)
```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate:fresh --seed
php artisan serve --port=8000
```
*Note: Out of the box, `backend/.env` uses SQLite for zero-config local execution. For MySQL + Redis in production, update `DB_CONNECTION=mysql`, `CACHE_STORE=redis`, and `QUEUE_CONNECTION=redis` in `backend/.env`.*

### 2. Queue Worker & Scheduler (for Price Checks & Alert Emails)
```bash
cd backend
php artisan queue:work
php artisan schedule:work
```
Manual price check command:
```bash
php artisan smartshop:check-prices --limit=25
```

### 3. Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`. Vite proxies `/api` requests automatically to `http://127.0.0.1:8000`.

### 4. Chrome Extension (Manifest V3)
1. Open `chrome://extensions` in Google Chrome.
2. Enable **Developer mode**.
3. Click **Load unpacked** and select `smartshop/chrome-extension`.
4. Sign in on the SmartShop web app → **Profile** → **Generate Extension Sync Token** and paste it into the extension popup's **Account** tab.

## Demo Accounts (Seeded Demo Data)

- **Shopper Account**: `shopper@smartshop.demo` / `Shopper@12345`
- **Admin Account**: `admin@smartshop.demo` / `Admin@12345`

## Running Tests

### Backend API & Engine Feature Tests
```bash
cd backend
php artisan test
```

### Frontend Production Build Verification
```bash
cd frontend
npm run build
```

## Production Deployment Checklist

1. Configure `backend/.env` with `APP_ENV=production`, `APP_DEBUG=false`, MySQL credentials, Redis host, SMTP credentials, `FRONTEND_URL`, and optional `GOOGLE_CLIENT_ID` / `FCM_SERVER_KEY`.
2. Run `php artisan config:cache && php artisan route:cache && php artisan migrate --force`.
3. Run Supervisor for `php artisan queue:work --tries=3` and a system cron entry `* * * * * cd /path/to/backend && php artisan schedule:run >> /dev/null 2>&1`.
4. Build static frontend assets with `npm run build` in `/frontend` and serve `frontend/dist` behind Nginx/Apache with SPA fallback to `index.html`.
