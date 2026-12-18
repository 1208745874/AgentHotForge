import { MATERIAL_PREFIX_CANDIDATES, materialUrl } from "./config";
import { ApiError, requestJson } from "./http";
import type { Anime, ApiEnvelope, Article, Teasing } from "../types/api";
import type { MaterialItem, MaterialPool } from "../types/view";

let resolvedPrefix: string | null = null;
let resolving: Promise<string> | null = null;

export function resetMaterialPrefix(): void {
  resolvedPrefix = null;
  resolving = null;
}

/**
 * 素材路由前缀探测：优先 /materiak（后端现状），失败回退 /material。
 */
async function resolvePrefix(): Promise<string> {
  if (resolvedPrefix) return resolvedPrefix;
  if (resolving) return resolving;

  resolving = (async () => {
    let lastError: unknown = null;
    for (const prefix of MATERIAL_PREFIX_CANDIDATES) {
      try {
        await requestJson<ApiEnvelope<Anime[]>>(materialUrl(prefix, "/anime"), {}, 8000);
        resolvedPrefix = prefix;
        return prefix;
      } catch (error) {
        lastError = error;
      }
    }
    resolving = null;
    throw lastError instanceof ApiError
      ? lastError
      : new ApiError("素材接口不可用，请确认后端已启动", 0);
  })();

  return resolving;
}

/**
 * GET /teasing、/article 在服务端用 { ...array } 返回，JSON 里是 {"0":…,"1":…}。
 * 这里同时兼容数组与数字键对象。
 */
function toArray<T>(value: unknown): T[] {
  if (Array.isArray(value)) return value as T[];
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    const numericKeys = Object.keys(record)
      .filter((key) => /^\d+$/.test(key))
      .sort((a, b) => Number(a) - Number(b));
    if (numericKeys.length > 0) return numericKeys.map((key) => record[key] as T);
    return Object.values(record) as T[];
  }
  return [];
}

export async function fetchAnimeList(): Promise<Anime[]> {
  const prefix = await resolvePrefix();
  const response = await requestJson<ApiEnvelope<Anime[]>>(materialUrl(prefix, "/anime"), {}, 12000);
  return toArray<Anime>(response.data);
}

async function fetchTeasings(animeId: number): Promise<Teasing[]> {
  const prefix = await resolvePrefix();
  const response = await requestJson<ApiEnvelope<unknown>>(
    materialUrl(prefix, `/teasing/${animeId}`),
    {},
    12000,
  );
  return toArray<Teasing>(response.data);
}

async function fetchArticles(animeId: number): Promise<Article[]> {
  const prefix = await resolvePrefix();
  const response = await requestJson<ApiEnvelope<unknown>>(
    materialUrl(prefix, `/article/${animeId}`),
    {},
    12000,
  );
  return toArray<Article>(response.data);
}

/**
 * 热度口径（页面会展示说明）：
 *   Bangumi 评分 × 10 + 知乎评论总数 ÷ 10 + 吐槽条数
 * 吐槽条数用于体现素材丰度；评论数体现讨论热度。
 */
function computeHeat(score: number, commentTotal: number, teasingCount: number): number {
  const safeScore = Number.isFinite(score) ? score : 0;
  return Math.round((safeScore * 10 + commentTotal / 10 + teasingCount) * 10) / 10;
}

function toIso(value: unknown): string {
  return typeof value === "string" ? value : "";
}

export async function fetchMaterialPool(): Promise<MaterialPool> {
  const animeList = await fetchAnimeList();
  const settled = await Promise.allSettled(
    animeList.map(async (anime) => {
      const [teasings, articles] = await Promise.all([
        fetchTeasings(anime.id),
        fetchArticles(anime.id),
      ]);
      return { anime, teasings, articles };
    }),
  );

  const items: MaterialItem[] = [];
  let teasingCount = 0;
  let articleCount = 0;
  let partialFailures = 0;
  let latestAt = "";

  for (const result of settled) {
    if (result.status === "rejected") {
      partialFailures += 1;
      continue;
    }

    const { anime, teasings, articles } = result.value;
    const animeName = anime.name_cn || `番剧 #${anime.id}`;
    const createdAt = toIso(anime.created_at);
    if (createdAt && createdAt > latestAt) latestAt = createdAt;

    const commentTotal = articles.reduce<number>((sum, article) => {
      const count = Number(article.comment_count);
      return sum + (Number.isFinite(count) ? count : 0);
    }, 0);
    const heat = computeHeat(Number(anime.score), commentTotal, teasings.length);

    teasings.forEach((teasing, index) => {
      const text = String(teasing.content ?? "").trim();
      if (!text) return;
      teasingCount += 1;
      items.push({
        key: `bangumi-${anime.id}-${teasing.id ?? index}`,
        platform: "bangumi",
        animeId: anime.id,
        animeName,
        score: Number(anime.score) || 0,
        heat,
        createdAt,
        title: `${animeName} · Bangumi 吐槽`,
        text,
        commentCount: 0,
      });
    });

    articles.forEach((article, index) => {
      const text = String(article.content ?? "").trim();
      articleCount += 1;
      const commentCount = Number(article.comment_count);
      items.push({
        key: `zhihu-${anime.id}-${index}`,
        platform: "zhihu",
        animeId: anime.id,
        animeName,
        score: Number(anime.score) || 0,
        heat,
        createdAt,
        title: String(article.title ?? `${animeName} · 知乎文章`),
        text,
        commentCount: Number.isFinite(commentCount) ? commentCount : 0,
      });
    });
  }

  items.sort((a, b) => {
    if (b.heat !== a.heat) return b.heat - a.heat;
    if (a.animeName !== b.animeName) return a.animeName.localeCompare(b.animeName, "zh-CN");
    if (a.platform !== b.platform) return a.platform === "bangumi" ? -1 : 1;
    return b.commentCount - a.commentCount;
  });

  return {
    items,
    stats: {
      animeCount: animeList.length,
      teasingCount,
      articleCount,
      latestAt,
    },
    partialFailures,
    prefix: resolvedPrefix ?? "",
  };
}
