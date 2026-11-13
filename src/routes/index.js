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

  // 未配置时，阻止业务 API 访问（返回 503 要求先配置）
  app.use('/api', (req, res, next) => {
    // 配置相关的 API 跳过检查
    if (req.path === '/config' || req.path === '/browse') {
      return next();
    }
    if (!config.isConfigured) {
      return res.status(503).json({
        error: '请先完成初始配置',
        needsSetup: true,
      });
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
