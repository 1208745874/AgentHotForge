<script setup lang="ts">
import { computed } from "vue";

type Tone = "cyan" | "magenta" | "blue" | "ok" | "warn" | "danger" | "neutral";

const props = withDefaults(
  defineProps<{
    text: string;
    tone?: Tone;
    dot?: boolean;
  }>(),
  {
    tone: "neutral",
    dot: false,
  },
);

const toneClass = computed(() => `tone-${props.tone}`);
</script>

<template>
  <span class="pill" :class="toneClass">
    <span v-if="dot" class="pill-dot" />
    {{ text }}
  </span>
</template>

<style scoped>
.pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 2px 9px;
  border-radius: 99px;
  border: 1px solid var(--border);
  background: rgba(255, 255, 255, 0.03);
  color: var(--text-dim);
  font-size: 11.5px;
  line-height: 1.8;
  white-space: nowrap;
}

.pill-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
  box-shadow: 0 0 7px currentColor;
}

.tone-cyan {
  color: var(--accent);
  border-color: rgba(0, 255, 204, 0.3);
  background: var(--accent-soft);
}

.tone-magenta {
  color: var(--accent-2);
  border-color: rgba(255, 79, 216, 0.3);
  background: var(--accent-2-soft);
}

.tone-blue {
  color: var(--accent-3);
  border-color: rgba(124, 140, 255, 0.32);
  background: var(--accent-3-soft);
}

.tone-ok {
  color: var(--ok);
  border-color: rgba(56, 232, 160, 0.3);
  background: rgba(56, 232, 160, 0.1);
}

.tone-warn {
  color: var(--warn);
  border-color: rgba(255, 191, 71, 0.3);
  background: rgba(255, 191, 71, 0.1);
}

.tone-danger {
  color: var(--danger);
  border-color: rgba(255, 93, 115, 0.32);
  background: rgba(255, 93, 115, 0.1);
}
</style>
