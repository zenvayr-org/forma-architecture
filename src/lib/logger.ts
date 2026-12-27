import "server-only";
export const logger = {
  info: (msg: string, meta?: Record<string, unknown>) => console.info(`[forma] ${msg}`, meta ?? ""),
  warn: (msg: string, meta?: Record<string, unknown>) => console.warn(`[forma] ${msg}`, meta ?? ""),
  error: (msg: string, meta?: Record<string, unknown>) => console.error(`[forma] ${msg}`, meta ?? ""),
};
