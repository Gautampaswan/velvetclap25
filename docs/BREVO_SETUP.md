# Brevo email setup (Render free tier)

Render **free** web services block Gmail SMTP (connection timeout). Velvetclap25 sends order mail over **Brevo’s HTTPS API** when `BREVO_API_KEY` is set.

## 1. Create Brevo account

1. Sign up at [brevo.com](https://www.brevo.com) (free tier is fine to start).
2. Complete basic account verification if prompted.

## 2. Verify a sender

1. Brevo dashboard → **Senders, Domains & Dedicated IPs** → **Senders**.
2. **Add a sender** — use the Gmail or address customers should see (e.g. `gautipaswan252@gmail.com` or `orders@velvetclap.com` when domain is verified).
3. Open the verification email from Brevo and confirm.

Until the sender is **Verified**, API sends will fail.

## 3. Create an API key

1. **SMTP & API** → **API keys** → **Generate a new API key**.
2. Name it e.g. `velvetclap25-render`.
3. Copy the key (starts with `xkeysib-`). Store it only in Render — never commit to git.

## 4. Render environment variables

In **Render → velvetclap25 → Environment**, add:

| Variable | Example | Required |
|----------|---------|----------|
| `BREVO_API_KEY` | `xkeysib-...` | Yes |
| `BREVO_SENDER_EMAIL` | Same as verified sender in Brevo | Yes |
| `SHOP_ORDERS_EMAIL` | Inbox for **new order** alerts | Recommended (defaults to sender) |
| `EMAIL_FROM_NAME` | `Velvetclap25 Orders` | Optional |

You may **keep** `GMAIL_USER` / `GMAIL_APP_PASSWORD` — if `BREVO_API_KEY` is set, the app uses **Brevo first** and ignores SMTP on Render.

**Save** → **Manual Deploy** (deploy must include Brevo code from `main`).

## 5. Local `.env` (optional)

```env
BREVO_API_KEY=xkeysib-your-key
BREVO_SENDER_EMAIL=your-verified@gmail.com
SHOP_ORDERS_EMAIL=your-verified@gmail.com
EMAIL_FROM_NAME=Velvetclap25 Orders
```

Restart: `npm start`

## 6. Verify

1. **Admin** → banner should say **Email live (Brevo HTTPS)**.
2. Place a test order with **customer email** filled in.
3. Or open an old order → **Resend email to customer**.
4. Check **Inbox** and **Spam**.

## 7. Troubleshooting

| Symptom | Fix |
|---------|-----|
| `BREVO_SENDER_EMAIL ... required` | Set verified sender email on Render |
| Brevo API 400 / sender | Sender not verified in Brevo |
| Still `Connection timeout` | Old deploy without Brevo code, or `BREVO_API_KEY` missing — redeploy latest `main` |
| Customer mail only in Spam | Normal for new senders; mark Not spam; later add domain + SPF in Brevo |

## Limits

Brevo free tier has a daily send limit (see Brevo pricing). Enough for early store volume; upgrade Brevo if you scale.