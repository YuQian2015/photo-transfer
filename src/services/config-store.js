const path = require('path');
const fs = require('fs');
const os = require('os');

/**
 * 用户配置持久化管理
 * 配置文件存储在 ~/.photo-transfer/config.json
 */

const CONFIG_DIR = path.join(os.homedir(), '.photo-transfer');
const CONFIG_FILE = path.join(CONFIG_DIR, 'config.json');

const DEFAULT_CONFIG = {
  uploadDir: '',       // 用户选择的上传目录（空 = 未配置）
  port: 3000,
  thumbnailQuality: 80,
};

/**
 * 确保配置目录存在
 */
function ensureConfigDir() {
  if (!fs.existsSync(CONFIG_DIR)) {
    fs.mkdirSync(CONFIG_DIR, { recursive: true });
  }
}

/**
 * 读取用户配置
 */
function loadConfig() {
  ensureConfigDir();
  if (!fs.existsSync(CONFIG_FILE)) {
    return { ...DEFAULT_CONFIG };
  }
  try {
    const raw = fs.readFileSync(CONFIG_FILE, 'utf-8');
    return { ...DEFAULT_CONFIG, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_CONFIG };
  }
}

/**
 * 保存用户配置
 */
function saveConfig(config) {
  ensureConfigDir();
  const merged = { ...DEFAULT_CONFIG, ...config };
  fs.writeFileSync(CONFIG_FILE, JSON.stringify(merged, null, 2), 'utf-8');
  return merged;
}

/**
 * 判断是否已配置上传目录
 */
function isConfigured() {
  const cfg = loadConfig();
  return !!(cfg.uploadDir && fs.existsSync(cfg.uploadDir));
}

/**
 * 获取配置文件路径（用于 CLI 提示）
 */
function getConfigPath() {
  return CONFIG_FILE;
}

module.exports = {
  loadConfig,
  saveConfig,
  isConfigured,
  getConfigPath,
  CONFIG_DIR,
};
