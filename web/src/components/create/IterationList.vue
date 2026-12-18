<script setup lang="ts">
import { computed, ref, watch } from "vue";
import type { IterationVersion } from "../../types/view";
import { formatDateTime } from "../../utils/date";
import CopyButton from "../common/CopyButton.vue";
import EmptyState from "../common/EmptyState.vue";
import MarkdownText from "../common/MarkdownText.vue";

const props = withDefaults(
  defineProps<{
    iterations?: IterationVersion[];
    createdAt?: string;
  }>(),
  {
    iterations: () => [],
    createdAt: "",
  },
);

const list = computed(() => props.iterations ?? []);
const latest = computed(() => Math.max(0, list.value.length - 1));
const openIndex = ref(latest.value);

watch(latest, (value) => {
  openIndex.value = value;
});

function toggle(index: number) {
  openIndex.value = openIndex.value === index ? -1 : index;
}

function scoreTone(score: number): string {
  if (score >= 90) return "great";
  if (score >= 75) return "good";
  if (score > 0) return "mid";
  return "none";
}
</script>

<template>
  <section class="iterations panel">
    <header class="head">
      <div>
        <p class="eyebrow">多轮迭代</p>
        <h2 class="title">创作版本记录</h2>
      </div>
      <span class="count">{{ list.length }} 版</span>
    </header>

    <EmptyState
      v-if="list.length === 0"
      compact
      icon="↻"
      title="暂无迭代记录"
      description="创作 Agent 每完成一版都会留下自评分与终稿；生成一次或查看历史记录即可看到。"
    />

    <ol v-else class="versions">
      <li v-for="(version, index) in list" :key="index" class="version" :class="{ open: openIndex === index }">
        <button type="button" class="version-head" @click="toggle(index)">
          <div class="version-left">
            <span class="v-label">V{{ version.version }}</span>
            <span class="score" :class="scoreTone(version.score)">
              {{ version.score > 0 ? `自评 ${version.score} 分` : "未评分" }}
            </span>
            <span v-if="version.source === 'live'" class="live-tag">实时</span>
          </div>
          <div class="version-right">
            <span v-if="index === list.length - 1" class="latest">最终版</span>
            <span class="chevron" aria-hidden="true">{{ openIndex === index ? "▴" : "▾" }}</span>
          </div>
        </button>

        <div v-if="openIndex === index" class="version-body">
          <p v-if="version.reason" class="reason">扣分原因：{{ version.reason }}</p>
          <MarkdownText class="draft" :content="version.content" :max-height="320" />
          <div class="version-foot">
            <span v-if="createdAt" class="time">{{ formatDateTime(createdAt) }}</span>
            <CopyButton :text="version.content" label="复制本版" compact />
          </div>
        </div>
      </li>
    </ol>
  </section>
</template>

<style scoped>
.iterations {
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
  font-family: var(--mono);
  font-size: 11.5px;
}

.versions {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.version {
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: rgba(255, 255, 255, 0.02);
  overflow: hidden;
}

.version.open {
  border-color: var(--border-strong);
  background: var(--panel-2);
}

.version-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  width: 100%;
  padding: 10px 12px;
  border: 0;
  background: transparent;
  cursor: pointer;
  text-align: left;
}

.version-left,
.version-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.v-label {
  color: var(--text);
  font-family: var(--mono);
  font-size: 12.5px;
  font-weight: 700;
}

.score {
  padding: 1px 8px;
  border-radius: 99px;
  border: 1px solid var(--border);
  color: var(--text-dim);
  font-size: 11px;
}

.score.great {
  color: var(--ok);
  border-color: rgba(56, 232, 160, 0.35);
  background: rgba(56, 232, 160, 0.09);
}

.score.good {
  color: var(--accent);
  border-color: rgba(0, 255, 204, 0.3);
  background: var(--accent-soft);
}

.score.mid {
  color: var(--warn);
  border-color: rgba(255, 191, 71, 0.3);
  background: rgba(255, 191, 71, 0.08);
}

.live-tag {
  color: var(--accent-2);
  font-size: 10.5px;
}

.latest {
  color: var(--accent);
  font-size: 10.5px;
}

.chevron {
  color: var(--text-faint);
  font-size: 10px;
}

.version-body {
  padding: 4px 12px 12px;
  border-top: 1px solid rgba(255, 255, 255, 0.05);
}

.reason {
  margin: 9px 0;
  color: var(--warn);
  font-size: 12px;
}

.draft {
  padding: 12px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--bg-soft);
  font-size: 13px;
}

.version-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 8px;
}

.time {
  color: var(--text-faint);
  font-size: 11px;
}
</style>
