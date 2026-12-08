# Nova Space — Project Documentation

**DEPI Graduation Project**

**System:** Full-stack commerce storefront and inventory administration

## 1. Executive summary
Nova Space is a web application for product discovery, shopping-cart management, order placement, and administrative catalog and fulfillment work. A React and TypeScript storefront communicates with an Express REST API. MongoDB stores users, products, and orders. The API enforces role checks and order rules, while MongoDB transactions keep checkout and cancellation stock changes consistent.

The project is designed as a demonstrable graduation-project system. It includes a customer interface, an admin workspace, local optimized product images, bilingual/theme preferences, environment-based configuration, automated tests, and a GitHub Actions workflow.

## 2. Goals and scope
### Goals
- Provide a clear customer journey from catalog browsing to order receipt.
- Provide protected tools for catalog and order administration.
- Keep product prices and available stock authoritative on the server.
- Make order and stock changes traceable and constrained by valid rules.
- Keep setup reproducible through documented environment variables and package lockfiles.

### Included capabilities
| Area | Implemented scope |
|---|---|
| Customer storefront | Home, catalog, product details, cart, checkout, order receipt, login, registration |
| Product discovery | Search/filter UI and product image variants served from local assets |
| Preferences | English/Arabic and light/dark selection persisted in local storage |
| Authentication | Registration/login, password hashing, JWT tokens, customer/admin roles |
| Administration | Dashboard metrics, product management, order listing and fulfillment status updates |
| Order handling | Server-calculated prices, stock checks, order snapshots, status workflow, cancellation |
| Verification | Formatting, lint, tests, builds, and GitHub Actions for Node 22 and 24 |

### Outside the current implementation
The repository does not implement a payment-provider integration or a production deployment pipeline. Orders represent order capture and fulfillment workflow. Deployment, payment processing, observability, and operational policies must be chosen separately for a real service.

## 3. System architecture
The frontend is a single-page React application using React Router. Route components are composed with shared layout, components, contexts, service modules, types, and utilities. The backend is an Express API that separates route registration, controllers, middleware, services, models, and database configuration.

`Customer/Admin browser → React + TypeScript → Express REST API → Mongoose → MongoDB`

Product images are served from `App/public/products`; `App/src/data/product-images.json` maps recognized source URLs to local optimized card/detail variants. The UI uses a local placeholder for unrecognized or unsafe image paths.

### Main routes
| Route | Purpose |
|---|---|
| `/` | Home |
| `/products` | Catalog and product search |
| `/products/:productId` | Product details |
| `/cart`, `/checkout` | Cart and order submission |
| `/orders/:orderId` | Protected order receipt |
| `/login`, `/register` | Account access |
| `/admin` | Admin dashboard |
| `/admin/products` | Product administration |
| `/admin/orders` | Order administration |

## 4. Technology stack
| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript, Vite, React Router, Bootstrap |
| Backend | Node.js, Express 5, TypeScript |
| Data layer | MongoDB and Mongoose |
| Authentication | Password hashing service, JWT, role middleware, login rate limiter |
| Assets and UI | Local WebP product images, SVG logo/placeholder, CSS design tokens |
| Engineering workflow | npm, Prettier, ESLint, Node test runner, GitHub Actions |

The root, App, and Server each have their own package manifest and lockfile. Their respective `node_modules` folders and generated build output are local artifacts and are ignored by Git.

## 5. Data model
### User
Stores name, normalized unique email, password hash, role, and timestamps. The hash is excluded by default from normal Mongoose queries. Roles are `customer` and `admin`.

### Product
Stores stable id, unique SKU, name, description, category, image URL, price, optional discount price, non-negative stock, active state, and timestamps. Product archive is a soft state change (`isActive=false`); restore sets it back to true.

### Order
Stores optional user id, shipping address, subtotal, total, status, timestamps, and one or more item snapshots. Each line captures product id, name snapshot, unit price, quantity, and line total. The snapshot preserves the purchase-time facts even if catalog data changes.

## 6. API surface
| Method and path | Access | Responsibility |
|---|---|---|
| `GET /api/health` | Public | API health response |
| `GET /api/products` | Public | List active products |
| `GET /api/products/:productId` | Public | Get an active product |
| `POST /api/auth/register` | Public, rate-limited | Register a customer and return token/user |
| `POST /api/auth/login` | Public, rate-limited | Verify credentials and return token/user |
| `POST /api/orders` | Optional identity | Validate and create an order |
| `GET /api/orders/:orderId` | Authenticated | Return an order when actor is authorized |
| `PATCH /api/orders/:orderId/cancel` | Authenticated | Cancel an eligible order and restore stock |
| `GET /api/admin/dashboard` | Admin | Dashboard metrics |
| `GET/POST /api/admin/products` | Admin | List/create product records |
| `PATCH /api/admin/products/:productId` | Admin | Update a product |
| `DELETE /api/admin/products/:productId` | Admin | Archive a product (soft state change) |
| `PATCH /api/admin/products/:productId/restore` | Admin | Restore archived product |
| `GET /api/admin/orders` | Admin | List orders |
| `PATCH /api/admin/orders/:orderId/status` | Admin | Apply a valid fulfillment transition |

## 7. Main workflows
### Checkout
1. The client submits product identifiers, quantities, expected prices, and shipping details.
2. The API validates required fields, positive integer quantities, and address/phone shape.
3. Inside a MongoDB transaction, it finds each active product with enough stock and deducts the requested quantity.
4. The API uses the current effective server price. If the client’s expected price differs, checkout is rejected.
5. The API creates an order with item snapshots and server-calculated totals in the same transaction.
6. If any step fails, the transaction does not partially deduct stock or leave a partial order.

### Order status
Allowed transitions are: `pending → processing → shipped → delivered`; cancellation is permitted from pending or processing. Delivered and cancelled are terminal states. Admin fulfillment changes are role-protected. Cancellation runs status update and stock restoration within a transaction.

## 8. Security and validation
- Passwords are stored as hashes, never as plaintext.
- JWT authentication establishes user identity; admin middleware checks the admin role.
- Login/register endpoints share a rate limiter (30 requests per 15-minute window).
- Admin API routes require authentication and admin role.
- Order access is restricted to the owner or an administrator; guest orders are accessible only by admins.
- Order quantity, address, expected price, stock, product fields, and status transitions are checked server-side.
- Real credentials belong in local environment files. Only `.env.example` templates belong in Git.

This is a project implementation, not a formal security certification. A production deployment would need a threat review, secret rotation and storage policy, HTTPS, monitoring, backup/restore procedures, and deployment-specific CORS and rate-limit settings.

## 9. Configuration and local setup
### Requirements
- Node.js 22.18+ (CI also checks Node 24) and npm 10+.
- MongoDB Atlas or a MongoDB replica set. Checkout and cancellation require transaction support.

### Setup
```powershell
Copy-Item Server/.env.example Server/.env
# Edit Server/.env with MONGODB_URI, JWT_SECRET, and admin seed credentials
npm.cmd ci
npm.cmd --prefix App ci
npm.cmd --prefix Server ci
npm.cmd run dev
```
Open the storefront at `http://localhost:5173`; the API defaults to `http://localhost:5000`. Optional frontend API URL override: `App/.env.local` with `VITE_API_BASE_URL`. In PowerShell, `npm.cmd` avoids script-execution-policy errors from `npm.ps1`.

### Seed scripts
`Server/src/scripts/seedProducts.ts` upserts products by SKU from the repository’s reference catalog and marks them active. `seedAdmin.ts` upserts the configured admin and sets its password from environment variables. Review the database URI before running either script; seed scripts change persistent data.

## 10. Repository organization
```text
App/                         React storefront, assets, and frontend tests
Server/                      Express API, models, controllers, scripts, tests
scripts/                     Root dev launcher, asset preparation, launcher tests
project-requirements/        Brief, design references, diagrams, presentation
discussion-prep/              Separate oral-exam study guide
.github/workflows/            Continuous integration
```
The project brief, database/design references, and implementation deliverables are kept together under `project-requirements`. Personal study material is in a separate top-level directory.

## 11. Verification record
The current repository checks have passed locally: Prettier format check, frontend ESLint, 18 automated tests (2 launcher, 6 frontend, 10 backend/service), and production builds for frontend and server. GitHub Actions is configured for Node 22 and 24. This is a point-in-time verification record; run the commands again after changes.

```powershell
npm.cmd run format:check
npm.cmd run lint
npm.cmd test
npm.cmd run build
```

## 12. Demonstration outline
1. Browse the home page and open the catalog.
2. Search or filter, open a product, and add an available quantity to cart.
3. Review the cart and submit a checkout with valid shipping details.
4. Sign in as admin and show the new order and its permitted status update.
5. Show product stock and explain that cancellation restores units transactionally.

## 13. Known limits and future work
- No integrated payment provider or payment state is implemented.
- Production hosting and deployment automation are outside the repository’s current scope.
- The application depends on a correctly seeded/configured MongoDB database; no fallback demo catalog runs when the database is unavailable.
- A future release could add payment integration, pagination/caching for larger catalogs, operational logging/monitoring, backup procedures, and end-to-end browser tests.

## 14. Presenter section map
The accompanying presentation is divided into six consecutive sections and is deliberately frontend-first, matching the React track weighting of roughly 75% frontend and 25% backend.

| Section | Slides | Scope |
|---|---|---|
| 1 — Team leader | 1–6 | Project and problem statement, frontend/API communication, architecture, and a short backend overview including the transactional checkout |
| 2 — Storefront | 7–8 | Home, catalog, search and filters, product details |
| 3 — Cart, checkout, orders | 9–10 | Cart persistence, sign-in, checkout re-verification, guest ordering, receipt |
| 4 — Admin workspace | 11–12 | Dashboard, product management, order management |
| 5 — Design and experience | 13–14 | Colour tokens, themes, bilingual/RTL, responsive layout, image performance, accessibility |
| 6 — Quality, run, demo | 15–18 | Tests, CI, configuration and run steps, demo path, close |

Each slide carries Arabic speaker notes. Expected discussion questions and answers live in the separate study guide under `discussion-prep/`, one file per speaker.

## 15. Implementation references
- Frontend route map: App/src/App.tsx
- Product image resolution: App/src/utils/productImage.ts and App/src/data/product-images.json
- Frontend route and service modules: App/src/pages/ and App/src/services/
- API startup and route mounting: Server/src/server.ts
- Product, user, and order schemas: Server/src/models/
- Checkout and order operations: Server/src/controllers/orderController.ts and Server/src/services/orderWorkflow.ts
- Authorization and order transition rules: Server/src/middleware/authMiddleware.ts and Server/src/services/orderAccess.ts
- Automated checks: App/tests/, Server/src/**/*.test.ts, scripts/devServices.test.mjs
- CI pipeline: .github/workflows/ci.yml
