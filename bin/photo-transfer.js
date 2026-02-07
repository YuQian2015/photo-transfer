#!/usr/bin/env node

/**
 * photo-transfer CLI 入口
 *
 * 用法:
 *   photo-transfer              启动服务（首次自动进入设置页面）
 *   photo-transfer --reset      重置配置
 *   photo-transfer --config     查看当前配置
 *   photo-transfer --port 8080  指定端口启动
 *   photo-transfer --dir <path> 直接指定上传目录
 */

const path = require('path');
const { createApp } = require('../src/app');
const config = require('../src/config');
const { getLocalIP } = require('../src/services/network');
const {
  loadConfig,
  saveConfig,
  isConfigured,
  getConfigPath,
} = require('../src/services/config-store');

// ========== 解析命令行参数 ==========
const args = process.argv.slice(2);

function getArg(name) {
  const idx = args.indexOf(name);
  if (idx === -1) return null;
  return args[idx + 1] || true;
}

function hasFlag(name) {
  return args.includes(name);
}

// ========== 处理命令 ==========

// --help
if (hasFlag('--help') || hasFlag('-h')) {
  console.log(`
📷 Photo Transfer — 局域网照片传输工具

用法:
  photo-transfer                启动服务
  photo-transfer --port <port>  指定端口启动
  photo-transfer --dir <path>   指定上传目录并启动
  photo-transfer --config       查看当前配置
  photo-transfer --reset        重置配置
  photo-transfer --help         显示帮助

配置文件: ${getConfigPath()}
  `);
  process.exit(0);
}

// --config: 查看配置
if (hasFlag('--config')) {
  const cfg = loadConfig();
  console.log('\n📋 当前配置:');
  console.log('==========================================');
  console.log(`  配置文件: ${getConfigPath()}`);
  console.log(`  上传目录: ${cfg.uploadDir || '(未设置)'}`);
  console.log(`  端口号:   ${cfg.port}`);
  console.log(`  缩略图质量: ${cfg.thumbnailQuality}`);
  console.log('==========================================\n');
  process.exit(0);
}

// --reset: 重置配置
if (hasFlag('--reset')) {
  saveConfig({ uploadDir: '', port: 3000, thumbnailQuality: 80 });
  console.log('\n✅ 配置已重置，下次启动将进入设置页面\n');
  process.exit(0);
}

// --dir: 直接指定目录
const dirArg = getArg('--dir');
if (dirArg && typeof dirArg === 'string') {
  const fs = require('fs');
  const resolvedDir = path.resolve(dirArg);
  if (!fs.existsSync(resolvedDir)) {
    fs.mkdirSync(resolvedDir, { recursive: true });
  }
  saveConfig({ ...loadConfig(), uploadDir: resolvedDir });
  console.log(`\n📁 上传目录已设置: ${resolvedDir}`);
}

// --port: 指定端口
const portArg = getArg('--port');
if (portArg && !isNaN(Number(portArg))) {
  saveConfig({ ...loadConfig(), port: Number(portArg) });
}

// ========== 启动服务 ==========
startServer();

function startServer() {
  const app = createApp();
  const cfg = config.reload();
  const port = cfg.port;
  const configured = cfg.isConfigured;

  app.listen(port, '0.0.0.0', () => {
    const ip = getLocalIP();

    console.log('\n========================================');
    console.log('📷 Photo Transfer 已启动!');
    console.log('========================================');

    if (configured) {
      console.log(`\n📁 上传目录: ${cfg.dirs.uploads}`);
      console.log(`🖥️  电脑端访问: http://localhost:${port}`);
      console.log(`📱 手机端访问: http://${ip}:${port}/mobile.html`);
      console.log(`\n请在浏览器打开电脑端地址，扫描二维码即可在手机上传照片`);
    } else {
      console.log(`\n⚙️  尚未配置上传目录，请在浏览器中完成设置:`);
      console.log(`🌐 打开: http://localhost:${port}`);
      console.log(`\n选择文件夹后即可开始使用`);
    }

    console.log('========================================');
    console.log(`配置文件: ${getConfigPath()}`);
    console.log('按 Ctrl+C 停止服务\n');

    // 自动打开浏览器
    openBrowser(`http://localhost:${port}`);
  });
}

/**
 * 尝试自动打开浏览器
 */
function openBrowser(url) {
  const { exec } = require('child_process');
  const platform = process.platform;

  const cmd = platform === 'win32'
    ? `start "" "${url}"`
    : platform === 'darwin'
      ? `open "${url}"`
      : `xdg-open "${url}"`;

  exec(cmd, () => {});
}
