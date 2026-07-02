# 🔐 密码生成器

安全·随机·便捷的密码与 SSH 密钥生成工具。

**支持平台**: macOS · Windows · Linux（Tauri v2 原生桌面应用）

## ✨ 功能

### 密码生成
- 一键生成 1/10/20/50/100 组随机密码
- 自定义密码长度 (6–64 位)
- 可选大写字母、小写字母、数字、特殊字符
- **苹果格式**：xxxx-xxxx-xxxx-xxxx 分段式密码
- 密码强度指示器 + 一键复制/导出 CSV

### SSH 密钥对生成
- **Ed25519** (推荐) · **RSA** (2048/3072/4096) · **ECDSA** (P-256/P-384/P-521)
- 标准 OpenSSH 公钥格式 + PEM 私钥
- SHA256 指纹显示
- 自定义备注 + 文件名
- 一键复制/下载密钥文件

## 🚀 快速开始

### 安装

从 [Releases](https://github.com//password-generator/releases) 下载对应平台安装包：

| 平台 | 格式 |
|------|------|
| macOS | `.dmg` |
| Windows | `.msi` / `.exe` |
| Linux | `.AppImage` / `.deb` |

### 开发

```bash
# 安装依赖
npm install

# 启动开发模式（热更新）
npm run tauri:dev

# 构建生产版本
npm run tauri:build
```

## 🛠 技术栈

- **前端**: React 19 + TypeScript + Tailwind CSS 4
- **桌面框架**: Tauri v2 (Rust + 系统 WebView)
- **密码学**: Web Crypto API + [@noble/curves](https://github.com/paulmillr/noble-curves)
- **构建**: Vite

## 📦 体积

| App | 大小 |
|-----|------|
| macOS (.dmg) | ~1.6 MB |
| Linux (.AppImage) | ~3 MB |
| Windows (.msi) | ~2 MB |

无 Electron/Chromium 捆绑，体积极小。

## 📄 License

MIT
