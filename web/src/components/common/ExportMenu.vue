<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import type { CreativeRecord } from "../../types/view";
import { EXPORT_FORMATS, downloadText, exportFileName, type ExportKey } from "../../utils/exporters";

const props = defineProps<{ record: CreativeRecord }>();

const open = ref(false);
const root = ref<HTMLElement | null>(null);
const feedback = ref("");

function close() {
  open.value = false;
}

function handleExport(key: ExportKey) {
  const format = EXPORT_FORMATS.find((item) => item.key === key);
  if (!format) return;
  const content = format.build(props.record);
  downloadText(exportFileName(props.record, key), content);
  feedback.value = `已导出${format.label}`;
  close();
  window.setTimeout(() => {
    feedback.value = "";
  }, 2000);
}

function handleOutside(event: MouseEvent) {
  if (!open.value) return;
  if (root.value && !root.value.contains(event.target as Node)) close();
}

onMounted(() => document.addEventListener("click", handleOutside));
onBeforeUnmount(() => document.removeEventListener("click", handleOutside));
</script>

<template>
  <div ref="root" class="export">
    <button type="button" class="btn" :class="{ active: open }" @click.stop="open = !open">
      <span aria-hidden="true">⇩</span>
      {{ feedback || "导出" }}
      <span class="caret" aria-hidden="true">▾</span>
    </button>

    <Transition name="menu">
      <div v-if="open" class="menu" @click.stop>
        <p class="menu-title">选择导出格式</p>
        <button
          v-for="format in EXPORT_FORMATS"
          :key="format.key"
          type="button"
          class="menu-item"
          @click="handleExport(format.key)"
        >
          <span class="menu-label">{{ format.label }}</span>
          <span class="menu-hint">{{ format.hint }}</span>
        </button>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.export {
  position: relative;
}

.btn.active {
  border-color: rgba(0, 255, 204, 0.4);
}

.caret {
  color: var(--text-faint);
  font-size: 10px;
}

.menu {
  position: absolute;
  right: 0;
  top: calc(100% + 8px);
  z-index: 30;
  width: 230px;
  padding: 8px;
  border: 1px solid var(--border-strong);
  border-radius: 12px;
  background: var(--panel-2);
  box-shadow: var(--shadow);
}

.menu-title {
  padding: 4px 8px 8px;
  color: var(--text-faint);
  font-size: 11px;
  letter-spacing: 0.08em;
}

.menu-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
  width: 100%;
  padding: 8px 10px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  text-align: left;
  cursor: pointer;
  transition: background 0.15s ease;
}

.menu-item:hover {
  background: rgba(255, 255, 255, 0.06);
}

.menu-label {
  color: var(--text);
  font-size: 13px;
  font-weight: 550;
}

.menu-hint {
  color: var(--text-faint);
  font-size: 11.5px;
}

.menu-enter-active,
.menu-leave-active {
  transition: opacity 0.15s ease, transform 0.15s ease;
}

.menu-enter-from,
.menu-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
