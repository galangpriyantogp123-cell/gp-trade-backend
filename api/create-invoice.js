export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { amount, name, email, phone, product } = req.body || {};
    const merchantRef = 'GP-' + Date.now();
    const signature = await createSignature(merchantRef, amount);

    const response = await fetch('https://tripay.co.id/api/transaction/create', {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + process.env.TRIPAY_API_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        method: 'QRIS',
        merchant_ref: merchantRef,
        amount: Number(amount),
        customer_name: name || 'Customer GP Trade',
        customer_email: email || 'customer@gmail.com',
        customer_phone: phone || '08123456789',
        order_items: [{ sku: 'GP-PRODUCT', name: product || 'Top Up GP Trade', price: Number(amount), quantity: 1 }],
        callback_url: 'https://gp-trade-backend.vercel.app/api/callback',
        return_url: 'https://galangpriyantogp123-cell.github.io/GALANG-TRADE/',
        expired_time: Math.floor(Date.now()/1000) + 24*60*60,
        signature
      })
    });
    const data = await response.json();
    return res.status(200).json(data);
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}

async function createSignature(merchantRef, amount) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', encoder.encode(process.env.TRIPAY_PRIVATE_KEY), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(process.env.TRIPAY_MERCHANT_CODE + merchantRef + amount));
  return Array.from(new Uint8Array(sig)).map(b => b.toString(16).padStart(2,'0')).join('');
}
