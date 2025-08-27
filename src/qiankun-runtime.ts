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
export const qiankunWindow: Window = (() => {
  if (typeof window === 'undefined') {
    // SSR环境下返回空对象
    return {} as Window;
  }
  // 优先使用qiankun的proxy，否则使用原始window
  return window.proxy || window;
})();

/**
 * 当前是否处于qiankun环境的标识
 * 类似于 window.__POWERED_BY_QIANKUN__ 的作用
 * 在模块加载时计算一次，避免重复检测
 */
export const isQiankunEnv: boolean = (() => {
  if (typeof window === 'undefined') {
    return false;
  }

  return !!(
    // qiankun官方标识
    qiankunWindow.__POWERED_BY_QIANKUN__ ||
    // 检查是否存在qiankun的全局函数
    qiankunWindow.__INJECTED_PUBLIC_PATH_BY_QIANKUN__ ||
    // 检查是否存在qiankun的proxy对象
    (window.proxy && window.proxy !== window)
  );
})();

// 默认导出
export default {
  isQiankunEnv,
  qiankunWindow
};
