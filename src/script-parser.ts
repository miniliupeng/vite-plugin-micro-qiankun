import type { ScriptTransformResult } from './types';
import type { Logger } from './logger';

/**
 * 脚本解析器
 */
export class ScriptParser {
  private readonly logger: Logger;

  constructor(logger: Logger) {
    this.logger = logger;
  }

  /**
   * 解析 HTML 中的模块脚本
   */
  parseScripts(html: string): ScriptTransformResult {
    // 匹配外部模块脚本
    const externalScriptRegex = /<script type="module" .*?src="(.*?)"><\/script>/g;
    // 匹配内联模块脚本
    const inlineScriptRegex = /<script type="module"[^>]*>([\s\S]*?)<\/script>/g;
    
    // 提取外部脚本的 src
    const externalScripts = Array.from(html.matchAll(externalScriptRegex))
      .map((match) => match[1]);
    
    // 提取内联脚本的内容
    const inlineScripts = Array.from(html.matchAll(inlineScriptRegex))
      .map((match) => match[1].trim())
      .filter(script => script.length > 0);
    
    const entryScript = externalScripts[externalScripts.length - 1] || '';
    
    this.logger.log('Found external scripts:', externalScripts);
    this.logger.log('Found inline scripts:', inlineScripts.length, 'scripts');
    this.logger.log('Entry script:', entryScript);

    return {
      externalScripts,
      inlineScripts,
      entryScript
    };
  }

  /**
   * 移除 HTML 中的所有模块脚本标签
   */
  removeScriptTags(html: string): string {
    const externalScriptRegex = /<script type="module" .*?src="(.*?)"><\/script>/g;
    const inlineScriptRegex = /<script type="module"[^>]*>[\s\S]*?<\/script>/g;
    
    let cleanHtml = html.replace(externalScriptRegex, '');
    cleanHtml = cleanHtml.replace(inlineScriptRegex, '');
    
    return cleanHtml;
  }
}
