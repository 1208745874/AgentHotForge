<script setup lang="ts">
import type { HistoryFilterState, TimeRange } from "../../types/view";

const props = defineProps<{
  modelValue: HistoryFilterState;
  formats: string[];
  resultCount: number;
}>();

const emit = defineEmits<{
  (event: "update:modelValue", value: HistoryFilterState): void;
}>();

const ranges: Array<{ key: TimeRange; label: string }> = [
  { key: "all", label: "全部时间" },
  { key: "7d", label: "近 7 天" },
  { key: "30d", label: "近 30 天" },
  { key: "90d", label: "近 90 天" },
];

function patch(partial: Partial<HistoryFilterState>) {
  emit("update:modelValue", { ...props.modelValue, ...partial });
}
</script>

<template>
  <section class="filters panel">
    <div class="row">
      <input
        class="input search"
        type="search"
        :value="modelValue.keyword"
        placeholder="按话题搜索…"
        aria-label="按话题搜索历史"
        @input="patch({ keyword: ($event.target as HTMLInputElement).value })"
      />

      <select
        class="select format"
        :value="modelValue.format"
        aria-label="按内容形式筛选"
        @change="patch({ format: ($event.target as HTMLSelectElement).value })"
      >
        <option value="all">全部形式</option>
        <option v-for="format in formats" :key="format" :value="format">{{ format }}</option>
      </select>

      <div class="segmented" role="group" aria-label="按时间筛选">
        <button
          v-for="range in ranges"
          :key="range.key"
          type="button"
          class="seg"
          :class="{ active: modelValue.range === range.key }"
          @click="patch({ range: range.key })"
        >
          {{ range.label }}
        </button>
      </div>

      <span class="count">共 <b>{{ resultCount }}</b> 条</span>
    </div>
  </section>
</template>

<style scoped>
.filters {
  padding: 12px 14px;
}

.row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.search {
  flex: 1;
  min-width: 200px;
}

.format {
  width: auto;
  min-width: 150px;
  flex: 0 0 auto;
}

.segmented {
  display: inline-flex;
  gap: 3px;
  padding: 3px;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.02);
}

.seg {
  padding: 5px 10px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--text-dim);
  font-size: 12px;
  cursor: pointer;
}

.seg:hover {
  color: var(--text);
}

.seg.active {
  color: #04120f;
  background: linear-gradient(135deg, var(--accent), #79ffe9);
  font-weight: 650;
}

.count {
  color: var(--text-faint);
  font-size: 12px;
}

.count b {
  color: var(--accent);
  font-family: var(--mono);
}

@media (max-width: 720px) {
  .search,
  .format {
    flex: 1 1 100%;
    width: 100%;
  }
}
</style>
