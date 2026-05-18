# 执行者 Focus Do

> 专注执行，对抗拖延。专为执行力差、容易拖延的人设计的任务管理工具。

[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)](https://react.dev/)
[![Tauri](https://img.shields.io/badge/Tauri-2-24C8DB?logo=tauri)](https://tauri.app/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?logo=tailwindcss)](https://tailwindcss.com/)

---

## 为什么做这个项目？

市面上不缺待办应用，但它们对"执行力差的人"并不友好：

- 任务列表越写越长，看完就更不想动
- 没有执行意图，列完计划就结束
- 没有反馈机制，坚持不下去
- 拖延了也没有反思，明天继续拖

**Focus Do 的设计哲学是：减少决策摩擦，增加执行推力。**

---

## 核心功能

### 1. 每日最多 3 个 MIT（Most Important Task）
强迫自己只做最重要的事，避免清单焦虑。

### 2. If-Then 执行意图
每个任务必须填写"如果...那么..."的执行意图。不是"我要运动"，而是"如果下午 6 点回到家，那么我就换上跑鞋下楼跑 20 分钟"。

### 3. 2 分钟启动器
害怕开始？一键生成一个 2 分钟的微小启动动作，打破拖延的惯性。

### 4. 能量标签
给任务打上"高能量/低能量"标签。状态好时做难的，状态差时做简单的——不因状态不好就彻底摆烂。

### 5. 微任务分解
把大任务拆解成 2-4 个可执行的小步骤，配合进度条，降低启动阻力。

### 6. 任务级番茄钟
每个任务自带 25 分钟专注计时器，全屏暗化遮罩，减少分心。

### 7. 诱惑捆绑
给任务设置完成后奖励，比如"完成这个任务后，我可以刷 15 分钟视频"。让多巴胺为执行力服务。

### 8. AI 智能规划
接入任意 OpenAI 兼容 API（Kimi、DeepSeek 等），根据你今天的状态和目标，AI 自动生成 1-3 个带执行意图的 MIT。

### 9. AI 晚间复盘
每天结束时，AI 分析你的完成率、失败原因分布，给出明天具体的改进建议。

### 10.  streak 与热量图
连续完成天数、14 天完成度热量图，可视化你的执行力变化。

### 11. Streak Freeze
每周一次"保护机会"，真的没完成时可以保护 streak 不中断——保护积极性，而不是惩罚人性。

### 12. 自定义失败原因
除了预设的 6 种失败原因（被干扰、动力不足、时间不够等），你可以添加自己的原因，让复盘更精准。

---

## 技术栈

| 层 | 技术 |
|---|---|
| 前端框架 | React 18 + TypeScript |
| 构建工具 | Vite |
| 样式 | Tailwind CSS v3 + Lucide React |
| 桌面端 | Tauri v2（Rust + 系统 WebView）|
| 数据存储 | LocalStorage（纯本地，无后端）|
| AI 接入 | OpenAI-compatible API |

---

## 安装使用

### 下载安装包

从 [Releases](https://github.com/ChouYih/focus-do/releases) 下载 `执行者 Focus Do_xxx_x64-setup.exe`，双击安装即可。

> 产物仅 **~3MB**（Tauri 打包），远小于 Electron 方案。

### 作为 PWA 使用

不需要安装任何软件：
1. 用 Chrome/Edge/Safari 打开应用
2. 点击地址栏"安装"图标
3. 即可像原生 App 一样使用

---

## 开发指南

### 环境要求

- [Node.js](https://nodejs.org/) 18+
- [Rust](https://www.rust-lang.org/tools/install)
- Visual Studio Build Tools（Windows C++ 编译环境）

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
# 同时启动前端 + Tauri 窗口
npm run tauri:dev
```

### 构建桌面应用

在 PowerShell 中执行（需要 MSVC 环境）：

```powershell
$env:HTTP_PROXY="http://127.0.0.1:1102"
$env:HTTPS_PROXY="http://127.0.0.1:1102"

# VS Build Tools 路径（根据实际安装版本调整）
$msvcBin = 'C:\Program Files (x86)\Microsoft Visual Studio\2022\BuildTools\VC\Tools\MSVC\14.44.35207\bin\Hostx64\x64'
$msvcLib = 'C:\Program Files (x86)\Microsoft Visual Studio\2022\BuildTools\VC\Tools\MSVC\14.44.35207\lib\x64'
$sdkLib = 'C:\Program Files (x86)\Windows Kits\10\Lib\10.0.26100.0\um\x64'
$ucrtLib = 'C:\Program Files (x86)\Windows Kits\10\Lib\10.0.26100.0\ucrt\x64'

$env:PATH = $msvcBin + ';' + $env:PATH
$env:LIB = $msvcLib + ';' + $sdkLib + ';' + $ucrtLib

npm run build
npx tauri build
```

构建产物：
- 可执行文件：`src-tauri\target\release\focus-do.exe`
- 安装包：`src-tauri\target\release\bundle\nsis\执行者 Focus Do_xxx_x64-setup.exe`

---

## AI 配置

首次使用时，进入"设置"页面配置你的 AI 接口：

| 字段 | 说明 |
|---|---|
| API Base URL | 如 `https://api.moonshot.cn/v1` |
| API Key | 你的密钥 |
| 模型 | 如 `moonshot-v1-8k`、`deepseek-chat` |

所有 API 调用均在本地浏览器/桌面端完成，**密钥只存储在本地**，不会上传到任何服务器。

---

## 数据隐私

- **无服务器**：没有后端，没有云端同步
- **纯本地存储**：所有数据保存在浏览器 LocalStorage 中
- **AI 直连**：API 请求直接从客户端发送到用户配置的 AI 服务商

---

## 项目结构

```
focus-app/
├── src/                    # React 前端源码
│   ├── components/         # 页面组件
│   ├── services/           # AI API 封装
│   ├── store.ts            # LocalStorage 数据层
│   ├── App.tsx             # 路由入口
│   └── main.tsx            # 应用挂载
├── src-tauri/              # Tauri Rust 后端
│   ├── src/main.rs         # 主进程入口
│   ├── Cargo.toml          # Rust 依赖
│   ├── tauri.conf.json     # Tauri 配置
│   └── icons/              # 应用图标
├── public/                 # PWA 图标与 manifest
├── index.html              # 应用入口 HTML
├── package.json            # npm 配置
├── vite.config.ts          # Vite 配置
├── tailwind.config.js      # Tailwind 配置
└── tsconfig.json           # TypeScript 配置
```

---

## 致谢

- [Tauri](https://tauri.app/) - 让桌面应用轻量化成为可能
- [React](https://react.dev/) - 声明式 UI 框架
- [Tailwind CSS](https://tailwindcss.com/) - 原子化 CSS
- [Lucide](https://lucide.dev/) - 优雅的图标库

---

## License

MIT

---

> **小步快跑，先做了再说。**
