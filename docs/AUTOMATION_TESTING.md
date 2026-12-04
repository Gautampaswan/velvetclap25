# Playwright automation (Velvetclap)

Automation lives on branch **`velvetclap_Automation_Testscript`** in:

**`playwright-automation-framework/`**

## Quick start

1. Start the shop: `npm start` (repo root).
2. `cd playwright-automation-framework && npm install && npm run install:browsers`
3. Copy `.env.example` → `.env` with `BASE_URL=http://localhost:3000`
4. `npm run test:smoke`

## What is covered today

| Area | Tests |
|------|--------|
| UI | Homepage catalog, bag drawer, pincode, footer tel link, search |
| API | `/api/health`, `/api/bootstrap`, products search, delivery, coupon VC25 |
| Admin | 401 without token; optional orders list with `ADMIN_PASSWORD` |

## Environments

| `TEST_ENV` | Default base URL |
|------------|------------------|
| `dev` | `http://localhost:3000` |
| `staging` / `prod` | `https://velvetclap.com` (override with `BASE_URL`) |

## GitHub

Push branch:

```bash
git push -u origin velvetclap_Automation_Testscript
```

Use GitHub account **Gautampaswan** (`gh auth switch -u Gautampaswan`).

## Next tests to add

- COD checkout flow (test Razorpay in test mode separately)
- Track order (`/api/track`)
- Admin product add (with env password)
- Visual regression (optional)

See `playwright-automation-framework/README.md` for folder layout.