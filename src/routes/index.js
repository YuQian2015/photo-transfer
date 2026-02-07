const qrcodeRoutes = require('./qrcode');
const uploadRoutes = require('./upload');
const filesRoutes = require('./files');
const exifRoutes = require('./exif');
const configRoutes = require('./config');
const config = require('../config');

/**
 * 注册所有 API 路由到 Express app
 * @param {import('express').Express} app
 */
function registerRoutes(app) {
  // 配置路由始终可用（setup 页面需要）
  app.use('/api', configRoutes);

  // 未配置时，将非 API 请求重定向到 setup 页面
  app.use((req, res, next) => {
    if (!config.isConfigured && !req.path.startsWith('/api') && !req.path.includes('setup')) {
      return res.redirect('/setup.html');
    }
    next();
  });

  // 业务路由
  app.use('/api', qrcodeRoutes);
  app.use('/api', uploadRoutes);
  app.use('/api', filesRoutes);
  app.use('/api', exifRoutes);
}

module.exports = { registerRoutes };
