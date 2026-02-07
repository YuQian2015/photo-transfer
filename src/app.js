const express = require('express');
const fs = require('fs');
const path = require('path');
const config = require('./config');
const { registerRoutes } = require('./routes');

/**
 * 创建并配置 Express 应用实例
 */
function createApp() {
  const app = express();

  // 确保必需目录存在
  ensureDirs();

  // 静态文件服务
  app.use(express.static(config.dirs.public));

  // 动态静态文件服务：uploads 和 thumbnails 跟随配置变更
  app.use('/uploads', (req, res, next) => {
    ensureDirs();
    express.static(config.dirs.uploads)(req, res, next);
  });
  app.use('/thumbnails', (req, res, next) => {
    ensureDirs();
    express.static(config.dirs.thumbnails)(req, res, next);
  });

  // JSON 解析
  app.use(express.json());

  // API 路由
  registerRoutes(app);

  return app;
}

function ensureDirs() {
  const dirs = config.dirs;
  for (const dir of [dirs.uploads, dirs.thumbnails]) {
    if (dir && !fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }
}

module.exports = { createApp };
