<script setup lang="ts">
import { computed, ref } from "vue";
import type { MaterialItem } from "../../types/view";
import { formatDate } from "../../utils/date";
import { truncate } from "../../utils/text";
import StatusPill from "../common/StatusPill.vue";

const props = defineProps<{ item: MaterialItem }>();

const expanded = ref(false);
const preview = computed(() => truncate(props.item.text.replace(/\s+/g, " "), 180));
const isLong = computed(() => props.item.text.length > 180);
</script>

<template>
  <article class="card">
    <header class="card-head">
      <StatusPill
        :text="item.platform === 'bangumi' ? 'Bangumi 吐槽' : '知乎文章'"
        :tone="item.platform === 'bangumi' ? 'cyan' : 'blue'"
      />
      <span class="heat" :title="'热度 = 评分×10 + 评论总数÷10 + 吐槽数'">
        <span class="heat-label">热度</span>
        <b>{{ item.heat }}</b>
      </span>
    </header>

    <h3 class="card-title" :title="item.title">{{ item.title }}</h3>

    <p class="anime-line">
      <span class="anime">{{ item.animeName }}</span>
      <span class="dot">·</span>
      <span>评分 {{ item.score || "—" }}</span>
      <template v-if="item.commentCount > 0">
        <span class="dot">·</span>
        <span>{{ item.commentCount }} 条评论</span>
      </template>
    </p>

    <p class="text" :class="{ clamped: !expanded }">{{ expanded ? item.text : preview }}</p>

    <footer class="card-foot">
      <span class="date">{{ formatDate(item.createdAt) }}</span>
      <button v-if="isLong" type="button" class="more" @click="expanded = !expanded">
        {{ expanded ? "收起" : "展开全文" }}
      </button>
    </footer>
  </article>
</template>

<style scoped>
.card {
  display: flex;
  flex-direction: column;
  gap: 9px;
  padding: 15px 16px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.025), transparent 45%), var(--panel);
  transition: border-color 0.18s ease, transform 0.18s ease;
}

.card:hover {
  border-color: var(--border-strong);
  transform: translateY(-2px);
}

.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.heat {
  display: inline-flex;
  align-items: baseline;
  gap: 5px;
  color: var(--accent);
}

.heat-label {
  color: var(--text-faint);
  font-size: 10.5px;
}

.heat b {
  font-family: var(--mono);
  font-size: 14px;
}

.card-title {
  font-size: 14px;
  font-weight: 600;
  line-height: 1.5;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.anime-line {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  color: var(--text-faint);
  font-size: 11.5px;
}

.anime {
  color: var(--text-dim);
}

.dot {
  color: var(--border-strong);
}

.text {
  min-height: 44px;
  color: var(--text-dim);
  font-size: 12.8px;
  line-height: 1.8;
  white-space: pre-wrap;
  word-break: break-word;
}

.text.clamped {
  display: -webkit-box;
  -webkit-line-clamp: 4;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: auto;
  padding-top: 4px;
}

.date {
  color: var(--text-faint);
  font-family: var(--mono);
  font-size: 10.5px;
}

.more {
  border: 0;
  background: transparent;
  color: var(--accent);
  font-size: 11.5px;
  cursor: pointer;
  padding: 2px 0;
}

.more:hover {
  text-decoration: underline;
}
</style>
