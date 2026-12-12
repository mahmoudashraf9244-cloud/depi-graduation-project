<div align="center">
  <img src="App/public/nova-space-logo.svg" alt="Nova Space" width="112" />
  <h1>Nova Space</h1>
  <p>A full-stack shopping and inventory management application built for the DEPI graduation project.</p>
  <p>
    <a href="https://github.com/mahmoudashraf9244-cloud/depi-graduation-project/actions/workflows/ci.yml"><img src="https://github.com/mahmoudashraf9244-cloud/depi-graduation-project/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI status" /></a>
    <img src="https://img.shields.io/badge/Node.js-22%20%7C%2024-339933?logo=nodedotjs&logoColor=white" alt="Node.js 22 and 24" />
    <img src="https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white" alt="React 19" />
    <img src="https://img.shields.io/badge/TypeScript-6%20%7C%207-3178c6?logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/MongoDB-Atlas%20%2F%20Replica%20Set-47a248?logo=mongodb&logoColor=white" alt="MongoDB" />
  </p>
</div>

## Screenshots

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/home-dark.png" alt="Home page in dark theme" /><br/><sub><b>Home</b> — hero built from real catalog products</sub></td>
    <td width="50%"><img src="docs/screenshots/products-dark.png" alt="Product catalog with search and filters" /><br/><sub><b>Catalog</b> — search, category and stock filters</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/product-details-dark.png" alt="Product details page" /><br/><sub><b>Product details</b> — specifications, pricing and stock-aware quantity</sub></td>
    <td width="50%"><img src="docs/screenshots/home-light.png" alt="Home page in light theme" /><br/><sub><b>Light theme</b> — the same page, switched from the navbar</sub></td>
  </tr>
</table>

## Project at a glance

<p align="center">
  <img src="project-requirements/Nova-Space-Technical-Infographic.png" alt="Nova Space technical infographic: end-to-end order and stock workflow, problem and solution, architecture and tech stack, verified project metrics, development status and next milestones" width="100%" />
</p>

<p align="center"><sub>One-page technical overview — also available as <a href="project-requirements/Nova-Space-Technical-Infographic.pdf">a printable PDF</a>.</sub></p>

## What it does

Nova Space brings a customer storefront and an admin inventory workspace together. Customers can discover products, manage a cart, place orders, and view a receipt. Admins can manage products and order fulfillment. The API validates requests and protects stock updates so concurrent checkouts cannot oversell inventory.

### Main workflows

- **Customer:** browse and search the catalog, filter products, view product details, add available items to a cart, check out, and open an order receipt.
- **Admin:** review dashboard information, create or edit products, manage stock, and move orders through valid fulfillment states.
- **Application:** English and Arabic interface preferences, light and dark themes, locally optimized product images, authentication, and role-based admin routes.

### Architecture

```mermaid
flowchart LR
    Customer[Customer browser]
    Admin[Admin browser]
    Storefront[React storefront<br/>App]
    API[Express REST API<br/>Server]
    Auth[Authentication and authorization]
    Catalog[Product and inventory services]
    Orders[Order and stock workflow]
    Database[(MongoDB)]
    Images[Optimized local product images]

    Customer --> Storefront
    Admin --> Storefront
    Storefront -->|JSON over HTTP| API
    Storefront --> Images
    API --> Auth
    API --> Catalog
    API --> Orders
    Auth --> Database
    Catalog --> Database
    Orders -->|Transactions| Database
```

The frontend is organized by routes, shared components, contexts, services, and types. The API separates routes, controllers, services, models, and middleware. Checkout and cancellation require MongoDB transactions, so the database must be MongoDB Atlas or a replica set.

## Technology

| Area              | Tools                                                                         |
| ----------------- | ----------------------------------------------------------------------------- |
| Storefront        | React 19, TypeScript, Vite, React Router, Bootstrap                           |
| API               | Node.js, Express 5, TypeScript, Mongoose                                      |
| Data and security | MongoDB, JWT authentication, login rate limiting, transactional stock updates |
| Project tooling   | npm workspaces by package, Prettier, ESLint, GitHub Actions                   |

## Project layout

```text
App/                         React storefront, UI assets, and frontend tests
Server/                      Express API, MongoDB models, scripts, and backend tests
scripts/                     Root development launcher and product asset preparation
project-requirements/        Project brief, planning diagrams, and UI/UX references
.github/workflows/           Automated checks for pushes and pull requests
```

The root, `App/`, and `Server/` each have a `package.json` and lockfile because they manage separate dependencies. Install each set with the commands below. The resulting `node_modules/` folders and generated `dist/` folders are local build artifacts and are ignored by Git.

## Graduation deliverables

The [submission documents](project-requirements/README.md) include project planning, stakeholder analysis, database design, UI/UX design, and the full presentation in PDF and PowerPoint formats. Demo recordings are shared separately through Drive.

## Run locally

### Requirements

- Node.js 22.18 or newer; Node.js 24 is also supported
- npm 10 or newer
- MongoDB Atlas or a MongoDB replica set

### Configure and start

From the repository root in Windows PowerShell:

```powershell
Copy-Item Server/.env.example Server/.env
```

Set `MONGODB_URI`, `JWT_SECRET`, and the admin credentials in `Server/.env`. The example file is a template; it does not contain real credentials. The frontend uses `http://localhost:5000/api` by default. Copy `App/.env.example` to `App/.env.local` only when you need to override that API address.

Install the root tools and each application's dependencies, then start both services:

```powershell
npm.cmd ci
npm.cmd --prefix App ci
npm.cmd --prefix Server ci
npm.cmd run dev
```

The root launcher checks the storefront and API health endpoints and starts only services that are not already responding. The storefront runs at `http://localhost:5173`; the API runs at `http://localhost:5000`.

On Windows, `start-dev.cmd` is a shortcut for the same root command. Use `npm.cmd` in PowerShell if script execution policy prevents `npm.ps1` from running.

### Seed a local database

For an empty local database, the optional seed scripts can populate the reference product catalog and admin account:

```powershell
cd Server
npx.cmd tsx src/scripts/seedProducts.ts
npx.cmd tsx src/scripts/seedAdmin.ts
```

Review the target database before running these scripts. Product seeding upserts catalog data; admin seeding sets the configured admin credentials.

## Verification

Run the same checks locally that GitHub Actions runs:

```powershell
npm.cmd run format:check
npm.cmd run lint
npm.cmd test
npm.cmd run build
```

The workflow runs these checks for Node.js 22 and 24 on pushes to `main` and pull requests targeting `main`.

## Configuration files

- `.env.example` files document the environment variables each application needs. Copy and fill them locally; never commit real `.env` or `.env.local` files.
- `.gitignore` excludes local credentials, dependencies, build output, and editor files.
- `.editorconfig` and `.gitattributes` keep text encoding and line endings consistent across editors and operating systems.
- `.prettierrc.json` and `.prettierignore` define the repository's formatting rules and exclusions.
