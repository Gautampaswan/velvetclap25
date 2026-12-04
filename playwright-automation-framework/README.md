# Velvetclap — Playwright automation (JavaScript)

UI and API smoke tests for the Velvetclap storefront and Express API.

## Prerequisites

- Node.js ≥ 18
- Velvetclap app running locally (`npm start` in repo root) **or** set `BASE_URL` to production

## Setup

```bash
cd playwright-automation-framework
npm install
npm run install:browsers
cp .env.example .env
```

Edit `.env`:

| Variable | Example |
|----------|---------|
| `BASE_URL` | `http://localhost:3000` or `https://velvetclap.com` |
| `TEST_ENV` | `dev` / `staging` / `prod` |
| `ADMIN_PASSWORD` | Optional — enables admin API test |

## Run tests

From `playwright-automation-framework/`:

```bash
npm test              # all tests
npm run test:smoke    # @smoke only
npm run test:api      # API folder
npm run test:ui       # UI folder
npm run report        # open HTML report
```

Against production (read-only smoke):

```bash
set BASE_URL=https://velvetclap.com
set TEST_ENV=staging
npm run test:smoke
```

## Structure

| Path | Purpose |
|------|---------|
| `tests/ui/` | Storefront smoke (catalog, bag, pincode, footer) |
| `tests/api/` | Health, bootstrap, products, coupons, admin auth |
| `pages/` | Page objects (`HomePage`) |
| `components/` | Cart drawer, etc. |
| `api/` | HTTP helpers |
| `fixtures/` | Extended Playwright `test` |
| `test-data/dev/` | JSON test inputs |

## CI idea

```yaml
# Example job snippet
- run: npm ci && npx playwright install --with-deps chromium
  working-directory: playwright-automation-framework
- run: npm run test:smoke
  env:
    BASE_URL: https://velvetclap.com
```

## Extend

1. Add page objects under `pages/`.
2. Add flows (checkout COD) under `flows/` when ready.
3. Prefer API setup in `api/` over UI for test data.
4. Tag tests `@smoke` / `@regression`.

Reference: repo `docs/AUTOMATION_TESTING.md`.