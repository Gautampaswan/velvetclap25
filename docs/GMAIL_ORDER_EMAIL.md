# Order email with Gmail (your existing setup)

Velvetclap25 already sends:

- **Shop** — new order alert to `SHOP_ORDERS_EMAIL` (or `GMAIL_USER`)
- **Customer** — confirmation after order (COD or paid) + shipped email from admin

You do **not** need Brevo if you use **Render Basic ($7)** with **Gmail App Password**.

## 1. Google App Password (not your Gmail login password)

1. [Google Account](https://myaccount.google.com) → **Security**.
2. Turn on **2-Step Verification** (required for app passwords).
3. **App passwords** → app: **Mail**, device: **Other** → name `velvetclap25`.
4. Copy the **16-character** password (e.g. `abcd efgh ijkl mnop`).

## 2. Render → Environment

**After any env change: Save → Manual Deploy** (restart required; editing vars alone does not reload mail).

Set these (same keys you used before):

| Key | Value |
|-----|--------|
| `GMAIL_USER` | Your Gmail address (sends mail as this user) |
| `GMAIL_APP_PASSWORD` | 16-char app password (spaces optional; app strips them) |
| `SHOP_ORDERS_EMAIL` | Inbox for **your** new-order alerts (often same Gmail) |
| `EMAIL_FROM_NAME` | `Velvetclap Orders` (what customers see as sender name) |
| **`EMAIL_PROVIDER`** | **`gmail`** ← forces Gmail even if `BREVO_API_KEY` is still on Render |

**Remove or delete** on Render (if present and you are not using Brevo):

- `BREVO_API_KEY`
- `BREVO_SENDER_EMAIL`

Optional: `ORDER_EMAIL_SHOP=false` turns off shop-only alerts; customers still get mail if email is filled at checkout.

## 3. Deploy

**Save** environment → **Manual Deploy** (must restart to load new env).

Render **Logs** should show:

```text
Order email: enabled (Gmail SMTP) → shop alerts + customer confirm/shipped
```

## 4. Test

1. Open **admin** → banner: **Email live (SMTP)** or similar.
2. Place a test order with **your** email in checkout.
3. **COD** — mail goes out right after order.
4. **Razorpay** — mail goes out **after payment succeeds** (not before pay).
5. Check **Spam** once; mark **Not spam**.

**Admin → Orders** → **Resend email to customer** if an old order missed mail.

## Troubleshooting

| Problem | Fix |
|---------|-----|
| Admin: **Email OFF** | Missing `GMAIL_APP_PASSWORD` or typo; redeploy |
| **Invalid login** / auth error | New App Password; not normal Gmail password |
| **Connection timeout** | Still on Render **free** — upgrade to Basic or use Brevo |
| Mail uses Brevo but you want Gmail | Set `EMAIL_PROVIDER=gmail` and remove `BREVO_API_KEY` |
| Customer no mail | Email required at checkout; online pay = mail after payment |

## Local `.env` (optional)

```env
GMAIL_USER=you@gmail.com
GMAIL_APP_PASSWORD=your16charapppass
SHOP_ORDERS_EMAIL=you@gmail.com
EMAIL_FROM_NAME=Velvetclap Orders
EMAIL_PROVIDER=gmail
```

Run `npm start` and place a test order locally.