export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (req.method === 'POST') {
    console.log('Tripay Callback:', req.body);
    // Di sini nanti lu bisa simpan ke database / kirim ke Telegram
    // Untuk sekarang kita anggap sukses biar Tripay gak retry terus
    return res.status(200).json({ success: true });
  }
  return res.status(200).json({ status: 'callback active' });
}
