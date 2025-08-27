"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  default: () => index_default,
  isQiankunEnv: () => isQiankunEnv,
  qiankunWindow: () => qiankunWindow,
  viteMicroQiankunPlugin: () => viteMicroQiankunPlugin
});
module.exports = __toCommonJS(index_exports);

// src/logger.ts
var Logger = class {
  debug;
  prefix = "[vite-plugin-micro-qiankun]";
  constructor(debug = false) {
    this.debug = debug;
  }
  /**
   * 输出调试日志
   */
  log(message, ...args) {
    if (this.debug) {
      console.log(`${this.prefix} ${message}`, ...args);
    }
  }
  /**
   * 输出警告日志
   */
  warn(message, ...args) {
    if (this.debug) {
      console.warn(`${this.prefix} ${message}`, ...args);
    }
  }
  /**
   * 输出错误日志
   */
  error(message, ...args) {
    console.error(`${this.prefix} ${message}`, ...args);
  }
};

// src/script-parser.ts
var ScriptParser = class {
  logger;
  constructor(logger) {
    this.logger = logger;
  }
  /**
   * 解析 HTML 中的模块脚本
   */
  parseScripts(html) {
    const externalScriptRegex = /<script type="module" .*?src="(.*?)"><\/script>/g;
    const inlineScriptRegex = /<script type="module"[^>]*>([\s\S]*?)<\/script>/g;
    const externalScripts = Array.from(html.matchAll(externalScriptRegex)).map((match) => match[1]);
    const inlineScripts = Array.from(html.matchAll(inlineScriptRegex)).map((match) => match[1].trim()).filter((script) => script.length > 0);
    const entryScript = externalScripts[externalScripts.length - 1] || "";
    this.logger.log("Found external scripts:", externalScripts);
    this.logger.log("Found inline scripts:", inlineScripts.length, "scripts");
    this.logger.log("Entry script:", entryScript);
    return {
      externalScripts,
      inlineScripts,
      entryScript
    };
  }
  /**
   * 移除 HTML 中的所有模块脚本标签
   */
  removeScriptTags(html) {
    const externalScriptRegex = /<script type="module" .*?src="(.*?)"><\/script>/g;
    const inlineScriptRegex = /<script type="module"[^>]*>[\s\S]*?<\/script>/g;
    let cleanHtml = html.replace(externalScriptRegex, "");
    cleanHtml = cleanHtml.replace(inlineScriptRegex, "");
    return cleanHtml;
  }
};

// src/script-transformer.ts
var ScriptTransformer = class {
  host;
  constructor(_logger, port) {
    this.host = port === 80 ? "localhost" : `localhost:${port}`;
  }
  /**
   * 将静态 import 转换为动态 import
   */
  transformImports(script) {
    return script.replace(
      /import\s*\{([^}]+)\}\s*from\s*["']([^"']+)["'];?/g,
      `const { $1 } = await import("//${this.host}$2");`
    ).replace(
      /import\s+(\w+)\s+from\s*["']([^"']+)["'];?/g,
      `const $1 = (await import("//${this.host}$2")).default;`
    ).replace(
      /import\s*["']([^"']+)["'];?/g,
      `await import("//${this.host}$1");`
    );
  }
  /**
   * 生成内联脚本执行代码
   */
  generateInlineScriptExecution(inlineScripts, debug) {
    return inlineScripts.map((script, index) => {
      const transformedScript = this.transformImports(script);
      return `
        await (async () => {
          try {
            ${debug ? `console.log('Executing inline script ${index + 1}...');` : ""}
            ${transformedScript}
          } catch (e) {
            ${debug ? `console.warn('Inline script ${index + 1} execution failed:', e);` : ""}
          }
        })();`;
    }).join("");
  }
  /**
   * 生成外部脚本导入代码
   */
  generateExternalScriptImports(externalScripts) {
    const dependencies = externalScripts.slice(0, -1);
    if (dependencies.length === 0) {
      return "";
    }
    const importStatements = dependencies.map((script) => `import("//${this.host}${script}")`).join(", ");
    return `await Promise.all([${importStatements}]);`;
  }
  /**
   * 生成主入口脚本导入代码
   */
  generateEntryScriptImport(entryScript) {
    return `appModule = await import("//${this.host}${entryScript}");`;
  }
};

// src/code-generator.ts
var CodeGenerator = class {
  options;
  logger;
  transformer;
  constructor(options, logger) {
    this.options = options;
    this.logger = logger;
    this.transformer = new ScriptTransformer(logger, options.port);
  }
  /**
   * 生成 qiankun 兼容的脚本
   */
  generateQiankunScript(scriptResult) {
    const { name, debug = false } = this.options;
    const { externalScripts, inlineScripts, entryScript } = scriptResult;
    if (!entryScript) {
      this.logger.warn("No entry script found, skipping qiankun script generation");
      return "";
    }
    const inlineScriptExecution = this.transformer.generateInlineScriptExecution(inlineScripts, debug);
    const externalScriptImports = this.transformer.generateExternalScriptImports(externalScripts);
    const entryScriptImport = this.transformer.generateEntryScriptImport(entryScript);
    return `
        <script>
          ((global) => {
            ${debug ? `console.log('Setting up qiankun lifecycle functions for: ${name}');` : ""}
            let appModule = null;
            let isLoading = false;
            
            // \u61D2\u52A0\u8F7D\u5E94\u7528\u6A21\u5757\uFF0C\u5E26\u7F13\u5B58\u548C\u5E76\u53D1\u63A7\u5236
            const ensureAppLoaded = async () => {
              if (appModule) return appModule;
              
              if (isLoading) {
                // \u5982\u679C\u6B63\u5728\u52A0\u8F7D\uFF0C\u7B49\u5F85\u52A0\u8F7D\u5B8C\u6210
                while (isLoading) {
                  await new Promise(resolve => setTimeout(resolve, 10));
                }
                return appModule;
              }
              
              isLoading = true;
              try {
                ${debug ? `console.log('Loading micro app scripts...');` : ""}
                // \u6267\u884C\u5185\u8054\u811A\u672C
                ${inlineScriptExecution}
                
                // \u5E76\u884C\u52A0\u8F7D\u6240\u6709\u5916\u90E8\u4F9D\u8D56\u811A\u672C
                ${externalScriptImports}
                
                ${debug ? `console.log('Loading main entry...');` : ""}
                // \u52A0\u8F7D\u4E3B\u5165\u53E3\u6587\u4EF6
                ${entryScriptImport}
                ${debug ? `console.log('App loaded:', appModule);` : ""}
                return appModule;
              } finally {
                isLoading = false;
              }
            };
            
            // \u521B\u5EFA\u751F\u547D\u5468\u671F\u51FD\u6570\u4EE3\u7406
            const createLifecycleProxy = (methodName) => {
              return async (...args) => {
                ${debug ? `console.log('${name}', methodName, args.length > 0 ? args : '');` : ""}
                const app = await ensureAppLoaded();
                const method = app[methodName];
                return method ? method.apply(app, args) : Promise.resolve();
              };
            };
            
            // \u5C06\u751F\u547D\u5468\u671F\u51FD\u6570\u6302\u8F7D\u5230\u5168\u5C40\u5BF9\u8C61
            global['${name}'] = {
              bootstrap: createLifecycleProxy('bootstrap'),
              mount: createLifecycleProxy('mount'),
              unmount: createLifecycleProxy('unmount'),
            };
            
            ${debug ? `console.log('Lifecycle functions mounted to global["${name}"]');` : ""}
          })(window);
        </script>
      `;
  }
};

// src/qiankun-runtime.ts
var qiankunWindow = (() => {
  if (typeof window === "undefined") {
    return {};
  }
  return window.proxy || window;
})();
var isQiankunEnv = (() => {
  if (typeof window === "undefined") {
    return false;
  }
  return !!// qiankun官方标识
  (qiankunWindow.__POWERED_BY_QIANKUN__ || // 检查是否存在qiankun的全局函数
  qiankunWindow.__INJECTED_PUBLIC_PATH_BY_QIANKUN__ || // 检查是否存在qiankun的proxy对象
  window.proxy && window.proxy !== window);
})();

// src/index.ts
function viteMicroQiankunPlugin(options) {
  const { name, debug = false, enable = true } = options;
  if (!enable) {
    return {
      name: "vite-plugin-micro-qiankun",
      apply: "serve"
    };
  }
  if (!name || typeof name !== "string") {
    throw new Error("[vite-plugin-micro-qiankun] options.name is required and must be a string");
  }
  const logger = new Logger(debug);
  const scriptParser = new ScriptParser(logger);
  let detectedPort = 5173;
  return {
    name: "vite-plugin-micro-qiankun",
    apply: "serve",
    configResolved(config) {
      detectedPort = config.server?.port || 5173;
      logger.log(`Development mode detected, port: ${detectedPort}`);
    },
    // HTML 转换
    transformIndexHtml(html) {
      logger.log("Transforming HTML for qiankun compatibility");
      try {
        const scriptResult = scriptParser.parseScripts(html);
        if (scriptResult.externalScripts.length === 0 && scriptResult.inlineScripts.length === 0) {
          logger.log("No module scripts found, skipping transformation");
          return html;
        }
        const cleanHtml = scriptParser.removeScriptTags(html);
        const optionsWithPort = { ...options, port: detectedPort };
        const codeGenerator = new CodeGenerator(optionsWithPort, logger);
        const qiankunScript = codeGenerator.generateQiankunScript(scriptResult);
        if (!qiankunScript) {
          logger.warn("Failed to generate qiankun script");
          return html;
        }
        const result = cleanHtml + qiankunScript;
        logger.log("HTML transformation completed successfully");
        return result;
      } catch (error) {
        logger.error("HTML transformation failed:", error);
        return html;
      }
    }
  };
}
var index_default = viteMicroQiankunPlugin;
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  isQiankunEnv,
  qiankunWindow,
  viteMicroQiankunPlugin
});
