# 🔐 密码生成器

一个安全、轻量的本地密码与 SSH 密钥生成工具，纯浏览器端运算，数据不上传。

[![Platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux%20%7C%20Windows-blue)]()
[![Build](https://img.shields.io/badge/built%20with-Tauri%20v2-24c8a8)](https://tauri.app)
[![License](https://img.shields.io/badge/license-MIT-green)](LICENSE)

> 所有密码/密钥在本地浏览器生成，使用操作系统级加密随机数，**零网络请求**。数据不上传、不存储、不留痕。

## ✨ 功能

### 🔑 密码生成

- **一键批量生成** — 支持 1 / 10 / 20 / 50 / 100 组
- **自定义长度** — 6~64 位，数字输入 + 滑块 + 一键预设
- **字符类型自由组合** — 大写 / 小写 / 数字 / 特殊字符
- **🍎 苹果格式** — `xxxx-xxxx-xxxx-xxxx` 分段式密码，自动去除易混淆字符
- **密码强度实时评估** — 弱 / 中等 / 强 / 极强
- **一键复制** — 单条复制 / 复制全部
- **导出 CSV** — 批量导出保存

### 🔐 SSH 密钥生成

- **Ed25519** — 推荐算法，速度快，安全性高
- **RSA** — 支持 2048 / 3072 / 4096 位
- **ECDSA** — 支持 P-256 / P-384 / P-521 曲线
- **标准 OpenSSH 公钥格式** — 可直接粘贴到 `authorized_keys`
- **PEM 私钥** — 可直接用于 `ssh -i`
- **SHA256 指纹** — 与 `ssh-keygen -lf` 输出格式一致
- **一键下载** — 分别下载 `.pub` 公钥和私钥文件

## 📦 安装

### 从 Release 下载（推荐）

前往 [Releases](https://github.com/tdsafgen1888asd/password-generator/releases) 下载对应平台安装包：

| 平台 | 格式 |
|------|------|
| macOS (Apple Silicon) | `.dmg` |
| macOS (Intel) | `.dmg` |
| Linux | `.AppImage` / `.deb` |
| Windows | `.msi` / `.exe` |

### 从源码构建

```bash
# 前置依赖
# Node.js ≥ 20, Rust ≥ 1.77

git clone https://github.com/tdsafgen1888asd/password-generator.git
cd password-generator
npm install
npm run tauri:build
```

### 开发模式（Web 版）

```bash
npm install
npm start   # 浏览器自动打开 http://localhost:5173
```

## 🛠 技术栈

| 层级 | 技术 |
|------|------|
| 桌面框架 | Tauri v2 (Rust) |
| 前端 | React 19 + TypeScript + Tailwind CSS 4 |
| 密码学 | Web Crypto API + @noble/curves |
| 构建 | Vite 8 + esbuild |

## 📁 项目结构

```
password-generator/
├── src/                      # 前端源码
│   ├── utils/
│   │   ├── password.ts       # 密码生成逻辑
│   │   └── ssh-keygen.ts     # SSH 密钥生成（DER解析 + OpenSSH编码）
│   ├── hooks/
│   │   └── useSettings.ts    # 密码设置状态（localStorage 持久化）
│   ├── components/
│   │   ├── BatchSelector.tsx # 批量数量选择器
│   │   ├── PasswordList.tsx  # 密码列表（复制/强度/导出）
│   │   ├── Settings.tsx      # 密码设置面板
│   │   └── SSHKeyPanel.tsx   # SSH 密钥生成面板
│   ├── App.tsx               # 主应用（Tab 切换）
│   └── index.css             # Tailwind + 全局样式
├── src-tauri/                # Tauri 后端
│   ├── src/
│   │   ├── main.rs           # 桌面入口
│   │   └── lib.rs            # Tauri Builder
│   ├── Cargo.toml
│   ├── tauri.conf.json       # 窗口/构建/打包配置
│   └── icons/                # App 图标
└── package.json
```

## 📄 License

MIT
