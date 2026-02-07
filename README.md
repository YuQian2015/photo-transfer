# 📷 Photo Transfer

> 一个优雅的局域网照片传输工具 - 手机扫码，照片直传电脑

[![Node.js](https://img.shields.io/badge/node-%3E%3D14.0.0-brightgreen.svg)](https://nodejs.org/)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

## ✨ 特性

- 🚀 **零配置启动** - 首次使用自动引导，可视化选择存储目录
- 📱 **手机扫码上传** - 同一局域网下扫描二维码即可传输照片
- 🖼️ **高性能相册** - 瀑布流布局，支持懒加载，流畅浏览大量图片
- 📊 **完整 EXIF 信息** - 支持拍摄时间、GPS 定位、相机参数等详细信息查看
- 🎨 **暗黑主题** - 优雅的深色界面，护眼舒适
- 📁 **自由存储** - 照片保存到你指定的任意文件夹
- 🔄 **实时缩略图** - 自动生成 WebP 缩略图，快速预览
- ⚙️ **可视化配置** - 内置文件夹浏览器，轻松选择存储位置

## 📸 预览

### 手机上传页面
- 扫描二维码即可在手机端打开上传页面
- 支持批量选择照片/视频
- 实时显示上传进度

### 电脑相册页面
- 瀑布流相册展示
- 点击查看大图和完整 EXIF 信息
- GPS 位置在地图上标注

## 🚀 快速开始

### 安装

```bash
npm install -g photo-transfer
```

或者本地开发：

```bash
git clone <repository-url>
cd photo-transfer
npm install
npm link
```

### 启动服务

```bash
# 启动服务（首次使用会自动打开配置页面）
photo-transfer

# 直接指定上传目录启动
photo-transfer --dir ~/Pictures/phone-photos

# 指定端口
photo-transfer --port 8080

# 查看当前配置
photo-transfer --config

# 重置配置
photo-transfer --reset

# 查看帮助
photo-transfer --help
```

### 使用流程

1. **启动服务**
   ```bash
   photo-transfer
   ```

2. **首次配置**
   - 浏览器自动打开 `http://localhost:3000`
   - 选择照片存储文件夹
   - 点击"确认选择并启动"

3. **手机上传**
   - 电脑端扫描显示的二维码
   - 或在手机浏览器访问 `http://局域网IP:3000/mobile.html`
   - 选择照片上传

4. **查看相册**
   - 电脑端访问 `http://localhost:3000`
   - 瀑布流浏览所有照片
   - 点击查看大图和 EXIF 信息

## 📁 项目结构

```
photo-transfer/
├── bin/
│   └── photo-transfer.js        # CLI 入口
├── src/
│   ├── config.js                # 动态配置管理
│   ├── app.js                   # Express 应用工厂
│   ├── routes/                  # API 路由
│   │   ├── index.js             # 路由聚合
│   │   ├── config.js            # 配置 API
│   │   ├── qrcode.js            # 二维码生成
│   │   ├── upload.js            # 文件上传
│   │   ├── files.js             # 文件列表/删除
│   │   └── exif.js              # EXIF 信息读取
│   ├── services/                # 业务服务
│   │   ├── config-store.js      # 持久化配置管理
│   │   ├── network.js           # 局域网 IP 检测
│   │   ├── thumbnail.js         # 缩略图生成
│   │   └── exif.js              # EXIF 解析
│   └── utils/
│       └── exif-helpers.js      # EXIF 工具函数
├── public/                      # 前端页面
│   ├── index.html               # PC 端相册
│   ├── mobile.html              # 手机上传页
│   └── setup.html               # 初始配置页
├── package.json
└── README.md
```

## 🔧 配置文件

配置文件存储在 `~/.photo-transfer/config.json`

```json
{
  "uploadDir": "/path/to/your/photos",
  "port": 3000,
  "thumbnailQuality": 80
}
```

### 配置项说明

| 配置项 | 说明 | 默认值 |
|---|---|---|
| `uploadDir` | 照片存储根目录 | 空（需要配置） |
| `port` | 服务端口 | 3000 |
| `thumbnailQuality` | 缩略图质量 (0-100) | 80 |

## 🛠️ CLI 命令

| 命令 | 说明 |
|---|---|
| `photo-transfer` | 启动服务 |
| `photo-transfer --dir <路径>` | 指定上传目录并启动 |
| `photo-transfer --port <端口>` | 指定端口启动 |
| `photo-transfer --config` | 查看当前配置 |
| `photo-transfer --reset` | 重置配置 |
| `photo-transfer --help` | 显示帮助信息 |

## 📡 API 接口

### 配置管理

- `GET /api/config` - 获取当前配置
- `POST /api/config` - 保存配置
- `GET /api/browse?dir=xxx` - 浏览文件夹

### 文件操作

- `POST /api/upload` - 上传文件（支持多文件）
- `GET /api/files` - 获取文件列表
- `DELETE /api/files/:filename` - 删除文件

### 其他

- `GET /api/qrcode` - 生成二维码
- `GET /api/exif/:filename` - 获取图片 EXIF 信息

## 🎨 功能特性详解

### EXIF 信息解析

支持读取和展示以下信息：

- **日期时间** - 拍摄时间、数字化时间、修改时间
- **GPS 定位** - 经纬度、海拔、速度、方向（支持地图标注）
- **相机信息** - 品牌、型号、序列号、所有者
- **镜头信息** - 品牌、型号、规格
- **曝光参数** - 光圈、快门速度、ISO、焦距、曝光模式
- **色彩信息** - 色彩空间、白平衡、分辨率
- **IPTC/XMP** - 标题、描述、版权、关键词等元数据

### 智能缩略图

- 自动生成两种尺寸缩略图（300px / 600px）
- WebP 格式，压缩率高
- 保留 EXIF 方向信息，自动旋转
- 存储在上传目录的 `.thumbnails` 子文件夹中

### 网络适配

- 自动检测局域网 IP 地址
- 过滤虚拟网卡（VMware、VirtualBox、Docker 等）
- 优先选择 192.168.x.x 网段

## 🔒 安全性

- **仅局域网访问** - 服务绑定 `0.0.0.0`，但需同一局域网
- **无认证机制** - 适用于家庭/办公室局域网环境
- **文件上传限制** - 单文件最大 200MB，单次最多 50 个文件

## 🐛 常见问题

### Q: 手机扫码后无法连接？

**A:** 检查以下几点：
- 确保手机和电脑在同一局域网（同一 WiFi）
- 防火墙是否放行了对应端口（默认 3000）
- 电脑是否开启了网络隔离/AP 隔离

### Q: 上传失败？

**A:** 可能原因：
- 文件过大（超过 200MB）
- 存储目录权限不足
- 磁盘空间不足

### Q: 照片没有显示？

**A:** 
- 检查配置的上传目录是否正确
- 刷新页面重新加载文件列表
- 查看浏览器控制台是否有错误

### Q: 如何修改存储目录？

**A:** 
- 点击相册顶栏的 ⚙️ 设置按钮
- 或执行 `photo-transfer --reset` 后重新配置

## 🔄 更新日志

### v2.0.0 (2026-02-07)

- ✨ 重构为 CLI 工具，支持全局安装
- ✨ 新增可视化配置引导页面
- ✨ 新增文件夹浏览器，可视化选择目录
- ✨ 配置动态刷新，无需重启
- ✨ 完善的三步配置流程（欢迎 → 选择目录 → 完成）
- 🐛 修复配置目录不存在时的路径问题
- 🐛 修复文件列表在动态配置下的缓存问题
- 🎨 优化 UI，新增欢迎引导页面
- 📝 完善命令行帮助文档

### v1.0.0

- 🎉 初始版本
- 📷 基础照片上传功能
- 🖼️ 瀑布流相册
- 📊 完整 EXIF 信息解析

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 License

MIT

## 👨‍💻 作者

[Your Name]

## 🙏 致谢

- [Express](https://expressjs.com/) - Web 框架
- [Multer](https://github.com/expressjs/multer) - 文件上传中间件
- [Sharp](https://sharp.pixelplumbing.com/) - 高性能图片处理
- [ExifReader](https://github.com/mattiasw/ExifReader) - EXIF 解析
- [QRCode](https://github.com/soldair/node-qrcode) - 二维码生成

---

**提示**：首次使用建议在本地局域网环境下测试，确保手机和电脑网络互通。
