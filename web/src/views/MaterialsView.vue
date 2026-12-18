<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { fetchMaterialPool } from "../api/materials";
import type { MaterialFilterState, MaterialItem, MaterialPool } from "../types/view";
import { formatDateTime, formatRelative } from "../utils/date";
import EmptyState from "../components/common/EmptyState.vue";
import MaterialFilters from "../components/materials/MaterialFilters.vue";
import MaterialItemCard from "../components/materials/MaterialItemCard.vue";

const pool = ref<MaterialPool | null>(null);
const loading = ref(false);
const error = ref("");

const filters = ref<MaterialFilterState>({
  platform: "all",
  animeId: "all",
  sort: "heat",
  keyword: "",
});

const animeOptions = computed(() => {
  const map = new Map<number, string>();
  for (const item of pool.value?.items ?? []) {
    if (!map.has(item.animeId)) map.set(item.animeId, item.animeName);
  }
  return Array.from(map, ([id, name]) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name, "zh-CN"));
});

const filtered = computed<MaterialItem[]>(() => {
  const source = pool.value?.items ?? [];
  const keyword = filters.value.keyword.trim().toLowerCase();

  const result = source.filter((item) => {
    if (filters.value.platform !== "all" && item.platform !== filters.value.platform) return false;
    if (filters.value.animeId !== "all" && item.animeId !== filters.value.animeId) return false;
    if (
      keyword &&
      !`${item.animeName} ${item.title} ${item.text}`.toLowerCase().includes(keyword)
    ) {
      return false;
    }
    return true;
  });

  return result.sort((a, b) => {
    if (filters.value.sort === "score") {
      if (b.score !== a.score) return b.score - a.score;
    } else if (filters.value.sort === "comments") {
      if (b.commentCount !== a.commentCount) return b.commentCount - a.commentCount;
    } else if (b.heat !== a.heat) {
      return b.heat - a.heat;
    }
    return b.commentCount - a.commentCount;
  });
});

async function load() {
  loading.value = true;
  error.value = "";
  try {
    pool.value = await fetchMaterialPool();
  } catch (errorValue) {
    error.value = errorValue instanceof Error ? errorValue.message : "素材加载失败";
  } finally {
    loading.value = false;
  }
}

onMounted(load);
</script>

<template>
  <div class="materials container">
    <header class="hero">
      <div>
        <p class="eyebrow">Crawled Data</p>
        <h1>热点素材池</h1>
        <p class="lead">
          爬虫模块从 <b>Bangumi</b> 抓取番剧吐槽，从 <b>知乎</b> 抓取讨论文章，落库后作为洞察 Agent 的输入素材。
          数据按热度排序，可按平台、番剧与关键词筛选。
        </p>
      </div>
      <button type="button" class="btn" :disabled="loading" @click="load">
        <span :class="{ spin: loading }" aria-hidden="true">↻</span>
        {{ loading ? "刷新中" : "刷新素材" }}
      </button>
    </header>

    <section v-if="pool" class="stats">
      <div class="stat">
        <span class="stat-label">番剧</span>
        <b>{{ pool.stats.animeCount }}</b>
      </div>
      <div class="stat">
        <span class="stat-label">Bangumi 吐槽</span>
        <b>{{ pool.stats.teasingCount }}</b>
      </div>
      <div class="stat">
        <span class="stat-label">知乎文章</span>
        <b>{{ pool.stats.articleCount }}</b>
      </div>
      <div class="stat stat-wide">
        <span class="stat-label">素材库更新时间</span>
        <b class="time">{{ formatDateTime(pool.stats.latestAt) }}</b>
        <small>{{ formatRelative(pool.stats.latestAt) }}</small>
      </div>
    </section>

    <MaterialFilters
      v-model="filters"
      :anime-options="animeOptions"
      :result-count="filtered.length"
    />

    <p v-if="pool" class="heat-note">
      热度口径：番剧评分 × 10 + 知乎评论总数 ÷ 10 + 吐槽条数（近似指标，仅用于排序）。
      <span v-if="pool.partialFailures > 0" class="warn">
        有 {{ pool.partialFailures }} 部番剧的明细加载失败，已跳过。
      </span>
    </p>

    <div v-if="loading && !pool" class="grid">
      <div v-for="index in 6" :key="index" class="skeleton" />
    </div>

    <EmptyState
      v-else-if="error"
      icon="⚠"
      title="素材加载失败"
      :description="error + '（请确认后端已启动；素材路由挂在 /materiak）'"
    >
      <button type="button" class="btn" @click="load">重试</button>
    </EmptyState>

    <EmptyState
      v-else-if="filtered.length === 0"
      icon="⌕"
      title="没有匹配的素材"
      description="试试放宽筛选条件，或清空搜索关键词。"
    >
      <button
        type="button"
        class="btn"
        @click="filters = { platform: 'all', animeId: 'all', sort: 'heat', keyword: '' }"
      >
        重置筛选
      </button>
    </EmptyState>

    <div v-else class="grid">
      <MaterialItemCard v-for="item in filtered" :key="item.key" :item="item" />
    </div>

    <p v-if="pool && pool.items.length > 0" class="foot-note">
      注：后端未提供聚合接口，页面通过 <code>/anime</code> + 每部 <code>/teasing</code>、<code>/article</code>
      组合加载；文章链接未入库，故不提供原文跳转。
    </p>
  </div>
</template>

<style scoped>
.materials {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding-top: 34px;
  padding-bottom: 20px;
}

.hero {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 18px;
  flex-wrap: wrap;
}

.eyebrow {
  color: var(--accent);
  font-size: 10.5px;
  letter-spacing: 0.2em;
  text-transform: uppercase;
}

h1 {
  margin-top: 4px;
  font-size: 28px;
  letter-spacing: 0.02em;
}

.lead {
  max-width: 760px;
  margin-top: 8px;
  color: var(--text-dim);
  font-size: 13px;
  line-height: 1.85;
}

.lead b {
  color: var(--text);
}

.stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr)) minmax(220px, 1.4fr);
  gap: 10px;
}

.stat {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 14px 16px;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--panel);
}

.stat-label {
  color: var(--text-faint);
  font-size: 11px;
  letter-spacing: 0.06em;
}

.stat b {
  color: var(--text);
  font-family: var(--mono);
  font-size: 22px;
  font-weight: 700;
}

.stat b.time {
  font-size: 15px;
}

.stat small {
  color: var(--text-faint);
  font-size: 11px;
}

.heat-note {
  color: var(--text-faint);
  font-size: 11.5px;
  line-height: 1.7;
}

.warn {
  color: var(--warn);
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 12px;
}

.skeleton {
  height: 190px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: linear-gradient(100deg, var(--panel) 30%, var(--panel-2) 50%, var(--panel) 70%);
  background-size: 200% 100%;
  animation: shimmer 1.4s ease-in-out infinite;
}

@keyframes shimmer {
  to {
    background-position: -200% 0;
  }
}

.foot-note {
  margin-top: 6px;
  color: var(--text-faint);
  font-size: 11px;
  line-height: 1.7;
}

.foot-note code {
  color: var(--text-dim);
  font-family: var(--mono);
}

@media (max-width: 860px) {
  .stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 560px) {
  .stats {
    grid-template-columns: 1fr;
  }

  h1 {
    font-size: 23px;
  }
}
</style>
