import crypto from 'crypto';
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (req.method === 'POST') {
    try {
      const { merchantCode, amount, merchantOrderId, resultCode, reference, signature } = req.body;
      console.log('Callback Duitku:', req.body);
      const apiKey = process.env.DUITKU_API_KEY;
      const mySignature = crypto.createHash('md5').update(merchantCode + amount + merchantOrderId + apiKey).digest('hex');
      if (signature !== mySignature) {
        console.log('Signature tidak cocok!');
        return res.status(400).json({ success: false, message: 'Signature invalid' });
      }
      if (resultCode === '00') {
        console.log('PEMBAYARAN SUKSES:', merchantOrderId, 'Ref:', reference);
        // Di sini nanti lu bisa simpan ke database
        return res.status(200).json({ success: true, message: 'OK' });
      } else {
        console.log('PEMBAYARAN GAGAL / PENDING:', merchantOrderId, resultCode);
        return res.status(200).json({ success: true, message: 'Received' });
      }
    } catch (e) {
      return res.status(500).json({ success: false, error: e.message });
    }
  }
  return res.status(200).json({ status: 'callback aktif - Duitku' });
}
