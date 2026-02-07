const { Router } = require('express');
const path = require('path');
const fs = require('fs');
const config = require('../config');
const { parseFullExif } = require('../services/exif');

const router = Router();

router.get('/exif/:filename', (req, res) => {
  const uploadDir = config.dirs.uploads;
  const { filename } = req.params;
  const fp = path.join(uploadDir, filename);

  if (!fs.existsSync(fp)) {
    return res.status(404).json({ error: '文件不存在' });
  }

  const exif = parseFullExif(filename);
  res.json({ exif });
});

module.exports = router;
