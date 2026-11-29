# Order email on Render (Basic $7+)

Velvetclap25 **already sends email** when orders complete. You only need to turn on a provider in **Render → Environment** and redeploy.

## What customers get

| When | Customer email |
|------|----------------|
| Order confirmed (COD or after Razorpay payment) | Confirmation with order ID and total |
| You mark order **Shipped** in admin | Tracking / courier details |

## What the shop gets

| When | Shop inbox (`SHOP_ORDERS_EMAIL`) |
|------|----------------------------------|
| Every new order | Full customer + items alert |
| Order marked shipped | Copy of ship notification |

Checkout now **requires customer email** so confirmations can be sent (set `REQUIRE_CUSTOMER_EMAIL=false` to make it optional again).

---

## Option A — Brevo (recommended)

Works on **any** Render plan (uses HTTPS, never blocked). Free tier is enough for early volume.

Follow **[BREVO_SETUP.md](./BREVO_SETUP.md)**.

Render variables:

```text
BREVO_API_KEY=xkeysib-...
BREVO_SENDER_EMAIL=your-verified@gmail.com
SHOP_ORDERS_EMAIL=gautipaswan252@gmail.com
EMAIL_FROM_NAME=Velvetclap25 Orders
```

---

## Option B — Gmail SMTP (Render Basic / paid)

On **Render Basic ($7)**, outbound SMTP (port 587) usually works.

1. Google Account → **Security** → turn on **2-Step Verification**.
2. **App passwords** → create one for **Mail** → copy the 16-character password.
3. Render **Environment**:

```text
GMAIL_USER=your-shop@gmail.com
GMAIL_APP_PASSWORD=xxxx xxxx xxxx xxxx
SHOP_ORDERS_EMAIL=your-shop@gmail.com
EMAIL_FROM_NAME=Velvetclap25 Orders
```

Do **not** use your normal Gmail password — only an **App password**.

If you set **both** `BREVO_API_KEY` and Gmail, the app uses **Brevo first**.

---

## Verify

1. **Manual Deploy** on Render after saving env vars.
2. Open **Render → Logs** — you should see: `Order email: enabled (Brevo HTTPS)` or `(SMTP)`.
3. Open **admin** — top banner should say **Email live**.
4. Place a **test order** with a real email address.
5. Check **Inbox** and **Spam**; mark not spam once.

**Admin → Orders** shows per-order email status (sent / failed / demo). Use **Resend email to customer** if needed.

---

## Troubleshooting

| Symptom | Fix |
|---------|-----|
| Admin says **Email OFF** | Missing env vars or forgot redeploy |
| **Email demo** in logs | No Brevo/Gmail vars on the running service |
| SMTP **timeout** on free tier | Use Brevo; or upgrade to Basic and use Gmail |
| Customer got nothing | Wrong email at checkout; check Spam; use admin Resend |
| Online pay, no mail yet | Email sends **after payment succeeds**, not at cart submit |