import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535),
  DEEPSEEK_API_KEY: z.string().min(1, '缺少 DEEPSEEK_API_KEY'),
  DEEPSEEK_MODEL: z.string().min(1, '缺少 DEEPSEEK_MODEL'),
  ZHIHU_ACCESS_SECRET: z.string().min(1, '缺少 ZHIHU_ACCESS_SECRET'),
  DB_PATH: z.string().min(1, '缺少 DB_PATH'),
  CHROME_PATH: z.string().min(1, '缺少 CHROME_PATH'),
  CRAWL_CRON: z.string().min(1, '缺少 CRAWL_CRON'),
  PROXY_URL: z.string().url('PROXY_URL 格式不对，例如 http://127.0.0.1:7897'),
});

export type EnvConfig = z.infer<typeof envSchema>;

export function validateEnv(): EnvConfig {
  const result = envSchema.safeParse(process.env);

  if (!result.success) {
    console.error('\n❌ 环境变量校验失败，请检查 server/.env：');
    for (const issue of result.error.issues) {
      const key = issue.path.join('.');
      console.error(`  - ${key}: ${issue.message}`);
    }
    process.exit(1);
  }

  return result.data;
}