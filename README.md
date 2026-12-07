# Nova Space

Nova Space is a full-stack e-commerce inventory project built for the DEPI graduation project. It includes a React storefront, a Node.js/Express API, MongoDB persistence, authentication, admin product/order management, and atomic stock handling during checkout.

## Project structure

```text
App/       React + TypeScript + Vite storefront
Server/    Node.js + Express + TypeScript API
```

## Requirements

- Node.js 22.18 or newer (Node.js 24 recommended)
- npm 10 or newer
- MongoDB Atlas or a MongoDB replica set. Checkout and cancellation use transactions; a standalone MongoDB instance does not support them.

## Configuration

### Server

```powershell
cd Server
Copy-Item .env.example .env
```

Fill in the values in `Server/.env`:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
FRONTEND_ORIGIN=http://localhost:5173
```

Never commit `.env` or `.env.local` files.

### Frontend

```powershell
cd App
Copy-Item .env.example .env.local
```

Set the API URL when needed:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

## Run locally

Open two terminals.

Terminal 1 — API:

```powershell
cd Server
npm install
npm run dev
```

Terminal 2 — React app:

```powershell
cd App
npm install
npm run dev
```

The app runs at `http://localhost:5173` and the API at `http://localhost:5000`.

## Production build

```powershell
cd App
npm run build
```

The generated `App/dist` folder is a build artifact and is intentionally ignored by Git.

## Apache deployment

Apache is optional. It is not the application server; the API remains a Node.js/Express process.

### Serve the React build

Build the app, point Apache's `DocumentRoot` to `App/dist`, and enable rewrite support so React Router routes return `index.html`:

```apache
<VirtualHost *:80>
    ServerName nova-space.local
    DocumentRoot "C:/path/to/Depi_Project/App/dist"

    <Directory "C:/path/to/Depi_Project/App/dist">
        AllowOverride All
        Require all granted
    </Directory>
</VirtualHost>
```

Create an `.htaccess` file inside `App/dist`:

```apache
RewriteEngine On
RewriteBase /
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule . /index.html [L]
```

### Reverse proxy to the API

Enable `proxy`, `proxy_http`, and `headers`, then add:

```apache
ProxyPreserveHost On
ProxyPass        /api http://127.0.0.1:5000/api
ProxyPassReverse /api http://127.0.0.1:5000/api
```

Keep the Node server running with a process manager in production. Do not expose MongoDB credentials in Apache configuration or frontend files.

## Verification

```powershell
cd App
npm run lint
npm test
npx tsc -p tsconfig.app.json --noEmit
npm run build
```

```powershell
cd Server
npm run build
```

## Security notes

- Real environment files are local-only.
- `node_modules`, `dist`, logs, and editor files are ignored.
- Stock deduction is handled by the API so concurrent checkout requests cannot oversell inventory.
- Order cancellation restores stock in a transaction. Cancelled and delivered orders cannot be reopened.
- Checkout refreshes prices and stock before confirmation and rejects price changes that occur during submission.

## Architecture

`App/src/pages` owns route screens, `components` contains shared UI, `contexts` owns authentication/cart/preferences state, `services` owns HTTP requests, `types` contains shared frontend contracts, and `utils` contains display and product-content helpers. Screen-specific styles sit beside their screens; shared tokens live in `styles/tokens.css`.

`Server/src/routes` wires middleware to controllers, `controllers` handles HTTP input/output, `services` owns authentication and order rules/workflows, and `models` defines MongoDB documents. Customers receive an order receipt after checkout. Order management is available to admins under `/admin/orders`.

## Seed local data

Configure the database and admin values in `Server/.env`, then run from `Server`:

```powershell
npx tsx src/scripts/seedProducts.ts
npx tsx src/scripts/seedAdmin.ts
```

The catalog seed upserts products by SKU. Do not seed a production database without reviewing the reference catalog first.
