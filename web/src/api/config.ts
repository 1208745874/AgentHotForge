const trimTrailingSlash = (value: string) => value.replace(/\/+$/, "");

/**
 * 默认留空，走 vite.config.ts 的代理；构建部署时可用 VITE_API_BASE 直连后端。
 */
export const API_BASE = trimTrailingSlash(String(import.meta.env.VITE_API_BASE ?? "").trim());

export function apiUrl(path: string): string {
  return `${API_BASE}${path.startsWith("/") ? path : `/${path}`}`;
}

/**
 * 后端素材路由挂在 /material；早期版本曾误拼为 /materiak。
 * 这里保留两个候选前缀并在运行时探测（/material 优先），后端日后调整挂载点也无需改前端。
 */
export const MATERIAL_PREFIX_CANDIDATES: string[] = (() => {
  const custom = trimTrailingSlash(String(import.meta.env.VITE_MATERIAL_PREFIX ?? "").trim());
  if (custom) return [custom];
  return ["/material", "/materiak"];
})();

export function materialUrl(prefix: string, path: string): string {
  return `${API_BASE}${prefix}${path.startsWith("/") ? path : `/${path}`}`;
}
