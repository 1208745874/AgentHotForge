<script setup lang="ts">
import { computed } from "vue";
import type { CreativeRecord } from "../../types/view";
import { formatDateTime } from "../../utils/date";
import CopyButton from "../common/CopyButton.vue";
import ExportMenu from "../common/ExportMenu.vue";
import EmptyState from "../common/EmptyState.vue";
import MarkdownText from "../common/MarkdownText.vue";

const props = defineProps<{ record: CreativeRecord | null }>();

const content = computed(() => props.record?.finalContent ?? "");
const charCount = computed(() => content.value.replace(/\s/g, "").length);
const bestScore = computed(() => {
  const scores = (props.record?.iterations ?? []).map((item) => item.score).filter(Boolean);
  return scores.length > 0 ? Math.max(...scores) : 0;
});
</script>

<template>
  <section class="output panel">
    <header class="head">
      <div class="head-main">
        <p class="eyebrow">创意产出</p>
        <h2 class="title">最终成品</h2>
      </div>
      <div v-if="record" class="actions">
        <CopyButton :text="content" label="复制成品" />
        <ExportMenu :record="record" />
      </div>
    </header>

    <template v-if="record">
      <div class="meta">
        <span class="topic">{{ record.topic || "未命名创意" }}</span>
        <span v-if="record.format" class="tag tag-magenta">{{ record.format }}</span>
        <span class="time">{{ formatDateTime(record.createdAt) }}</span>
      </div>

      <div class="stats">
        <span><b>{{ charCount }}</b> 字</span>
        <span><b>{{ record.iterations.length }}</b> 版迭代</span>
        <span v-if="bestScore"><b>{{ bestScore }}</b> 最高自评</span>
        <span><b>{{ record.sources.length }}</b> 部溯源番剧</span>
      </div>

      <MarkdownText v-if="content" :content="content" :max-height="520" class="content" />
      <EmptyState
        v-else
        compact
        icon="✎"
        title="终稿还没生成"
        description="创作 Agent 完成自评与迭代后，成品会出现在这里。"
      />

      <footer class="foot">
        <span>支持一键复制，或从右上角导出 Markdown / 分镜表 / 抖音脚本等格式。</span>
      </footer>
    </template>

    <EmptyState
      v-else
      icon="✦"
      title="还没有创意产出"
      description="点击左上角「开始创作」，编排器会依次调度洞察、策划、创作三个 Agent。"
    />
  </section>
</template>

<style scoped>
.output {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 20px 22px;
}

.head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.eyebrow {
  color: var(--text-faint);
  font-size: 10.5px;
  letter-spacing: 0.18em;
}

.title {
  margin-top: 2px;
  font-size: 17px;
}

.actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 9px;
}

.topic {
  color: var(--accent);
  font-size: 15px;
  font-weight: 650;
}

.time {
  color: var(--text-faint);
  font-size: 11.5px;
}

.stats {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  padding: 10px 12px;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: rgba(255, 255, 255, 0.02);
  color: var(--text-faint);
  font-size: 11.5px;
}

.stats b {
  color: var(--text);
  font-family: var(--mono);
  font-size: 13px;
}

.content {
  padding: 16px 18px;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--bg-soft);
  font-size: 13.5px;
}

.foot {
  color: var(--text-faint);
  font-size: 11.5px;
}
</style>
