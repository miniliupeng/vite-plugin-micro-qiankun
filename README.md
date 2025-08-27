# vite-plugin-micro-qiankun

专为 qiankun 微前端架构设计的 Vite 插件，为开发环境提供无缝集成。

## 🚀 核心特性

- ✅ **开发环境优化**：ES 模块动态转换，热重载支持
- ✅ **生命周期自动挂载**：无需手动处理 qiankun 生命周期函数
- ✅ **TypeScript 支持**：完整的类型定义
- ✅ **零配置使用**：极简配置即可使用

## 📦 安装

```bash
# 安装插件
npm install vite-plugin-micro-qiankun --save-dev
```

## 🛠️ 基础用法

### 微应用配置

`vite.config.ts`:
```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteMicroQiankunPlugin } from 'vite-plugin-micro-qiankun';

export default defineConfig({
  plugins: [
    react(),
    
    // qiankun 插件 - 极简配置
    viteMicroQiankunPlugin({
      name: 'my-micro-app', // 必须与主应用注册名称一致
      debug: true           // 可选：开启调试日志
    })
  ],
  
  server: {
    port: 7777,
    cors: true
  }
});
```

### 微应用入口文件

`src/main.tsx`:
```typescript
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import type { Root } from "react-dom/client";
import App from "./App";

let root: Root | null = null;

interface QiankunProps {
  container?: HTMLElement;
}

function render(props: QiankunProps) {
  const { container } = props;
  const dom = container
    ? container.querySelector("#root")
    : document.getElementById("root");

  if (!dom) return;

  root = createRoot(dom);
  root.render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}

// 导出 qiankun 生命周期函数
export async function bootstrap() {
  console.log("micro app bootstrapped");
}

export async function mount(props: QiankunProps) {
  render(props);
}

export async function unmount() {
  root?.unmount();
  root = null;
}

// 独立运行时的处理
if (!window.__POWERED_BY_QIANKUN__) {
  render({});
}
```

### 主应用集成

```typescript
import { registerMicroApps, start } from 'qiankun';

const microApps = [
  {
    name: 'my-micro-app',      // 与插件配置保持一致
    entry: '//localhost:7777', // 微应用开发服务器地址
    container: '#subapp-viewport',
    activeRule: '/micro-app',
  },
];

registerMicroApps(microApps);
start();
```

## ⚙️ 配置选项

| 选项 | 类型 | 默认值 | 描述 |
|------|------|--------|------|
| `name` | `string` | - | 微应用名称（必须与主应用注册名称一致） |
| `debug` | `boolean` | `false` | 是否启用调试日志 |
| `enable` | `boolean` | `true` | 是否启用插件 |

## 🔧 工作原理

### 开发环境
1. **端口自动检测**：从 Vite 配置中自动获取开发服务器端口
2. **ES 模块转换**：将静态 import 转换为动态 import
3. **生命周期注入**：自动将微应用生命周期函数挂载到全局对象
4. **热重载支持**：完美兼容 Vite 的热重载功能

## 📋 开发命令

```bash
# 启动开发环境
npm run dev
```

## 🎯 高级配置

### 多环境配置
```typescript
export default defineConfig(({ mode }) => {
  return {
    plugins: [
      react(),
      
      viteMicroQiankunPlugin({
        name: 'my-micro-app',
        debug: mode === 'development'
      })
    ],
    
    server: {
      port: mode === 'development' ? 7777 : 8888,
      cors: true
    }
  };
});
```

## 🐛 常见问题

### Q: 插件只支持开发环境吗？
A: 是的，当前版本专注于开发环境的最佳体验。

### Q: 支持 Vue 应用吗？
A: 支持！只需将 React 相关配置替换为 Vue 即可。

### Q: 如何确保生命周期函数正确挂载？
A: 插件会自动处理，确保在微应用的入口文件中正确导出 bootstrap、mount、unmount 函数即可。

## 📄 许可证

MIT License

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！