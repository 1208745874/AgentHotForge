<script setup lang="ts">
import { computed } from "vue";
import { parseMarkdown, type MdBlock, type MdInline } from "../../utils/markdown";
import InlineText from "./InlineText.vue";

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

interface RenderBlock {
  type: MdBlock["type"];
  level: number;
  inlines: MdInline[];
  items: MdInline[][];
  text: string;
  ordered: boolean;
}

const blocks = computed<RenderBlock[]>(() =>
  parseMarkdown(props.content ?? "").map((block) => ({
    type: block.type,
    level: block.type === "heading" ? block.level : 0,
    inlines: "inlines" in block ? block.inlines : [],
    items: block.type === "list" ? block.items : [],
    text: block.type === "code" ? block.text : "",
    ordered: block.type === "list" ? block.ordered : false,
  })),
);

const hasContent = computed(() => (props.content ?? "").trim().length > 0);
const bodyStyle = computed(() =>
  props.maxHeight > 0 ? { maxHeight: `${props.maxHeight}px`, overflowY: "auto" as const } : {},
);
</script>

<template>
  <div v-if="hasContent" class="md" :style="bodyStyle">
    <template v-for="(block, index) in blocks" :key="index">
      <h3 v-if="block.type === 'heading'" class="md-heading" :class="`md-h${block.level}`">
        <InlineText :runs="block.inlines" />
      </h3>

      <blockquote v-else-if="block.type === 'quote'" class="md-quote">
        <InlineText :runs="block.inlines" />
      </blockquote>

      <hr v-else-if="block.type === 'hr'" class="md-hr" />

      <pre v-else-if="block.type === 'code'" class="md-code-block">{{ block.text }}</pre>

      <ol v-else-if="block.type === 'list' && block.ordered" class="md-list md-list-ordered">
        <li v-for="(item, itemIndex) in block.items" :key="itemIndex">
          <InlineText :runs="item" />
        </li>
      </ol>

      <ul v-else-if="block.type === 'list'" class="md-list">
        <li v-for="(item, itemIndex) in block.items" :key="itemIndex">
          <InlineText :runs="item" />
        </li>
      </ul>

      <p v-else class="md-p">
        <InlineText :runs="block.inlines" />
      </p>
    </template>
  </div>

  <p v-else class="md-empty">{{ emptyText }}</p>
</template>

<style scoped>
.md {
  display: flex;
  flex-direction: column;
  gap: 9px;
  color: var(--text-dim);
  font-size: 13.5px;
  line-height: 1.9;
  word-break: break-word;
}

.md-p {
  color: var(--text-dim);
  white-space: pre-line;
}

.md-heading {
  margin-top: 4px;
  color: var(--text);
  font-weight: 650;
  line-height: 1.5;
}

.md-h1 {
  font-size: 16px;
}

.md-h2 {
  font-size: 14.5px;
  padding-bottom: 5px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}

.md-h3 {
  font-size: 13.5px;
  color: var(--accent);
}

.md-h4 {
  font-size: 12.8px;
  color: var(--accent-3);
}

.md-quote {
  margin: 0;
  padding: 7px 12px;
  border-left: 2px solid rgba(0, 255, 204, 0.35);
  border-radius: 0 6px 6px 0;
  background: rgba(0, 255, 204, 0.04);
  color: var(--text-dim);
  white-space: pre-line;
}

.md-hr {
  width: 100%;
  margin: 2px 0;
  border: 0;
  border-top: 1px dashed var(--border);
}

.md-list {
  display: flex;
  flex-direction: column;
  gap: 3px;
  margin: 0;
  padding-left: 20px;
}

.md-list li {
  color: var(--text-dim);
  white-space: pre-line;
}

.md-list li::marker {
  color: var(--accent-3);
}

.md-code-block {
  margin: 0;
  padding: 10px 12px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--bg-soft);
  color: var(--text);
  font-family: var(--mono);
  font-size: 12px;
  line-height: 1.7;
  overflow-x: auto;
  white-space: pre;
}

.md-empty {
  color: var(--text-faint);
  font-size: 13px;
}
</style>
