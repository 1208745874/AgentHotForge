<script setup lang="ts">
import type { RunSummary } from "../../types/api";
import { formatDateTime, formatRelative } from "../../utils/date";
import { truncate } from "../../utils/text";

const props = defineProps<{ run: RunSummary }>();
const emit = defineEmits<{ (event: "open", runId: string): void }>();

function open() {
  emit("open", props.run.id);
}
</script>

<template>
  <article class="card" tabindex="0" role="button" @click="open" @keydown.enter="open" @keydown.space.prevent="open">
    <header class="head">
      <span class="format">{{ run.format || "未标注形式" }}</span>
      <span class="time" :title="formatDateTime(run.created_at)">{{ formatRelative(run.created_at) }}</span>
    </header>

    <h3 class="topic" :title="run.topic">{{ truncate(run.topic || "未命名创意", 44) }}</h3>

    <footer class="foot">
      <span class="mono id">#{{ run.id }}</span>
      <span class="open-hint">查看详情 →</span>
    </footer>
  </article>
</template>

<style scoped>
.card {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 16px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.025), transparent 50%), var(--panel);
  cursor: pointer;
  transition: border-color 0.18s ease, transform 0.18s ease, box-shadow 0.18s ease;
}

.card:hover,
.card:focus-visible {
  border-color: rgba(0, 255, 204, 0.35);
  transform: translateY(-2px);
  box-shadow: 0 14px 34px rgba(0, 0, 0, 0.3);
  outline: none;
}

.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.format {
  color: var(--accent-2);
  font-size: 11.5px;
}

.time {
  color: var(--text-faint);
  font-size: 11px;
}

.topic {
  min-height: 44px;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.5;
}

.foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: auto;
  padding-top: 8px;
  border-top: 1px solid rgba(255, 255, 255, 0.05);
}

.id {
  color: var(--text-faint);
  font-size: 10.5px;
}

.open-hint {
  color: var(--text-dim);
  font-size: 11.5px;
  transition: color 0.16s ease;
}

.card:hover .open-hint {
  color: var(--accent);
}
</style>
