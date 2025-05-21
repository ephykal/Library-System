import chalk from "chalk";

export class Logger {
  static info(message: string, ...args: any[]): void {
    console.log(
      chalk.blue(`[INFO] ${new Date().toLocaleString()}: ${message}`),
      ...args
    );
  }

  static warn(message: string, ...args: any[]): void {
    console.log(
      chalk.yellow(`[WARNING] ${new Date().toLocaleString()}: ${message}`),
      ...args
    );
  }

  static error(message: string, ...args: any[]): void {
    console.log(
      chalk.red(`[ERROR] ${new Date().toLocaleString()}: ${message}`),
      ...args
    );
  }
}
