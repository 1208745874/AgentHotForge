<script setup lang="ts">
import type { MaterialFilterState, MaterialSort } from "../../types/view";

const props = defineProps<{
  modelValue: MaterialFilterState;
  animeOptions: Array<{ id: number; name: string }>;
  resultCount: number;
}>();

const emit = defineEmits<{
  (event: "update:modelValue", value: MaterialFilterState): void;
}>();

const sortOptions: Array<{ key: MaterialSort; label: string }> = [
  { key: "heat", label: "综合热度" },
  { key: "score", label: "番剧评分" },
  { key: "comments", label: "评论数" },
];

function patch(partial: Partial<MaterialFilterState>) {
  emit("update:modelValue", { ...props.modelValue, ...partial });
}

function platformLabel(value: "all" | "bangumi" | "zhihu"): string {
  if (value === "bangumi") return "Bangumi";
  if (value === "zhihu") return "知乎";
  return "全部平台";
}
</script>

<template>
  <section class="filters panel">
    <div class="row">
      <div class="segmented" role="group" aria-label="平台筛选">
        <button
          v-for="value in ['all', 'bangumi', 'zhihu'] as const"
          :key="value"
          type="button"
          class="seg"
          :class="{ active: modelValue.platform === value }"
          @click="patch({ platform: value })"
        >
          {{ platformLabel(value) }}
        </button>
      </div>

      <select
        class="select anime-select"
        :value="modelValue.animeId"
        aria-label="按番剧筛选"
        @change="patch({ animeId: ($event.target as HTMLSelectElement).value === 'all' ? 'all' : Number(($event.target as HTMLSelectElement).value) })"
      >
        <option value="all">全部番剧</option>
        <option v-for="anime in animeOptions" :key="anime.id" :value="anime.id">
          {{ anime.name }}
        </option>
      </select>

      <input
        class="input search"
        type="search"
        :value="modelValue.keyword"
        placeholder="搜索番剧名 / 标题 / 内容…"
        aria-label="搜索素材"
        @input="patch({ keyword: ($event.target as HTMLInputElement).value })"
      />
    </div>

    <div class="row sub">
      <div class="segmented small" role="group" aria-label="排序方式">
        <button
          v-for="option in sortOptions"
          :key="option.key"
          type="button"
          class="seg"
          :class="{ active: modelValue.sort === option.key }"
          @click="patch({ sort: option.key })"
        >
          {{ option.label }}
        </button>
      </div>
      <span class="result-count">共 <b>{{ resultCount }}</b> 条素材</span>
    </div>
  </section>
</template>

<style scoped>
.filters {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 14px 16px;
}

.row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.sub {
  justify-content: space-between;
}

.segmented {
  display: inline-flex;
  gap: 3px;
  padding: 3px;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.02);
}

.segmented.small {
  padding: 2px;
}

.seg {
  padding: 6px 12px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--text-dim);
  font-size: 12.5px;
  cursor: pointer;
  transition: color 0.16s ease, background 0.16s ease;
}

.seg:hover {
  color: var(--text);
}

.seg.active {
  color: #04120f;
  background: linear-gradient(135deg, var(--accent), #79ffe9);
  font-weight: 650;
}

.segmented.small .seg {
  font-size: 12px;
  padding: 5px 10px;
}

.anime-select {
  width: auto;
  min-width: 160px;
  flex: 0 0 auto;
}

.search {
  flex: 1;
  min-width: 180px;
}

.result-count {
  color: var(--text-faint);
  font-size: 12px;
}

.result-count b {
  color: var(--accent);
  font-family: var(--mono);
}

@media (max-width: 700px) {
  .anime-select,
  .search {
    width: 100%;
    flex: 1 1 100%;
  }
}
</style>
