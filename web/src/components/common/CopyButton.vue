<script setup lang="ts">
import { onBeforeUnmount, ref } from "vue";
import { copyText } from "../../utils/exporters";

const props = withDefaults(
  defineProps<{
    text: string;
    label?: string;
    compact?: boolean;
  }>(),
  {
    label: "复制",
    compact: false,
  },
);

const status = ref<"idle" | "copied" | "failed">("idle");
let timer: number | null = null;

async function handleCopy() {
  const ok = await copyText(props.text);
  status.value = ok ? "copied" : "failed";
  if (timer !== null) window.clearTimeout(timer);
  timer = window.setTimeout(() => {
    status.value = "idle";
  }, 1800);
}

onBeforeUnmount(() => {
  if (timer !== null) window.clearTimeout(timer);
});
</script>

<template>
  <button
    type="button"
    class="btn copy-btn"
    :class="[status, { compact }]"
    :disabled="!text"
    @click="handleCopy"
  >
    <span aria-hidden="true">{{ status === "copied" ? "✓" : status === "failed" ? "!" : "⧉" }}</span>
    {{ status === "copied" ? "已复制" : status === "failed" ? "复制失败" : label }}
  </button>
</template>

<style scoped>
.copy-btn {
  font-size: 12.5px;
  padding: 7px 12px;
}

.copy-btn.compact {
  padding: 5px 9px;
  font-size: 12px;
}

.copy-btn.copied {
  color: var(--ok);
  border-color: rgba(56, 232, 160, 0.4);
  background: rgba(56, 232, 160, 0.1);
}

.copy-btn.failed {
  color: var(--danger);
  border-color: rgba(255, 93, 115, 0.4);
}
</style>
