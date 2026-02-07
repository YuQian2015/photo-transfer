const { Router } = require('express');
const multer = require('multer');
const path = require('path');
const config = require('../config');
const { generateThumbnails } = require('../services/thumbnail');

const router = Router();

// Multer 配置
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, config.dirs.uploads),
  filename: (req, file, cb) => {
    const ts = Date.now();
    const originalName = Buffer.from(file.originalname, 'latin1').toString('utf8');
    cb(null, `${ts}-${originalName}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: config.upload.maxFileSize },
});

router.post('/upload', upload.array('files', config.upload.maxFiles), (req, res) => {
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ error: '没有文件上传' });
  }

  const uploadedFiles = req.files.map(file => ({
    filename: file.filename,
    originalname: Buffer.from(file.originalname, 'latin1').toString('utf8'),
    size: file.size,
    path: `/uploads/${file.filename}`,
  }));

  res.json({
    success: true,
    message: `成功上传 ${uploadedFiles.length} 个文件`,
    files: uploadedFiles,
  });

  // 后台异步生成缩略图
  for (const file of req.files) {
    generateThumbnails(file.filename).catch(() => {});
  }
});

module.exports = router;
