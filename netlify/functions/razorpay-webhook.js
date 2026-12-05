/**
 * Optional Netlify Function: Razorpay Payment Webhook -> Unlock Pro in Supabase
 *
 * Environment Variables to set in Netlify (Site configuration -> Environment variables):
 *   RAZORPAY_WEBHOOK_SECRET   - Webhook secret from Razorpay Dashboard
 *   SUPABASE_URL              - https://<project-ref>.supabase.co
 *   SUPABASE_SERVICE_ROLE_KEY - Supabase secret/service_role key (server-side only!)
 */
const crypto = require('crypto');

exports.handler = async function (event) {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!webhookSecret || !supabaseUrl || !serviceKey) {
    return { statusCode: 500, body: 'Missing webhook environment variables.' };
  }

  const signature = event.headers['x-razorpay-signature'] || event.headers['X-Razorpay-Signature'];
  const rawBody = event.body || '';

  const expectedSig = crypto
    .createHmac('sha256', webhookSecret)
    .update(rawBody)
    .digest('hex');

  if (!signature || !crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSig))) {
    return { statusCode: 401, body: 'Invalid Razorpay signature.' };
  }

  let payload;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return { statusCode: 400, body: 'Invalid JSON payload.' };
  }

  const eventName = payload.event;
  if (eventName !== 'payment.captured' && eventName !== 'payment_link.paid') {
    return { statusCode: 200, body: `Ignored event: ${eventName}` };
  }

  const paymentEntity = payload.payload?.payment?.entity || {};
  const email = (
    paymentEntity.email ||
    payload.payload?.payment_link?.entity?.customer?.email ||
    ''
  )
    .trim()
    .toLowerCase();

  if (!email) {
    return { statusCode: 200, body: 'No buyer email found in payload.' };
  }

  const headers = {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
    'Content-Type': 'application/json',
  };

  // Look up matching Supabase Auth user by email
  const usersRes = await fetch(
    `${supabaseUrl.replace(/\/+$/, '')}/auth/v1/admin/users?page=1&per_page=100`,
    { headers }
  );
  if (!usersRes.ok) {
    return { statusCode: 502, body: 'Failed to query Supabase users.' };
  }

  const usersData = await usersRes.json();
  const matchedUser = (usersData.users || []).find(
    (u) => (u.email || '').toLowerCase() === email
  );

  if (!matchedUser) {
    return { statusCode: 200, body: `No registered QuickBill user found for ${email}.` };
  }

  const licenseKey = `QB-RZP-${String(paymentEntity.id || '').slice(-4).toUpperCase() || '0299'}`;

  const upsertRes = await fetch(
    `${supabaseUrl.replace(/\/+$/, '')}/rest/v1/profiles`,
    {
      method: 'POST',
      headers: {
        ...headers,
        Prefer: 'resolution=merge-duplicates',
      },
      body: JSON.stringify({
        user_id: matchedUser.id,
        is_pro: true,
        pro_license_key: licenseKey,
        pro_unlocked_at: new Date().toISOString(),
      }),
    }
  );

  if (!upsertRes.ok) {
    const errText = await upsertRes.text();
    return { statusCode: 502, body: `Failed to update profile: ${errText}` };
  }

  return {
    statusCode: 200,
    body: JSON.stringify({ ok: true, userId: matchedUser.id, licenseKey }),
  };
};
