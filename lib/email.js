const nodemailer = require('nodemailer');

function getSmtpConfig() {
  const user = String(process.env.GMAIL_USER || process.env.SMTP_USER || '').trim();
  const pass = String(process.env.GMAIL_APP_PASSWORD || process.env.SMTP_PASS || '')
    .trim()
    .replace(/\s+/g, '');
  return { user, pass };
}

function brevoApiKey() {
  return String(process.env.BREVO_API_KEY || '').trim();
}

function smtpConfigured() {
  const { user, pass } = getSmtpConfig();
  return Boolean(user && pass);
}

/** `gmail` / `smtp` → Gmail; `brevo` → Brevo. Unset → Brevo if API key exists, else SMTP. */
function getEmailProvider() {
  const pref = String(process.env.EMAIL_PROVIDER || '').trim().toLowerCase();
  if (pref === 'gmail' || pref === 'smtp') {
    return smtpConfigured() ? 'smtp' : null;
  }
  if (pref === 'brevo') {
    return brevoApiKey() ? 'brevo' : null;
  }
  if (brevoApiKey()) return 'brevo';
  if (smtpConfigured()) return 'smtp';
  return null;
}

function useBrevoHttp() {
  return getEmailProvider() === 'brevo';
}

function isEmailConfigured() {
  return Boolean(getEmailProvider());
}

let lastSmtpVerify = { at: null, ok: null, error: null };

function getTransporter() {
  const { user, pass } = getSmtpConfig();
  if (!user || !pass) return null;
  const port = Number(process.env.SMTP_PORT || 587);
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port,
    secure: process.env.SMTP_SECURE === 'true' || port === 465,
    auth: { user, pass },
    connectionTimeout: 25_000,
    greetingTimeout: 20_000,
    socketTimeout: 30_000,
  });
}

function getLastSmtpVerify() {
  return { ...lastSmtpVerify };
}

async function verifySmtpConnection() {
  const provider = getEmailProvider();
  if (provider !== 'smtp') {
    lastSmtpVerify = {
      at: new Date().toISOString(),
      ok: null,
      error: provider ? `provider_is_${provider}` : 'smtp_not_configured',
    };
    return lastSmtpVerify;
  }
  const transporter = getTransporter();
  if (!transporter) {
    lastSmtpVerify = {
      at: new Date().toISOString(),
      ok: false,
      error: 'GMAIL_USER or GMAIL_APP_PASSWORD missing',
    };
    return lastSmtpVerify;
  }
  try {
    await transporter.verify();
    lastSmtpVerify = { at: new Date().toISOString(), ok: true, error: null };
    console.log('[Email SMTP] Gmail connection verified.');
  } catch (err) {
    lastSmtpVerify = { at: new Date().toISOString(), ok: false, error: err.message };
    console.error('[Email SMTP] verify failed:', err.message);
  }
  return lastSmtpVerify;
}

function normalizeRecipientEmail(raw) {
  return String(raw || '')
    .trim()
    .toLowerCase();
}

function shopInboxAddress() {
  return (
    normalizeRecipientEmail(process.env.SHOP_ORDERS_EMAIL) ||
    normalizeRecipientEmail(process.env.BREVO_SENDER_EMAIL) ||
    normalizeRecipientEmail(process.env.GMAIL_USER) ||
    normalizeRecipientEmail(process.env.SMTP_USER)
  );
}

function customerEmailNeedsResend(prior) {
  if (!prior) return true;
  if (prior.skipped) return false;
  if (prior.simulated) return true;
  if (prior.ok === false) return true;
  return false;
}

function customerFromHeader() {
  const from =
    process.env.EMAIL_FROM ||
    normalizeRecipientEmail(process.env.BREVO_SENDER_EMAIL) ||
    getSmtpConfig().user;
  const name = process.env.EMAIL_FROM_NAME || 'Velvetclap25 Orders';
  return `"${name}" <${from}>`;
}

function customerEmailFooter() {
  const shop = shopInboxAddress();
  let footer =
    '\n\n—\nVelvetclap25\nThis email is about an order you placed on our store.';
  if (shop) footer += `\nQuestions? Reply to this message or contact ${shop}.`;
  footer +=
    '\nTip: If our emails land in Spam, open once and choose “Not spam” so updates reach your inbox.';
  return footer;
}

function customerHtmlFromText(text) {
  const body = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\n/g, '<br>\n');
  return `<!DOCTYPE html><html><body style="font-family:system-ui,-apple-system,sans-serif;line-height:1.5;color:#1a1a1a;max-width:560px;">${body}</body></html>`;
}

async function sendViaBrevo({ recipients, subject, text, html, replyTo, fromHeader }) {
  const senderEmail =
    normalizeRecipientEmail(process.env.BREVO_SENDER_EMAIL) ||
    normalizeRecipientEmail(process.env.EMAIL_FROM) ||
    normalizeRecipientEmail(getSmtpConfig().user) ||
    shopInboxAddress();
  if (!senderEmail) {
    return {
      ok: false,
      error: 'BREVO_SENDER_EMAIL (verified in Brevo) is required when using BREVO_API_KEY',
    };
  }
  const nameMatch = fromHeader?.match(/^"([^"]+)"\s*</);
  const senderName =
    nameMatch?.[1] || process.env.EMAIL_FROM_NAME || 'Velvetclap25 Orders';

  const payload = {
    sender: { name: senderName, email: senderEmail },
    to: recipients.map((email) => ({ email })),
    subject,
    textContent: text,
  };
  if (html) payload.htmlContent = html;
  const reply = normalizeRecipientEmail(replyTo) || shopInboxAddress();
  if (reply) payload.replyTo = { email: reply };

  try {
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': brevoApiKey(),
        accept: 'application/json',
        'content-type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      const detail =
        body.message || body.error || (typeof body === 'string' ? body : '') || res.statusText;
      console.error('[Email Brevo]', res.status, detail);
      return { ok: false, error: detail || `Brevo HTTP ${res.status}` };
    }
    const messageId = body.messageId || 'brevo-ok';
    console.log(`[Email sent via Brevo] → ${recipients.join(', ')} | ${subject} | ${messageId}`);
    return { ok: true, messageId, to: recipients.join(', '), provider: 'brevo' };
  } catch (err) {
    console.error('[Email Brevo]', err.message);
    return { ok: false, error: err.message };
  }
}

async function sendEmail({ to, subject, text, html, replyTo, from: fromHeader }) {
  const recipients = String(to || '')
    .split(',')
    .map((e) => normalizeRecipientEmail(e))
    .filter(Boolean);
  if (!recipients.length) {
    return { ok: false, error: 'No recipient email' };
  }

  if (useBrevoHttp()) {
    return sendViaBrevo({ recipients, subject, text, html, replyTo, fromHeader });
  }

  const transporter = getTransporter();
  const defaultFrom = process.env.EMAIL_FROM || getSmtpConfig().user;

  if (!transporter) {
    console.log(`[Email demo] → ${recipients.join(', ')} | ${subject}\n${text}`);
    return {
      ok: true,
      simulated: true,
      message:
        'Email simulated (set BREVO_API_KEY on Render free tier, or GMAIL_USER + GMAIL_APP_PASSWORD on paid/local)',
    };
  }

  try {
    const mail = {
      from: fromHeader || `"VELVETCLAP25" <${defaultFrom}>`,
      to: recipients.join(', '),
      subject,
      text,
      html: html || text.replace(/\n/g, '<br/>'),
    };
    const reply = replyTo || shopInboxAddress();
    if (reply) mail.replyTo = reply;

    const info = await transporter.sendMail(mail);
    console.log(`[Email sent] → ${recipients.join(', ')} | ${subject} | ${info.messageId || 'ok'}`);
    return { ok: true, messageId: info.messageId, to: recipients.join(', ') };
  } catch (err) {
    console.error('[Email]', err.message);
    return { ok: false, error: err.message };
  }
}

function formatOrderItems(order) {
  return (order.items || [])
    .map((i) => `• ${i.title} ×${i.quantity} (${i.size}) — ₹${i.unitPrice * i.quantity}`)
    .join('\n');
}

async function emailShopNewOrder(order) {
  const shopInbox = shopInboxAddress();
  const c = order.customer || {};
  const subject = `[NEW ORDER] ${order.orderRef} · ₹${order.total} · ${order.paymentMethod || 'online'}`;
  const text = `New VELVETCLAP25 order

Order ID: ${order.orderRef}
Status: ${order.status}
Payment: ${order.paymentMethod || 'online'}
Total: ₹${order.total}
Profile: ${order.customerProfileId || '—'}

Customer
Name: ${c.name || '—'}
Phone: ${c.phone || '—'}
Email: ${c.email || '—'}
Address: ${c.address || '—'}
Pincode: ${c.pincode || '—'}
Live location: ${c.liveLocation || '—'}

Items
${formatOrderItems(order)}

Open admin: mark packed → ship when ready.`;

  return sendEmail({ to: shopInbox, subject, text });
}

async function emailCustomerOrderConfirm(order) {
  const email = normalizeRecipientEmail(order.customer?.email);
  if (!email) return { ok: false, skipped: true, reason: 'no customer email' };

  const subject = `Your Velvetclap25 order ${order.orderRef} is confirmed`;
  const text = `Hi ${order.customer.name || 'there'},

Thanks for your order. Here are the details:

Order ID: ${order.orderRef}
Total: ₹${order.total}
Payment: ${order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online'}

We will email you again when your package ships.${customerEmailFooter()}`;

  return sendEmail({
    to: email,
    subject,
    text,
    html: customerHtmlFromText(text),
    from: customerFromHeader(),
  });
}

async function emailShopOrderShipped(order) {
  const shopInbox = shopInboxAddress();
  const c = order.customer || {};
  const subject = `[SHIPPED] ${order.orderRef} · ${order.courier || 'Courier'} · AWB ${order.trackingNumber || '—'}`;
  const text = `Order marked SHIPPED in admin

Order ID: ${order.orderRef}
Customer: ${c.name || '—'} · ${c.phone || '—'}
Email: ${c.email || '(none at checkout)'}
Address: ${c.address || '—'} · PIN ${c.pincode || '—'}

Courier: ${order.courier || '—'}
AWB: ${order.trackingNumber || '—'}
${order.trackingUrl ? `Track: ${order.trackingUrl}` : ''}

Items:
${formatOrderItems(order)}`;

  return sendEmail({ to: shopInbox, subject, text });
}

async function emailCustomerShipped(order) {
  const email = normalizeRecipientEmail(order.customer?.email);
  if (!email) return { ok: false, skipped: true, reason: 'no customer email' };

  const subject = `Your Velvetclap25 order ${order.orderRef} has shipped`;
  const text = `Hi ${order.customer.name || 'there'},

Your order is on the way.

Order ID: ${order.orderRef}
Courier: ${order.courier || '—'}
Tracking (AWB): ${order.trackingNumber || '—'}
${order.trackingUrl ? `Tracking link: ${order.trackingUrl}` : ''}${customerEmailFooter()}`;

  return sendEmail({
    to: email,
    subject,
    text,
    html: customerHtmlFromText(text),
    from: customerFromHeader(),
  });
}

module.exports = {
  sendEmail,
  isEmailConfigured,
  getEmailProvider,
  verifySmtpConnection,
  getLastSmtpVerify,
  customerEmailNeedsResend,
  normalizeRecipientEmail,
  emailShopNewOrder,
  emailShopOrderShipped,
  emailCustomerOrderConfirm,
  emailCustomerShipped,
};
