/**
 * 插件配置选项
 */
export interface MicroQiankunPluginOptions {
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
 * 脚本转换结果
 */
export interface ScriptTransformResult {
  /**
   * 外部脚本路径列表
   */
  externalScripts: string[];
  
  /**
   * 内联脚本内容列表
   */
  inlineScripts: string[];
  
  /**
   * 主入口脚本路径
   */
  entryScript: string;
}
