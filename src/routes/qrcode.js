const { Router } = require('express');
const QRCode = require('qrcode');
const config = require('../config');
const { getLocalIP } = require('../services/network');

const router = Router();

router.get('/qrcode', async (req, res) => {
  const ip = getLocalIP();
  const url = `http://${ip}:${config.port}/mobile.html`;

  try {
    const qrDataUrl = await QRCode.toDataURL(url, { width: 256, margin: 2 });
    res.json({ qrcode: qrDataUrl, url, ip });
  } catch (err) {
    res.status(500).json({ error: '生成二维码失败' });
  }
});

module.exports = router;
