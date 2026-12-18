<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { fetchRunDetail } from "../../api/agent";
import type { RunDetail } from "../../types/api";
import type { CreativeRecord } from "../../types/view";
import { formatDateTime, formatRelative } from "../../utils/date";
import {
  buildLogEntries,
  extractIterations,
  formatToolResult,
  parseBrainstorm,
  parseSourceMaterials,
  sortLogs,
} from "../../utils/logs";
import { TOOL_CATALOG, getToolMeta } from "../../utils/toolCatalog";
import { useLogPlayback } from "../../composables/useLogPlayback";
import CopyButton from "../common/CopyButton.vue";
import EmptyState from "../common/EmptyState.vue";
import ExportMenu from "../common/ExportMenu.vue";
import MarkdownText from "../common/MarkdownText.vue";
import ReportText from "../common/ReportText.vue";
import StatusPill from "../common/StatusPill.vue";
import TabBar from "../common/TabBar.vue";
import IterationList from "../create/IterationList.vue";
import SourceTrace from "../create/SourceTrace.vue";
import LogTimeline from "./LogTimeline.vue";
import PlaybackBar from "./PlaybackBar.vue";

const props = defineProps<{ runId: string }>();
const emit = defineEmits<{ (event: "close"): void }>();

const detail = ref<RunDetail | null>(null);
const loading = ref(false);
const error = ref("");
const tab = ref("overview");

const record = computed<CreativeRecord | null>(() => {
  const data = detail.value;
  if (!data) return null;
  const logs = sortLogs(Array.isArray(data.logs) ? data.logs : []);
  return {
    id: data.id,
    topic: data.topic ?? "",
    format: data.format ?? "",
    createdAt: data.created_at ?? "",
    finalContent: data.final_content ?? "",
    insightReport: data.insight_report ?? "",
    plan: data.plan ?? "",
    sources: parseSourceMaterials(data.source_materials),
    brainstorm: parseBrainstorm(data.brainstorm_board),
    logs,
    iterations: extractIterations(logs),
  };
});

const logs = computed(() => record.value?.logs ?? []);
const entries = computed(() => buildLogEntries(logs.value));
const toolEntries = computed(() =>
  entries.value.filter((entry) => entry.toolName || entry.result),
);

const {
  visibleEntries,
  visibleCount,
  total,
  playing,
  progress,
  speed,
  speedOptions,
  toggle: togglePlayback,
  replay,
  showAll,
  setSpeed,
} = useLogPlayback(entries);

const tabs = computed(() => [
  { key: "overview", label: "总览" },
  { key: "iterations", label: "迭代记录", count: record.value?.iterations.length ?? 0 },
  { key: "logs", label: "对话回放", count: logs.value.length },
  { key: "tools", label: "工具调用", count: toolEntries.value.length },
  { key: "sources", label: "素材溯源", count: record.value?.sources.length ?? 0 },
]);

async function load() {
  loading.value = true;
  error.value = "";
  detail.value = null;
  tab.value = "overview";
  showAll();
  try {
    detail.value = await fetchRunDetail(props.runId);
  } catch (errorValue) {
    error.value = errorValue instanceof Error ? errorValue.message : "加载失败";
  } finally {
    loading.value = false;
  }
}

function close() {
  emit("close");
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === "Escape") close();
}

watch(() => props.runId, load, { immediate: true });

onMounted(() => {
  document.addEventListener("keydown", onKeydown);
  document.body.style.overflow = "hidden";
});

onBeforeUnmount(() => {
  document.removeEventListener("keydown", onKeydown);
  document.body.style.overflow = "";
});
</script>

<template>
  <Teleport to="body">
    <div class="overlay" @click.self="close">
      <div class="dialog" role="dialog" aria-modal="true" aria-label="创意详情">
        <header class="dialog-head">
          <div class="head-main">
            <p class="eyebrow">历史档案</p>
            <h2 class="title">{{ record?.topic || "加载中…" }}</h2>
            <div v-if="record" class="meta">
              <StatusPill v-if="record.format" tone="magenta" :text="record.format" />
              <span class="time">{{ formatDateTime(record.createdAt) }}</span>
              <span class="time">· {{ formatRelative(record.createdAt) }}</span>
              <span class="mono id">#{{ record.id }}</span>
            </div>
          </div>
          <div class="head-actions">
            <template v-if="record">
              <CopyButton :text="record.finalContent" label="复制成品" compact />
              <ExportMenu :record="record" />
            </template>
            <button type="button" class="btn close" aria-label="关闭" @click="close">✕</button>
          </div>
        </header>

        <TabBar v-model="tab" :tabs="tabs" class="tabs" />

        <div class="dialog-body">
          <div v-if="loading" class="state">
            <span class="spinner" aria-hidden="true" />
            正在加载记录…
          </div>

          <EmptyState
            v-else-if="error"
            icon="⚠"
            title="记录加载失败"
            :description="error"
          >
            <button type="button" class="btn" @click="load">重试</button>
          </EmptyState>

          <template v-else-if="record">
            <section v-if="tab === 'overview'" class="overview">
              <div class="overview-main">
                <h3 class="block-title">最终成品</h3>
                <MarkdownText v-if="record.finalContent" class="final" :content="record.finalContent" />
                <p v-else class="muted">该记录没有终稿内容（可能在旧版本生成，或流程中断）。</p>
              </div>

              <div class="overview-side">
                <section class="side-card">
                  <h3 class="block-title">洞察报告</h3>
                  <ReportText :content="record.insightReport" empty-text="暂无洞察报告" :max-height="260" />
                </section>
                <section class="side-card">
                  <h3 class="block-title">创意策划案</h3>
                  <ReportText :content="record.plan" empty-text="暂无策划案" :max-height="260" />
                </section>
              </div>
            </section>

            <section v-else-if="tab === 'iterations'" class="tab-panel">
              <IterationList :iterations="record.iterations" :created-at="record.createdAt" />
            </section>

            <section v-else-if="tab === 'logs'" class="tab-panel logs-panel">
              <PlaybackBar
                :visible-count="visibleCount"
                :total="total"
                :playing="playing"
                :progress="progress"
                :speed="speed"
                :speed-options="speedOptions"
                @toggle="togglePlayback"
                @replay="replay"
                @show-all="showAll"
                @speed="setSpeed"
              />
              <LogTimeline :entries="visibleEntries" />
            </section>

            <section v-else-if="tab === 'tools'" class="tab-panel">
              <EmptyState
                v-if="toolEntries.length === 0"
                compact
                icon="⚙"
                title="本次运行没有工具调用记录"
              />

              <ol v-else class="tool-list">
                <li v-for="entry in toolEntries" :key="entry.log.id" class="tool-item">
                  <header class="tool-head">
                    <span class="tool-name">{{ entry.toolName || "未知工具" }}</span>
                    <StatusPill
                      v-if="getToolMeta(entry.toolName)"
                      tone="blue"
                      :text="getToolMeta(entry.toolName)?.owner ?? ''"
                    />
                    <span class="tool-agent">{{ entry.log.agent_name }}</span>
                    <span class="tool-time mono">{{ formatDateTime(entry.log.created_at) }}</span>
                  </header>

                  <template v-if="getToolMeta(entry.toolName)">
                    <p class="tool-desc">{{ getToolMeta(entry.toolName)?.description }}</p>
                    <p
                      v-if="(getToolMeta(entry.toolName)?.params.length ?? 0) > 0"
                      class="tool-params"
                    >
                      参数：
                      <code
                        v-for="param in getToolMeta(entry.toolName)?.params ?? []"
                        :key="param.name"
                        class="param"
                      >
                        {{ param.name }}: {{ param.type }}{{ param.required ? "（必填）" : "" }}
                      </code>
                    </p>
                  </template>

                  <pre v-if="entry.result" class="tool-result">{{ formatToolResult(entry.result) }}</pre>
                  <p v-else class="tool-result muted">（调用请求，结果见下一条工具返回）</p>
                </li>
              </ol>

              <details class="catalog">
                <summary>工具调用标准化目录（{{ Object.keys(TOOL_CATALOG).length }} 个工具）</summary>
                <ul class="catalog-list">
                  <li v-for="tool in TOOL_CATALOG" :key="tool.name" class="catalog-item">
                    <div class="catalog-head">
                      <code class="tool-name">{{ tool.name }}</code>
                      <StatusPill tone="blue" :text="tool.owner" />
                    </div>
                    <p class="tool-desc">{{ tool.description }}</p>
                    <p v-if="tool.params.length > 0" class="tool-params">
                      参数：
                      <code v-for="param in tool.params" :key="param.name" class="param">
                        {{ param.name }}: {{ param.type }}{{ param.required ? "（必填）" : "" }}
                      </code>
                    </p>
                    <p v-else class="tool-params">无参数</p>
                  </li>
                </ul>
              </details>
            </section>

            <section v-else-if="tab === 'sources'" class="tab-panel">
              <SourceTrace
                :sources="record.sources"
                :topic="record.topic"
                :format="record.format"
                :created-at="record.createdAt"
              />
            </section>
          </template>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: rgba(4, 4, 8, 0.72);
  backdrop-filter: blur(6px);
}

.dialog {
  display: flex;
  flex-direction: column;
  width: min(1080px, 100%);
  max-height: 88vh;
  overflow: hidden;
  border: 1px solid var(--border-strong);
  border-radius: 18px;
  background: var(--panel);
  box-shadow: var(--shadow);
}

.dialog-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
  padding: 18px 20px 12px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.eyebrow {
  color: var(--text-faint);
  font-size: 10.5px;
  letter-spacing: 0.18em;
}

.title {
  margin-top: 3px;
  font-size: 19px;
  line-height: 1.4;
}

.meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-top: 7px;
}

.time {
  color: var(--text-faint);
  font-size: 11.5px;
}

.id {
  color: var(--text-faint);
  font-size: 10.5px;
}

.head-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.close {
  width: 32px;
  height: 32px;
  padding: 0;
  font-size: 13px;
}

.tabs {
  margin: 12px 20px 0;
}

.dialog-body {
  flex: 1;
  overflow-y: auto;
  padding: 16px 20px 22px;
}

.state {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 60px 0;
  color: var(--text-dim);
  font-size: 13px;
}

.spinner {
  width: 16px;
  height: 16px;
  border: 2px solid var(--border-strong);
  border-top-color: var(--accent);
  border-radius: 50%;
  animation: spin 0.9s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.overview {
  display: grid;
  grid-template-columns: minmax(0, 1.55fr) minmax(280px, 1fr);
  gap: 16px;
}

.overview-main,
.side-card {
  padding: 14px 16px;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: rgba(255, 255, 255, 0.02);
}

.overview-side {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.block-title {
  margin-bottom: 9px;
  color: var(--text);
  font-size: 12.5px;
  font-weight: 650;
  letter-spacing: 0.04em;
}

.final {
  font-size: 13.5px;
}

.muted {
  color: var(--text-faint);
  font-size: 12.5px;
}

.tab-panel {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.logs-panel {
  gap: 12px;
}

.tool-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.tool-item {
  padding: 12px 14px;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: rgba(255, 255, 255, 0.02);
}

.tool-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.tool-name {
  color: var(--accent-3);
  font-family: var(--mono);
  font-size: 12.5px;
  font-weight: 600;
}

.tool-agent {
  color: var(--text-dim);
  font-size: 11.5px;
}

.tool-time {
  margin-left: auto;
  color: var(--text-faint);
  font-size: 10.5px;
}

.tool-desc {
  margin-top: 6px;
  color: var(--text-dim);
  font-size: 12.5px;
  line-height: 1.7;
}

.tool-params {
  margin-top: 5px;
  color: var(--text-faint);
  font-size: 11.5px;
  line-height: 1.8;
}

.param {
  display: inline-block;
  margin-right: 8px;
  padding: 0 6px;
  border: 1px solid var(--border);
  border-radius: 5px;
  color: var(--text-dim);
  font-family: var(--mono);
  font-size: 10.8px;
}

.tool-result {
  margin-top: 8px;
  max-height: 220px;
  overflow-y: auto;
  padding: 9px 11px;
  border-radius: 7px;
  background: var(--bg-soft);
  color: var(--text-dim);
  font-family: var(--mono);
  font-size: 11.2px;
  line-height: 1.7;
  white-space: pre-wrap;
  word-break: break-word;
}

.catalog {
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: rgba(255, 255, 255, 0.015);
}

.catalog summary {
  padding: 10px 13px;
  color: var(--text-dim);
  font-size: 12.5px;
  cursor: pointer;
}

.catalog-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin: 0;
  padding: 0 13px 13px;
  list-style: none;
}

.catalog-item {
  padding-top: 10px;
  border-top: 1px solid rgba(255, 255, 255, 0.05);
}

.catalog-head {
  display: flex;
  align-items: center;
  gap: 8px;
}

@media (max-width: 860px) {
  .overview {
    grid-template-columns: 1fr;
  }

  .overlay {
    padding: 10px;
  }

  .dialog {
    max-height: 94vh;
  }
}
</style>
