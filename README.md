# 趣味投篮挑战 (Fun Basketball Challenge)

## 1. 项目介绍 (Project Introduction)

本项目是一个基于 **React + TypeScript + Vite** 开发的互动网页游戏。玩家通过鼠标控制投篮的角度和力度，挑战将篮球投入随机出现的篮筐中。游戏结合了物理引擎模拟（重力、碰撞检测）和现代前端技术栈，提供流畅的动画效果和响应式交互体验。

### 核心玩法
- **蓄力机制**：长按鼠标左键进行蓄力，蓄力条实时反馈当前力度，松开即可发射。
- **精准瞄准**：移动鼠标调整投射角度，辅助线帮助预判轨迹。
- **动态难度**：每次得分后，篮筐位置随机刷新，持续挑战玩家的判断力。
- **物理模拟**：内置简易物理引擎，模拟重力加速度和抛物线运动轨迹。

## 2. 技术架构 (Technical Architecture)

本项目采用现代前端工程化架构，确保代码的可维护性和高性能渲染。

### 2.1 技术栈概览
- **核心框架**: React 18 (Hooks) + TypeScript
- **构建工具**: Vite (极速冷启动与热更新)
- **样式方案**: Tailwind CSS v4 (原子化 CSS，响应式布局)
- **图形渲染**: HTML5 Canvas API (高性能 2D 绘图)
- **运行环境**: Node.js / Docker

### 2.2 核心模块设计
- **游戏循环 (Game Loop)**: 使用 `requestAnimationFrame` 实现 60FPS 的平滑动画循环，负责每一帧的清空画布、状态更新（位置、速度）和重绘。
- **状态管理**: 
  - 使用 `useRef` 管理高频变化的动画状态（如球的位置、速度、鼠标坐标），避免 React 重渲染带来的性能开销。
  - 使用 `useState` 管理 UI 状态（如分数），确保界面与数据同步。
- **物理引擎**: 
  - 实现了基础的向量运动计算（速度分解为 X/Y 轴分量）。
  - 模拟重力效果（垂直方向速度随时间增加）。
  - 边界碰撞检测（球体与 Canvas 边界、球体与篮筐矩形的 AABB 碰撞检测）。

### 2.3 部署架构
- **容器化**: 项目根目录包含 `Dockerfile` 和 `docker-compose.yml`，支持一键容器化部署。
- **静态服务**: 容器内部使用 `serve` 模块托管构建后的静态资源 (`dist` 目录)，默认暴露 3000 端口。

## 3. 项目结构 (Project Structure)

```
.
├── docker-compose.yml      # Docker 编排文件
├── Dockerfile              # Docker 构建文件
├── README.md               # 项目说明文档
└── frontend/               # 前端源代码目录
    ├── index.html          # 入口 HTML 文件
    ├── package.json        # 项目依赖配置
    ├── postcss.config.js   # PostCSS 配置 (Tailwind CSS)
    ├── tailwind.config.js  # Tailwind CSS 配置
    ├── tsconfig.json       # TypeScript 配置
    ├── vite.config.ts      # Vite 构建配置
    ├── public/             # 静态资源目录
    └── src/                # 源码目录
        ├── main.tsx        # React 入口文件
        ├── index.css       # 全局样式 (引入 Tailwind)
        ├── App.tsx         # 根组件
        └── pages/          # 页面组件目录
            └── index.tsx   # 游戏核心逻辑组件
```

## 4. 启动指南

### 方式一：使用 Docker 启动（推荐）

本项目已配置 Docker 环境，可一键启动。

```bash
docker-compose up -d --build
```

### 方式二：使用 npm 本地启动

如果你想在本地开发或运行，请按照以下步骤操作：

1. **安装依赖**：
   进入 `frontend` 目录并安装项目依赖。
   ```bash
   cd frontend
   npm install
   ```

2. **启动项目**：
   运行开发服务器。
   ```bash
   npm run dev
   ```

## 5. 配置说明 (Configuration)

- **端口配置**：项目默认运行在 **3000** 端口。
- **访问地址**：启动成功后，请在浏览器访问 **http://localhost:3000**。
