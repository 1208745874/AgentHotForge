<script setup lang="ts">
import { computed } from "vue";
import type { SourceMaterial } from "../../types/api";
import { formatDate, formatDateTime } from "../../utils/date";
import EmptyState from "../common/EmptyState.vue";
import StatusPill from "../common/StatusPill.vue";

const props = withDefaults(
  defineProps<{
    sources?: SourceMaterial[];
    topic?: string;
    format?: string;
    createdAt?: string;
  }>(),
  {
    sources: () => [],
    topic: "",
    format: "",
    createdAt: "",
  },
);

const list = computed(() => props.sources ?? []);
const articleTotal = computed(() =>
  list.value.reduce((sum, source) => sum + source.article_titles.length, 0),
);
</script>

<template>
  <section class="trace panel">
    <header class="head">
      <div>
        <p class="eyebrow">可追溯性</p>
        <h2 class="title">素材溯源</h2>
      </div>
      <span class="count">{{ list.length }} 部番剧 · {{ articleTotal }} 篇文章</span>
    </header>

    <div v-if="topic || format" class="selection">
      <StatusPill v-if="topic" tone="cyan" :text="`选题：${topic}`" />
      <StatusPill v-if="format" tone="magenta" :text="`形式：${format}`" />
      <span v-if="createdAt" class="time">生成于 {{ formatDateTime(createdAt) }}</span>
    </div>

    <EmptyState
      v-if="list.length === 0"
      compact
      icon="⌖"
      title="暂无溯源信息"
      description="洞察 Agent 选定话题后，会在这里标注灵感来自哪部番剧的哪些文章。"
    />

    <ul v-else class="sources">
      <li v-for="(source, index) in list" :key="index" class="source">
        <div class="source-head">
          <span class="anime">{{ source.anime_name || "未知番剧" }}</span>
          <span class="date">{{ formatDate(source.anime_created_at) }} 采集</span>
        </div>
        <ul v-if="source.article_titles.length > 0" class="articles">
          <li v-for="(title, articleIndex) in source.article_titles" :key="articleIndex">
            {{ title }}
          </li>
        </ul>
        <p v-else class="no-article">本次未关联具体文章，仅使用番剧吐槽素材。</p>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.trace {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 20px 22px;
}

.head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}

.eyebrow {
  color: var(--text-faint);
  font-size: 10.5px;
  letter-spacing: 0.18em;
}

.title {
  margin-top: 2px;
  font-size: 16px;
}

.count {
  color: var(--text-faint);
  font-size: 11.5px;
}

.selection {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.time {
  color: var(--text-faint);
  font-size: 11.5px;
}

.sources {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.source {
  padding: 11px 13px;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: rgba(255, 255, 255, 0.02);
}

.source-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.anime {
  color: var(--accent);
  font-size: 13px;
  font-weight: 600;
}

.date {
  color: var(--text-faint);
  font-family: var(--mono);
  font-size: 10.5px;
}

.articles {
  margin: 6px 0 0;
  padding-left: 16px;
  color: var(--text-dim);
  font-size: 12.5px;
  line-height: 1.75;
}

.articles li + li {
  margin-top: 3px;
}

.no-article {
  margin-top: 5px;
  color: var(--text-faint);
  font-size: 12px;
}
</style>
