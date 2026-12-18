<script setup lang="ts">
import { computed } from "vue";
import { splitSections } from "../../utils/text";
import MarkdownText from "./MarkdownText.vue";

const props = withDefaults(
  defineProps<{
    content?: string | null;
    emptyText?: string;
    maxHeight?: number;
  }>(),
  {
    content: "",
    emptyText: "暂无内容",
    maxHeight: 0,
  },
);

const sections = computed(() => splitSections(props.content));
const hasContent = computed(() => (props.content ?? "").trim().length > 0);
const bodyStyle = computed(() =>
  props.maxHeight > 0 ? { maxHeight: `${props.maxHeight}px`, overflowY: "auto" as const } : {},
);
</script>

<template>
  <div v-if="hasContent" class="report" :style="bodyStyle">
    <section v-for="(section, index) in sections" :key="index" class="report-section">
      <h4 v-if="section.title" class="section-name">
        <span class="bracket">【</span>{{ section.title }}<span class="bracket">】</span>
      </h4>
      <MarkdownText v-if="section.body" class="section-body" :content="section.body" />
    </section>
  </div>
  <p v-else class="empty">{{ emptyText }}</p>
</template>

<style scoped>
.report {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding-right: 4px;
}

.report-section {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.section-name {
  color: var(--accent);
  font-size: 12.5px;
  font-weight: 650;
  letter-spacing: 0.04em;
}

.bracket {
  color: var(--text-faint);
  font-weight: 400;
}

.section-body {
  font-size: 13.5px;
}

.empty {
  color: var(--text-faint);
  font-size: 13px;
}
</style>
