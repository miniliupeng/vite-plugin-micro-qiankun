import type { ScriptTransformResult, MicroQiankunPluginOptions } from './types';
import type { Logger } from './logger';
import { ScriptTransformer } from './script-transformer';

/**
 * qiankun 兼容代码生成器
 */
export class CodeGenerator {
  private readonly options: MicroQiankunPluginOptions & { port: number };
  private readonly logger: Logger;
  private readonly transformer: ScriptTransformer;

  constructor(options: MicroQiankunPluginOptions & { port: number }, logger: Logger) {
    this.options = options;
    this.logger = logger;
    this.transformer = new ScriptTransformer(logger, options.port);
  }

  /**
   * 生成 qiankun 兼容的脚本
   */
  generateQiankunScript(scriptResult: ScriptTransformResult): string {
    const { name, debug = false } = this.options;
    const { externalScripts, inlineScripts, entryScript } = scriptResult;

    if (!entryScript) {
      this.logger.warn('No entry script found, skipping qiankun script generation');
      return '';
    }

    const inlineScriptExecution = this.transformer.generateInlineScriptExecution(inlineScripts, debug);
    const externalScriptImports = this.transformer.generateExternalScriptImports(externalScripts);
    const entryScriptImport = this.transformer.generateEntryScriptImport(entryScript);

    return `
        <script>
          ((global) => {
            ${debug ? `console.log('Setting up qiankun lifecycle functions for: ${name}');` : ''}
            let appModule = null;
            let isLoading = false;
            
            // 懒加载应用模块，带缓存和并发控制
            const ensureAppLoaded = async () => {
              if (appModule) return appModule;
              
              if (isLoading) {
                // 如果正在加载，等待加载完成
                while (isLoading) {
                  await new Promise(resolve => setTimeout(resolve, 10));
                }
                return appModule;
              }
              
              isLoading = true;
              try {
                ${debug ? `console.log('Loading micro app scripts...');` : ''}
                // 执行内联脚本
                ${inlineScriptExecution}
                
                // 并行加载所有外部依赖脚本
                ${externalScriptImports}
                
                ${debug ? `console.log('Loading main entry...');` : ''}
                // 加载主入口文件
                ${entryScriptImport}
                ${debug ? `console.log('App loaded:', appModule);` : ''}
                return appModule;
              } finally {
                isLoading = false;
              }
            };
            
            // 创建生命周期函数代理
            const createLifecycleProxy = (methodName) => {
              return async (...args) => {
                ${debug ? `console.log('${name}', methodName, args.length > 0 ? args : '');` : ''}
                const app = await ensureAppLoaded();
                const method = app[methodName];
                return method ? method.apply(app, args) : Promise.resolve();
              };
            };
            
            // 将生命周期函数挂载到全局对象
            global['${name}'] = {
              bootstrap: createLifecycleProxy('bootstrap'),
              mount: createLifecycleProxy('mount'),
              unmount: createLifecycleProxy('unmount'),
            };
            
            ${debug ? `console.log('Lifecycle functions mounted to global["${name}"]');` : ''}
          })(window);
        </script>
      `;
  }
}
