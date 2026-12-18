<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { fetchRunList } from "../api/agent";
import type { RunSummary } from "../types/api";
import type { HistoryFilterState } from "../types/view";
import { formatDateTime, formatRelative, toTimestamp } from "../utils/date";
import EmptyState from "../components/common/EmptyState.vue";
import HistoryCard from "../components/history/HistoryCard.vue";
import HistoryDetailModal from "../components/history/HistoryDetailModal.vue";
import HistoryFilters from "../components/history/HistoryFilters.vue";

const runs = ref<RunSummary[]>([]);
const loading = ref(false);
const error = ref("");
const selectedRunId = ref<string | null>(null);

const filters = ref<HistoryFilterState>({
  keyword: "",
  format: "all",
  range: "all",
});

const formats = computed(() => {
  const set = new Set<string>();
  for (const run of runs.value) {
    if (run.format) set.add(run.format);
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b, "zh-CN"));
});

const filtered = computed(() => {
  const keyword = filters.value.keyword.trim().toLowerCase();
  const days = filters.value.range === "7d" ? 7 : filters.value.range === "30d" ? 30 : filters.value.range === "90d" ? 90 : 0;
  const threshold = days > 0 ? Date.now() - days * 24 * 60 * 60 * 1000 : 0;

  return runs.value
    .filter((run) => {
      if (filters.value.format !== "all" && run.format !== filters.value.format) return false;
      if (keyword && !String(run.topic ?? "").toLowerCase().includes(keyword)) return false;
      if (threshold > 0 && toTimestamp(run.created_at) < threshold) return false;
      return true;
    })
    .slice()
    .sort((a, b) => toTimestamp(b.created_at) - toTimestamp(a.created_at));
});

const latest = computed(() => {
  const sorted = runs.value.slice().sort((a, b) => toTimestamp(b.created_at) - toTimestamp(a.created_at));
  return sorted[0]?.created_at ?? "";
});

async function load() {
  loading.value = true;
  error.value = "";
  try {
    runs.value = await fetchRunList();
  } catch (errorValue) {
    error.value = errorValue instanceof Error ? errorValue.message : "历史记录加载失败";
  } finally {
    loading.value = false;
  }
}

function openRun(runId: string) {
  selectedRunId.value = runId;
}

onMounted(load);
</script>

<template>
  <div class="history container">
    <header class="hero">
      <div>
        <p class="eyebrow">Archive</p>
        <h1>历史档案</h1>
        <p class="lead">
          所有落库的创意方案都在这里：可按话题、内容形式与时间筛选，查看终稿、迭代记录、Agent 对话回放、工具调用与素材溯源。
        </p>
      </div>
      <button type="button" class="btn" :disabled="loading" @click="load">
        <span :class="{ spin: loading }" aria-hidden="true">↻</span>
        {{ loading ? "刷新中" : "刷新列表" }}
      </button>
    </header>

    <section class="stats">
      <div class="stat">
        <span>归档记录</span>
        <b>{{ runs.length }}</b>
      </div>
      <div class="stat">
        <span>内容形式</span>
        <b>{{ formats.length }}</b>
      </div>
      <div class="stat stat-wide">
        <span>最近一次生成</span>
        <b class="time">{{ latest ? formatDateTime(latest) : "—" }}</b>
        <small>{{ latest ? formatRelative(latest) : "还没有生成记录" }}</small>
      </div>
    </section>

    <HistoryFilters v-model="filters" :formats="formats" :result-count="filtered.length" />

    <div v-if="loading && runs.length === 0" class="grid">
      <div v-for="index in 6" :key="index" class="skeleton" />
    </div>

    <EmptyState
      v-else-if="error"
      icon="⚠"
      title="历史记录加载失败"
      :description="error + '（请确认后端已启动）'"
    >
      <button type="button" class="btn" @click="load">重试</button>
    </EmptyState>

    <EmptyState
      v-else-if="filtered.length === 0"
      :icon="runs.length === 0 ? '▤' : '⌕'"
      :title="runs.length === 0 ? '还没有历史记录' : '没有匹配的记录'"
      :description="
        runs.length === 0
          ? '去创意工坊生成第一份方案，完成后会自动归档到这里。'
          : '试试调整话题关键词、内容形式或时间范围。'
      "
    >
      <button
        v-if="runs.length > 0"
        type="button"
        class="btn"
        @click="filters = { keyword: '', format: 'all', range: 'all' }"
      >
        重置筛选
      </button>
      <RouterLink v-else to="/" class="btn btn-primary">去创作</RouterLink>
    </EmptyState>

    <div v-else class="grid">
      <HistoryCard v-for="run in filtered" :key="run.id" :run="run" @open="openRun" />
    </div>

    <p class="foot-note">
      注：后端列表接口只返回 id / 话题 / 形式 / 时间，筛选与排序均在前端完成；详情在打开时按需加载。
    </p>

    <HistoryDetailModal
      v-if="selectedRunId"
      :key="selectedRunId"
      :run-id="selectedRunId"
      @close="selectedRunId = null"
    />
  </div>
</template>

<style scoped>
.history {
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
}

.lead {
  max-width: 780px;
  margin-top: 8px;
  color: var(--text-dim);
  font-size: 13px;
  line-height: 1.85;
}

.stats {
  display: grid;
  grid-template-columns: 150px 150px minmax(220px, 1fr);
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

.stat span {
  color: var(--text-faint);
  font-size: 11px;
  letter-spacing: 0.06em;
}

.stat b {
  color: var(--text);
  font-family: var(--mono);
  font-size: 22px;
}

.stat b.time {
  font-size: 15px;
}

.stat small {
  color: var(--text-faint);
  font-size: 11px;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 12px;
}

.skeleton {
  height: 150px;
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
  color: var(--text-faint);
  font-size: 11px;
  line-height: 1.7;
}

@media (max-width: 700px) {
  .stats {
    grid-template-columns: 1fr 1fr;
  }

  .stat-wide {
    grid-column: span 2;
  }

  h1 {
    font-size: 23px;
  }
}
</style>
