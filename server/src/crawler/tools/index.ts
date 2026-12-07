//延时函数工具
export function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}