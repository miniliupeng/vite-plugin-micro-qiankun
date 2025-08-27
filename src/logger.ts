/**
 * 日志工具类
 */
export class Logger {
  private readonly debug: boolean;
  private readonly prefix: string = '[vite-plugin-micro-qiankun]';

  constructor(debug: boolean = false) {
    this.debug = debug;
  }

  /**
   * 输出调试日志
   */
  log(message: string, ...args: unknown[]): void {
    if (this.debug) {
      console.log(`${this.prefix} ${message}`, ...args);
    }
  }

  /**
   * 输出警告日志
   */
  warn(message: string, ...args: unknown[]): void {
    if (this.debug) {
      console.warn(`${this.prefix} ${message}`, ...args);
    }
  }

  /**
   * 输出错误日志
   */
  error(message: string, ...args: unknown[]): void {
    console.error(`${this.prefix} ${message}`, ...args);
  }
}
