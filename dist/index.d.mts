import { Plugin } from 'vite';

/**
 * 插件配置选项
 */
interface MicroQiankunPluginOptions {
    /**
     * 微应用名称，需要与主应用中注册的名称一致
     */
    name: string;
    /**
     * 是否启用调试日志
     * @default false
     */
    debug?: boolean;
    /**
     * 是否启用插件
     * @default true
     */
    enable?: boolean;
}

/**
 * qiankun 运行时环境支持
 * 提供环境检测和代理window对象
 */
/**
 * 扩展全局Window接口，添加qiankun特定属性
 */
declare global {
    interface Window {
        __POWERED_BY_QIANKUN__?: boolean;
        __INJECTED_PUBLIC_PATH_BY_QIANKUN__?: string;
        proxy?: Window & Record<string, unknown>;
        [key: string]: unknown;
    }
}
/**
 * qiankun代理window对象
 * 优先使用qiankun提供的proxy，否则使用原始window
 */
declare const qiankunWindow: Window;
/**
 * 当前是否处于qiankun环境的标识
 * 类似于 window.__POWERED_BY_QIANKUN__ 的作用
 * 在模块加载时计算一次，避免重复检测
 */
declare const isQiankunEnv: boolean;

/**
 * Vite 插件：为 qiankun 微前端架构提供支持
 *
 * 功能：
 * - 开发环境：将 Vite 的 ES 模块脚本转换为 qiankun 可以理解的格式
 * - 自动挂载微应用的生命周期函数到全局对象
 *
 * @param options 插件配置选项
 * @returns Vite 插件对象
 */
declare function viteMicroQiankunPlugin(options: MicroQiankunPluginOptions): Plugin;

export { type MicroQiankunPluginOptions, viteMicroQiankunPlugin as default, isQiankunEnv, qiankunWindow, viteMicroQiankunPlugin };
