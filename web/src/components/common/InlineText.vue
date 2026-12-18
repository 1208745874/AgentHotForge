<script setup lang="ts">
import type { MdInline } from "../../utils/markdown";

defineProps<{ runs: MdInline[] }>();
</script>

<template>
  <template v-for="(run, index) in runs" :key="index">
    <strong v-if="run.strong" class="md-strong">{{ run.text }}</strong>
    <code v-else-if="run.code" class="md-code">{{ run.text }}</code>
    <template v-else>{{ run.text }}</template>
  </template>
</template>

<style scoped>
.md-strong {
  color: var(--text);
  font-weight: 650;
}

.md-code {
  padding: 1px 5px;
  border: 1px solid var(--border);
  border-radius: 5px;
  background: var(--bg-soft);
  color: var(--accent-3);
  font-family: var(--mono);
  font-size: 0.92em;
}
</style>
