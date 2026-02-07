const { Router } = require('express');
const path = require('path');
const fs = require('fs');
const config = require('../config');
const { getThumbnails, removeThumbnails } = require('../services/thumbnail');

const router = Router();

// 获取文件列表
router.get('/files', async (req, res) => {
  const uploadDir = config.dirs.uploads;
  if (!uploadDir) {
    return res.status(400).json({ error: '尚未配置上传目录' });
  }
  try {
    const files = fs.readdirSync(uploadDir).filter(f => !f.startsWith('.'));

    const fileList = await Promise.all(
      files.map(async file => {
        const fp = path.join(uploadDir, file);
        const stats = fs.statSync(fp);
        const isImage = config.patterns.image.test(file);
        const isVideo = config.patterns.video.test(file);

        let thumbs = null;
        if (isImage) {
          thumbs = await getThumbnails(file);
        }

        return {
          filename: file,
          size: stats.size,
          path: `/uploads/${file}`,
          uploadTime: stats.mtime,
          isImage,
          isVideo,
          thumbs,
        };
      })
    );

    fileList.sort((a, b) => new Date(b.uploadTime) - new Date(a.uploadTime));
    res.json({ files: fileList });
  } catch (err) {
    res.status(500).json({ error: '读取文件列表失败' });
  }
});

// 删除文件
router.delete('/files/:filename', (req, res) => {
  const uploadDir = config.dirs.uploads;
  const { filename } = req.params;
  const fp = path.join(uploadDir, filename);

  if (!fs.existsSync(fp)) {
    return res.status(404).json({ error: '文件不存在' });
  }

  fs.unlinkSync(fp);
  removeThumbnails(filename);

  res.json({ success: true, message: '文件已删除' });
});

module.exports = router;
