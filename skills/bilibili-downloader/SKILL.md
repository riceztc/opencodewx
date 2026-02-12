---
name: bilibili-downloader
description: "使用 Chrome 浏览器下载 Bilibili 视频的工具，可以绕过反爬虫机制。支持将下载的视频自动转换为 MP3 格式。"
license: Proprietary
---

# Bilibili 视频下载器 Skill

使用 Chrome 浏览器下载 Bilibili 视频的工具，可以绕过反爬虫机制。支持将下载的视频自动转换为 MP3 格式。

## 快速开始

### 1. 安装依赖

```bash
cd skills/bilibili-downloader
npm install
```

### 2. 系统要求

**必须安装 FFmpeg** 用于音频转换：

**macOS:**
```bash
brew install ffmpeg
```

**Linux:**
```bash
# Ubuntu/Debian
sudo apt-get install ffmpeg

# CentOS/RHEL
sudo yum install ffmpeg
```

**验证安装:**
```bash
ffmpeg -version
```

### 3. 运行下载器

```bash
node index.js <txt文件路径> [输出目录] [是否转换为MP3] [转换后是否删除原视频]
```

## 使用示例

### 基础用法（默认转换为 MP3 并删除原视频）
```bash
node index.js videos.txt ./downloads
```

### 仅下载视频，不转换
```bash
node index.js videos.txt ./downloads false
```

### 转换为 MP3 但保留原视频
```bash
node index.js videos.txt ./downloads true false
```

## 参数说明

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| txt文件路径 | string | 是 | - | 包含 B 站视频链接的文本文件 |
| 输出目录 | string | 否 | ./downloads | 下载文件保存目录 |
| 是否转换为MP3 | boolean | 否 | true | 是否将视频转换为 MP3 格式 |
| 转换后是否删除原视频 | boolean | 否 | true | 转换成功后是否删除原 MP4 文件 |

## 视频链接文件格式

创建一个 txt 文件，每行一个 Bilibili 视频链接：

```
https://www.bilibili.com/video/BV1xx411c7mD
https://www.bilibili.com/video/BV1yy411c7mE
https://www.bilibili.com/video/BV1zz411c7mF
```

## 特性

- 使用真实的 Chrome 浏览器访问视频页面
- 自动提取视频标题和真实下载地址
- **支持将视频自动转换为 MP3 格式**
- 可选择是否保留原视频文件
- 顺序下载，不并发处理
- 自动创建输出目录
- 支持自定义输出目录

## 注意事项

- 需要安装 Chrome 浏览器
- **必须安装 FFmpeg 才能使用音频转换功能**
- 下载速度取决于网络和 Bilibili 服务器
- 请遵守 Bilibili 的使用条款

## 常见问题

**Q: 转换时报错 "ENOENT: no such file or directory"**
A: 请确保 FFmpeg 已正确安装并添加到系统环境变量中，运行 `ffmpeg -version` 验证。

**Q: 如何只下载视频而不转换为 MP3？**
A: 使用命令 `node index.js videos.txt ./downloads false`

**Q: 转换后原视频被删除了，可以保留吗？**
A: 可以，使用命令 `node index.js videos.txt ./downloads true false` 即可保留原视频文件。

## 依赖

- Node.js
- Chrome 浏览器
- FFmpeg
- selenium-webdriver
- @cliqz/adblocker-puppeteer

## 文件说明

- `index.js` - 主程序
- `package.json` - 项目依赖
- `videos.txt` - 视频链接示例文件
