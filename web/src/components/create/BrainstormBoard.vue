<script setup lang="ts">
import { computed } from "vue";
import type { BrainstormItem } from "../../types/api";
import { agentTone } from "../../utils/logs";
import { formatTime } from "../../utils/date";
import EmptyState from "../common/EmptyState.vue";

const props = withDefaults(
  defineProps<{
    items?: BrainstormItem[];
    maxHeight?: number;
  }>(),
  {
    items: () => [],
    maxHeight: 340,
  },
);

const list = computed(() => props.items ?? []);
</script>

<template>
  <section class="brainstorm panel">
    <header class="head">
      <div>
        <p class="eyebrow">决策过程</p>
        <h2 class="title">Agent 思考流</h2>
      </div>
      <span class="count">{{ list.length }} 条</span>
    </header>

    <EmptyState
      v-if="list.length === 0"
      compact
      icon="⌁"
      title="还没有思考记录"
      description="生成开始后，这里会实时出现三个 Agent 的关键决策与自评。"
    />

    <ol v-else class="thoughts" :style="{ maxHeight: `${maxHeight}px` }">
      <li v-for="(item, index) in list" :key="index" class="thought" :class="agentTone(item.agent)">
        <div class="thought-head">
          <span class="agent">{{ item.agent }}</span>
          <span class="time mono">{{ formatTime(item.timestamp) }}</span>
        </div>
        <p class="content">{{ item.thought }}</p>
      </li>
    </ol>
  </section>
</template>

<style scoped>
.brainstorm {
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

.thoughts {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin: 0;
  padding: 2px 4px 2px 0;
  list-style: none;
  overflow-y: auto;
}

.thought {
  padding: 10px 12px;
  border: 1px solid var(--border);
  border-left: 2px solid var(--border-strong);
  border-radius: var(--radius-sm);
  background: rgba(255, 255, 255, 0.02);
}

.thought.cyan {
  border-left-color: var(--accent);
}

.thought.magenta {
  border-left-color: var(--accent-2);
}

.thought.blue {
  border-left-color: var(--accent-3);
}

.thought-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 4px;
}

.agent {
  color: var(--text-dim);
  font-size: 11.5px;
  font-weight: 600;
}

.thought.cyan .agent {
  color: var(--accent);
}

.thought.magenta .agent {
  color: var(--accent-2);
}

.thought.blue .agent {
  color: var(--accent-3);
}

.time {
  color: var(--text-faint);
  font-size: 10.5px;
}

.content {
  color: var(--text);
  font-size: 13px;
  line-height: 1.75;
  white-space: pre-wrap;
  word-break: break-word;
}
</style>
