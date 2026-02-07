const path = require('path');
const fs = require('fs');
const { loadConfig: loadUserConfig } = require('./services/config-store');

/**
 * 获取运行时配置
 * 合并用户配置（来自 ~/.photo-transfer/config.json）和默认值
 */
function getConfig() {
  const userConfig = loadUserConfig();

  const hasValidDir = !!(userConfig.uploadDir && fs.existsSync(userConfig.uploadDir));

  // 上传目录：仅在有效配置时使用，否则留空（不要回退到项目本地 uploads）
  const uploadDir = hasValidDir ? userConfig.uploadDir : '';
  const thumbDir = uploadDir ? path.join(uploadDir, '.thumbnails') : '';

  return {
    port: userConfig.port || process.env.PORT || 3000,

    // 目录
    dirs: {
      root: path.join(__dirname, '..'),
      public: path.join(__dirname, '..', 'public'),
      uploads: uploadDir,
      thumbnails: thumbDir,
    },

    // 上传限制
    upload: {
      maxFileSize: 200 * 1024 * 1024, // 200MB
      maxFiles: 50,
    },

    // 缩略图尺寸
    thumbnailSizes: {
      sm: 300,
      md: 600,
    },

    // 缩略图质量
    thumbnailQuality: userConfig.thumbnailQuality || 80,

    // 文件类型正则
    patterns: {
      image: /\.(jpg|jpeg|png|gif|webp|bmp|tiff?)$/i,
      exifSupported: /\.(jpg|jpeg|png|tiff?|webp|heic|heif|avif)$/i,
      video: /\.(mp4|mov|avi|webm|mkv)$/i,
    },

    // 虚拟网卡关键词（用于过滤 IP）
    virtualNetworkKeywords: [
      'vmware', 'virtualbox', 'vbox', 'hyper-v',
      'meta', 'docker', 'vethernet',
    ],

    // 是否已完成初始配置（配置文件存在 + uploadDir 非空 + 目录实际存在）
    isConfigured: hasValidDir,
  };
}

// 导出一个惰性刷新的 Proxy，每次访问属性都从最新配置获取
// 这样配置变更后不用重启也能感知（路由中直接用 config.xxx）
const config = new Proxy({}, {
  get(_, prop) {
    if (prop === 'reload') return getConfig;
    return getConfig()[prop];
  },
});

module.exports = config;
