const path = require('path');
const fs = require('fs');
const sharp = require('sharp');
const config = require('../config');

/**
 * 为指定图片文件生成 sm / md 两种尺寸的 webp 缩略图
 * @param {string} filename - uploads 目录中的文件名
 * @returns {object|null} { sm, md, width, height } 或 null
 */
async function generateThumbnails(filename) {
  const src = path.join(config.dirs.uploads, filename);

  if (!config.patterns.image.test(filename)) return null;

  const thumbDir = config.dirs.thumbnails;
  const thumbs = {};

  try {
    for (const [key, size] of Object.entries(config.thumbnailSizes)) {
      const thumbName = buildThumbName(key, filename);
      const thumbPath = path.join(thumbDir, thumbName);

      if (!fs.existsSync(thumbPath)) {
        await sharp(src)
          .rotate() // 按 EXIF orientation 自动旋转
          .resize(size, size, { fit: 'inside', withoutEnlargement: true })
          .webp({ quality: 80 })
          .toFile(thumbPath);
      }
      thumbs[key] = `/thumbnails/${thumbName}`;
    }

    // 原图尺寸
    const meta = await sharp(src).metadata();
    thumbs.width = meta.width;
    thumbs.height = meta.height;
  } catch (err) {
    console.error('缩略图生成失败:', filename, err.message);
  }

  return thumbs;
}

/**
 * 获取已有缩略图路径，不存在则触发生成
 */
async function getThumbnails(filename) {
  const thumbDir = config.dirs.thumbnails;
  const smName = buildThumbName('sm', filename);
  const mdName = buildThumbName('md', filename);

  if (fs.existsSync(path.join(thumbDir, smName))) {
    return {
      sm: `/thumbnails/${smName}`,
      md: `/thumbnails/${mdName}`,
    };
  }

  return generateThumbnails(filename);
}

/**
 * 删除文件对应的缩略图
 */
function removeThumbnails(filename) {
  const thumbDir = config.dirs.thumbnails;
  for (const key of Object.keys(config.thumbnailSizes)) {
    const tn = buildThumbName(key, filename);
    const tp = path.join(thumbDir, tn);
    if (fs.existsSync(tp)) fs.unlinkSync(tp);
  }
}

/**
 * 构造缩略图文件名
 */
function buildThumbName(sizeKey, filename) {
  return `${sizeKey}-${filename.replace(/\.[^.]+$/, '')}.webp`;
}

module.exports = {
  generateThumbnails,
  getThumbnails,
  removeThumbnails,
};
