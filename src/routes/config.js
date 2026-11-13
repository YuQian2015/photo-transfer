const { Router } = require('express');
const path = require('path');
const fs = require('fs');
const os = require('os');
const { loadConfig, saveConfig } = require('../services/config-store');

const router = Router();

/**
 * GET /api/config
 * 获取当前配置
 */
router.get('/config', (req, res) => {
  const config = loadConfig();
  res.json({ config });
});

/**
 * POST /api/config
 * 保存配置
 * Body: { uploadDir, port?, thumbnailQuality? }
 */
router.post('/config', (req, res) => {
  const { uploadDir, port, thumbnailQuality } = req.body;

  if (!uploadDir || typeof uploadDir !== 'string') {
    return res.status(400).json({ error: '请选择上传目录' });
  }

  // 检查路径是否存在，不存在则尝试创建
  try {
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    // 验证可写性
    const testFile = path.join(uploadDir, '.photo-transfer-test');
    fs.writeFileSync(testFile, 'test');
    fs.unlinkSync(testFile);
  } catch (err) {
    return res.status(400).json({ error: `目录不可写: ${err.message}` });
  }

  const newConfig = saveConfig({
    uploadDir,
    ...(port && { port: Number(port) }),
    ...(thumbnailQuality && { thumbnailQuality: Number(thumbnailQuality) }),
  });

  // 确保新的缩略图目录也被创建
  const thumbDir = path.join(uploadDir, '.thumbnails');
  if (!fs.existsSync(thumbDir)) {
    fs.mkdirSync(thumbDir, { recursive: true });
  }

  res.json({ success: true, config: newConfig, message: '配置已保存！' });
});

/**
 * GET /api/browse?dir=xxx
 * 浏览文件夹列表（用于可视化选择文件夹）
 */
router.get('/browse', (req, res) => {
  let dir = req.query.dir || '';

  // 如果没有提供路径，返回默认起始位置
  if (!dir) {
    if (os.platform() === 'win32') {
      // Windows: 返回驱动器列表
      return res.json({
        current: '',
        parent: '',
        dirs: getWindowsDrives(),
      });
    } else if (os.platform() === 'darwin') {
      // macOS: 默认展示 Documents 文件夹
      dir = path.join(os.homedir(), 'Documents');
    } else {
      // 其他 Unix: 根目录
      dir = '/';
    }
  }

  // 规范化路径
  dir = path.resolve(dir);

  if (!fs.existsSync(dir)) {
    return res.status(404).json({ error: '目录不存在' });
  }

  try {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    const dirs = entries
      .filter(e => {
        if (!e.isDirectory()) return false;
        // 过滤隐藏目录和系统目录
        if (e.name.startsWith('.') || e.name.startsWith('$')) return false;
        if (['node_modules', 'System Volume Information'].includes(e.name)) return false;
        return true;
      })
      .map(e => ({
        name: e.name,
        path: path.join(dir, e.name),
      }))
      .sort((a, b) => a.name.localeCompare(b.name));

    const parent = path.dirname(dir);

    res.json({
      current: dir,
      parent: parent === dir ? '' : parent,  // 根目录没有 parent
      dirs,
    });
  } catch (err) {
    res.status(403).json({ error: `无法读取目录: ${err.message}` });
  }
});

/**
 * POST /api/browse/mkdir
 * 在指定目录下创建新文件夹
 * Body: { parent: 'xxx', name: 'newFolder' }
 */
router.post('/browse/mkdir', (req, res) => {
  const { parent, name } = req.body;

  if (!name || typeof name !== 'string') {
    return res.status(400).json({ error: '请输入文件夹名称' });
  }

  // 安全检查：防止路径遍历攻击
  const safeName = path.basename(name);
  if (safeName !== name || name.includes('..') || name.includes('/') || name.includes('\\')) {
    return res.status(400).json({ error: '文件夹名称不合法' });
  }

  // 如果没有 parent，使用用户主目录
  const parentDir = parent || os.homedir();

  // 检查父目录是否存在
  if (!fs.existsSync(parentDir)) {
    return res.status(404).json({ error: '父目录不存在' });
  }

  const newPath = path.join(parentDir, safeName);

  // 检查是否已存在
  if (fs.existsSync(newPath)) {
    return res.status(400).json({ error: '文件夹已存在' });
  }

  try {
    fs.mkdirSync(newPath);
    res.json({ success: true, path: newPath, name: safeName });
  } catch (err) {
    res.status(500).json({ error: `创建失败: ${err.message}` });
  }
});

/**
 * Windows 驱动器列表
 */
function getWindowsDrives() {
  const drives = [];
  for (let i = 65; i <= 90; i++) {
    const letter = String.fromCharCode(i);
    const drivePath = `${letter}:\\`;
    try {
      fs.accessSync(drivePath, fs.constants.R_OK);
      drives.push({ name: `${letter}:`, path: drivePath });
    } catch {
      // 驱动器不存在
    }
  }
  return drives;
}

module.exports = router;
