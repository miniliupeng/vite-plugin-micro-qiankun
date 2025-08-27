import type { Logger } from './logger';

/**
 * 脚本转换器
 */
export class ScriptTransformer {
  private readonly host: string;

  constructor(_logger: Logger, port: number) {
    this.host = port === 80 ? 'localhost' : `localhost:${port}`;
  }

  /**
   * 将静态 import 转换为动态 import
   */
  transformImports(script: string): string {
    return script
      // 处理命名导入: import { a, b } from "module"
      .replace(
        /import\s*\{([^}]+)\}\s*from\s*["']([^"']+)["'];?/g,
        `const { $1 } = await import("//${this.host}$2");`
      )
      // 处理默认导入: import React from "react"
      .replace(
        /import\s+(\w+)\s+from\s*["']([^"']+)["'];?/g,
        `const $1 = (await import("//${this.host}$2")).default;`
      )
      // 处理副作用导入: import "module"
      .replace(
        /import\s*["']([^"']+)["'];?/g,
        `await import("//${this.host}$1");`
      );
  }

  /**
   * 生成内联脚本执行代码
   */
  generateInlineScriptExecution(inlineScripts: string[], debug: boolean): string {
    return inlineScripts.map((script, index) => {
      const transformedScript = this.transformImports(script);
      
      return `
        await (async () => {
          try {
            ${debug ? `console.log('Executing inline script ${index + 1}...');` : ''}
            ${transformedScript}
          } catch (e) {
            ${debug ? `console.warn('Inline script ${index + 1} execution failed:', e);` : ''}
          }
        })();`;
    }).join('');
  }

  /**
   * 生成外部脚本导入代码
   */
  generateExternalScriptImports(externalScripts: string[]): string {
    const dependencies = externalScripts.slice(0, -1);
    
    if (dependencies.length === 0) {
      return '';
    }

    const importStatements = dependencies
      .map(script => `import("//${this.host}${script}")`)
      .join(', ');

    return `await Promise.all([${importStatements}]);`;
  }

  /**
   * 生成主入口脚本导入代码
   */
  generateEntryScriptImport(entryScript: string): string {
    return `appModule = await import("//${this.host}${entryScript}");`;
  }
}
