import type { Plugin } from 'vite';
import type { MicroQiankunPluginOptions } from './types';
import { Logger } from './logger';
import { ScriptParser } from './script-parser';
import { CodeGenerator } from './code-generator';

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
export function viteMicroQiankunPlugin(options: MicroQiankunPluginOptions): Plugin {
  const { name, debug = false, enable = true } = options;

  // 如果插件被禁用，返回一个空的插件对象
  if (!enable) {
    return {
      name: 'vite-plugin-micro-qiankun',
      apply: 'serve'
    };
  }

  // 验证必需参数
  if (!name || typeof name !== 'string') {
    throw new Error('[vite-plugin-micro-qiankun] options.name is required and must be a string');
  }

  const logger = new Logger(debug);
  const scriptParser = new ScriptParser(logger);

  // 存储运行时信息
  let detectedPort = 5173; // Vite 默认端口

  return {
    name: 'vite-plugin-micro-qiankun',
    apply: 'serve',
    configResolved(config) {
      // 开发模式：检测端口
      detectedPort = config.server?.port || 5173;
      logger.log(`Development mode detected, port: ${detectedPort}`);
    },

    // HTML 转换
    transformIndexHtml(html) {
      logger.log('Transforming HTML for qiankun compatibility');

      try {
        // 解析脚本
        const scriptResult = scriptParser.parseScripts(html);

        if (scriptResult.externalScripts.length === 0 && scriptResult.inlineScripts.length === 0) {
          logger.log('No module scripts found, skipping transformation');
          return html;
        }

        // 移除原始脚本标签
        const cleanHtml = scriptParser.removeScriptTags(html);

        // 生成 qiankun 兼容脚本
        const optionsWithPort = { ...options, port: detectedPort };
        const codeGenerator = new CodeGenerator(optionsWithPort, logger);
        const qiankunScript = codeGenerator.generateQiankunScript(scriptResult);

        if (!qiankunScript) {
          logger.warn('Failed to generate qiankun script');
          return html;
        }

        const result = cleanHtml + qiankunScript;
        logger.log('HTML transformation completed successfully');

        return result;
      } catch (error) {
        logger.error('HTML transformation failed:', error);
        // 返回原始 HTML，避免构建失败
        return html;
      }
    }
  };
}

// 默认导出
export default viteMicroQiankunPlugin;

// 导出类型
export type { MicroQiankunPluginOptions } from './types';

// 导出运行时功能
export { isQiankunEnv, qiankunWindow } from './qiankun-runtime';
