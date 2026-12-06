import crypto from 'crypto';
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  try {
    const { amount, productName, customerName, customerEmail } = req.body;
    const merchantCode = process.env.DUITKU_MERCHANT_CODE;
    const apiKey = process.env.DUITKU_API_KEY;
    const baseUrl = 'https://sandbox.duitku.com';
    const merchantOrderId = 'GP-' + Date.now();
    const paymentAmount = parseInt(amount);
    const signature = crypto.createHash('md5').update(merchantCode + merchantOrderId + paymentAmount + apiKey).digest('hex');
    const payload = {
      merchantCode, paymentAmount, merchantOrderId,
      productDetails: productName || 'Top Up GP Trade',
      additionalParam: '', merchantUserInfo: customerName || 'Customer',
      customerVaName: customerName || 'Customer',
      email: customerEmail || 'customer@gmail.com',
      phoneNumber: '08123456789',
      itemDetails: [{ name: productName || 'Top Up', price: paymentAmount, quantity: 1 }],
      customerAddress: { firstName: customerName || 'Customer', lastName: '', address: 'Jakarta', city: 'Jakarta', postalCode: '12345', phone: '08123456789', countryCode: 'ID' },
      callbackUrl: 'https://gp-trade-backend.vercel.app/api/callback',
      returnUrl: 'https://gp-trade.web.app/sukses.html',
      signature, expiryPeriod: 60
    };
    const response = await fetch(`${baseUrl}/webapi/api/merchant/v2/inquiry`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    const data = await response.json();
    if (data.paymentUrl) return res.status(200).json({ success: true, paymentUrl: data.paymentUrl, reference: data.reference, merchantOrderId });
    return res.status(400).json({ success: false, error: data.Message || 'Gagal buat invoice', detail: data });
  } catch (e) { return res.status(500).json({ success: false, error: e.message }); }
}
