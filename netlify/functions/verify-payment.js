/**
 * Netlify Function: Single-Use Razorpay Payment ID Verification
 *
 * Environment Variables required in Netlify:
 *   RAZORPAY_KEY_ID      - Razorpay API Key ID
 *   RAZORPAY_KEY_SECRET  - Razorpay API Key Secret
 */
const JSON_HEADERS = {
  'Content-Type': 'application/json',
};

function jsonResponse(statusCode, payload) {
  return {
    statusCode,
    headers: JSON_HEADERS,
    body: JSON.stringify(payload),
  };
}

exports.handler = async function (event) {
  if (event.httpMethod !== 'POST') {
    return jsonResponse(405, { valid: false, error: 'Method Not Allowed' });
  }

  const keyId = (process.env.RAZORPAY_KEY_ID || '').trim();
  const keySecret = (process.env.RAZORPAY_KEY_SECRET || '').trim();
  if (!keyId || !keySecret) {
    return jsonResponse(500, {
      valid: false,
      error: 'Server payment verification keys are not configured.',
    });
  }

  let body;
  try {
    body = JSON.parse(event.body || '{}');
  } catch {
    return jsonResponse(400, {
      valid: false,
      error: 'Invalid JSON request body.',
    });
  }

  const paymentId = typeof body.paymentId === 'string' ? body.paymentId.trim() : '';
  if (!paymentId || !paymentId.startsWith('pay_') || paymentId.length < 14 || /\s|\//.test(paymentId)) {
    return jsonResponse(400, {
      valid: false,
      error: 'Please enter a valid Razorpay Payment ID (starts with pay_ and is at least 14 characters).',
    });
  }

  try {
    const authToken = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const rzpRes = await fetch(
      `https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`,
      {
        method: 'GET',
        headers: {
          Authorization: `Basic ${authToken}`,
        },
      }
    );

    const payment = await rzpRes.json().catch(() => null);

    if (!rzpRes.ok || !payment) {
      const apiDesc = payment && payment.error && payment.error.description;
      return jsonResponse(400, {
        valid: false,
        error: apiDesc || 'Invalid Razorpay Payment ID or payment not found.',
      });
    }

    if (payment.status !== 'captured') {
      return jsonResponse(400, {
        valid: false,
        error: `Payment is not captured yet (current status: ${payment.status || 'unknown'}).`,
      });
    }

    if (Number(payment.amount) !== 29900) {
      return jsonResponse(400, {
        valid: false,
        error: 'Payment amount does not match the ₹299 Pro plan.',
      });
    }

    const { getStore, connectLambda } = await import('@netlify/blobs');
    connectLambda(event);
    const store = getStore('redeemed-licenses');

    const existing = await store.get(paymentId);
    if (existing !== null) {
      return jsonResponse(400, {
        valid: false,
        error: 'This Razorpay Payment ID has already been redeemed.',
      });
    }

    await store.setJSON(paymentId, {
      redeemedAt: new Date().toISOString(),
    });

    return jsonResponse(200, { valid: true });
  } catch (err) {
    console.error('verify-payment error:', err);
    return jsonResponse(500, {
      valid: false,
      error: 'Unable to verify payment right now. Please try again.',
    });
  }
};
