<script setup lang="ts">
import { ref } from "vue";
import type { LogEntry } from "../../types/view";
import { agentTone, formatToolResult } from "../../utils/logs";
import { formatTime } from "../../utils/date";
import { getToolMeta } from "../../utils/toolCatalog";
import EmptyState from "../common/EmptyState.vue";

const props = defineProps<{ entries: LogEntry[] }>();

const expanded = ref<Set<number>>(new Set());

function toggle(id: number) {
  const next = new Set(expanded.value);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  expanded.value = next;
}

function roleLabel(role: string): string {
  if (role === "tool") return "工具返回";
  if (role === "user") return "用户输入";
  return "AI 发言";
}

function toolLabel(entry: LogEntry): string {
  const meta = getToolMeta(entry.toolName);
  return meta ? `${meta.label} · ${entry.toolName}` : entry.toolName || "工具";
}

function resultText(entry: LogEntry): string {
  return formatToolResult(entry.result);
}
</script>

<template>
  <div v-if="props.entries.length === 0" class="timeline">
    <EmptyState compact icon="☰" title="暂无对话日志" description="该记录没有可回放的 Agent 通信。" />
  </div>

  <ol v-else class="timeline">
    <li
      v-for="entry in props.entries"
      :key="entry.log.id"
      class="entry"
      :class="[entry.log.role, agentTone(entry.log.agent_name)]"
    >
      <div class="rail" aria-hidden="true">
        <span class="dot" />
      </div>

      <div class="bubble">
        <header class="bubble-head">
          <span class="agent">{{ entry.log.agent_name || "系统" }}</span>
          <span class="role">{{ roleLabel(entry.log.role) }}</span>
          <span v-if="entry.toolName" class="tool" :title="entry.toolName">
            {{ toolLabel(entry) }}
          </span>
          <time class="time mono">{{ formatTime(entry.log.created_at) }}</time>
        </header>

        <pre v-if="entry.log.role === 'tool'" class="content result">{{ resultText(entry) }}</pre>
        <pre v-else-if="entry.log.content" class="content">{{ entry.log.content }}</pre>
        <p v-else class="content empty-line">（调用工具，无文本输出）</p>

        <button
          v-if="entry.rawResult"
          type="button"
          class="raw-toggle"
          @click="toggle(entry.log.id)"
        >
          {{ expanded.has(entry.log.id) ? "收起原始数据" : "查看原始数据" }}
        </button>
        <pre
          v-if="entry.rawResult && expanded.has(entry.log.id)"
          class="content raw"
        >{{ entry.rawResult }}</pre>
      </div>
    </li>
  </ol>
</template>

<style scoped>
.timeline {
  display: flex;
  flex-direction: column;
  margin: 0;
  padding: 0;
  list-style: none;
}

.entry {
  display: flex;
  gap: 10px;
  padding-bottom: 12px;
}

.rail {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 14px;
  flex: none;
  padding-top: 8px;
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  border: 1px solid var(--border-strong);
  background: var(--bg-soft);
}

.entry.ai .dot {
  border-color: rgba(0, 255, 204, 0.4);
  background: var(--accent-soft);
}

.entry.tool .dot {
  border-color: rgba(124, 140, 255, 0.4);
  background: var(--accent-3-soft);
}

.bubble {
  flex: 1;
  min-width: 0;
  padding: 9px 12px;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: rgba(255, 255, 255, 0.02);
}

.entry.ai.cyan .bubble {
  border-left: 2px solid rgba(0, 255, 204, 0.4);
}

.entry.ai.magenta .bubble {
  border-left: 2px solid rgba(255, 79, 216, 0.4);
}

.entry.ai.blue .bubble {
  border-left: 2px solid rgba(124, 140, 255, 0.4);
}

.entry.tool .bubble {
  background: rgba(124, 140, 255, 0.05);
  border-style: dashed;
}

.bubble-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 7px;
  margin-bottom: 5px;
}

.agent {
  color: var(--text);
  font-size: 12px;
  font-weight: 600;
}

.entry.ai.cyan .agent {
  color: var(--accent);
}

.entry.ai.magenta .agent {
  color: var(--accent-2);
}

.entry.ai.blue .agent {
  color: var(--accent-3);
}

.role {
  color: var(--text-faint);
  font-size: 10.5px;
}

.tool {
  max-width: 100%;
  padding: 1px 7px;
  border: 1px solid rgba(124, 140, 255, 0.28);
  border-radius: 99px;
  background: rgba(124, 140, 255, 0.08);
  color: var(--accent-3);
  font-family: var(--mono);
  font-size: 10.5px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.time {
  margin-left: auto;
  color: var(--text-faint);
  font-size: 10px;
}

.content {
  color: var(--text-dim);
  font-family: var(--sans);
  font-size: 12.8px;
  line-height: 1.8;
  white-space: pre-wrap;
  word-break: break-word;
  max-height: 340px;
  overflow-y: auto;
}

.content.result {
  font-family: var(--mono);
  font-size: 11.8px;
  color: var(--text);
  background: var(--bg-soft);
  border-radius: 7px;
  padding: 8px 10px;
}

.content.empty-line {
  color: var(--text-faint);
  font-style: italic;
}

.raw-toggle {
  margin-top: 6px;
  padding: 2px 0;
  border: 0;
  background: transparent;
  color: var(--text-faint);
  font-size: 11px;
  cursor: pointer;
}

.raw-toggle:hover {
  color: var(--accent);
}

.content.raw {
  margin-top: 6px;
  padding: 8px 10px;
  border: 1px dashed var(--border);
  border-radius: 7px;
  background: var(--bg);
  font-family: var(--mono);
  font-size: 11px;
}
</style>
