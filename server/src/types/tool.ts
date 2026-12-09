// types/tool.ts
export interface ToolResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}