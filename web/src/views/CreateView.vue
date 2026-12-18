<script setup lang="ts">
import { computed, ref } from "vue";
import { RouterLink } from "vue-router";
import { useGeneration } from "../composables/useGeneration";
import type { CreativeRecord } from "../types/view";
import { parseSourceMaterials } from "../utils/logs";
import AgentWorkflow from "../components/create/AgentWorkflow.vue";
import BrainstormBoard from "../components/create/BrainstormBoard.vue";
import IterationList from "../components/create/IterationList.vue";
import OutputPanel from "../components/create/OutputPanel.vue";
import SourceTrace from "../components/create/SourceTrace.vue";
import StatusPill from "../components/common/StatusPill.vue";

const {
  phase,
  state,
  stage,
  stageMeta,
  liveIterations,
  error,
  elapsedText,
  runId,
  insights,
  plan,
  finalContent,
  topic,
  format,
  brainstorm,
  isRunning,
  start,
  stop,
} = useGeneration();

const notice = ref("");

const sources = computed(() => parseSourceMaterials(state.value.sourceMaterials));
const createdAt = computed(() => state.value.createdAt ?? "");

const record = computed<CreativeRecord | null>(() => {
  if (phase.value === "idle") return null;
  const current = state.value;
  const hasOutput =
    Boolean(current.insightReport || current.plan || current.finalContent) ||
    liveIterations.value.length > 0;
  if (!hasOutput) return null;

  return {
    id: runId.value || "preview",
    topic: topic.value,
    format: format.value,
    createdAt: createdAt.value,
    finalContent: finalContent.value,
    insightReport: insights.value,
    plan: plan.value,
    sources: sources.value,
    brainstorm: brainstorm.value,
    logs: [],
    iterations: liveIterations.value,
  };
});

const statusTitle = computed(() => {
  if (phase.value === "running") return `正在${stageMeta.value.label}`;
  if (phase.value === "done") return "创作完成";
  if (phase.value === "error") return "本次生成中断";
  return "等待开始";
});

async function handleStart() {
  notice.value = "";
  await start();
  if (phase.value === "done") {
    notice.value = "终稿已生成并自动归档，可在「历史档案」中回放完整对话与工具调用。";
  }
}

function handleStop() {
  stop();
  notice.value = "已停止本次生成，可重新开始。";
}
</script>

<template>
  <div class="create container">
    <header class="hero">
      <div class="hero-main">
        <p class="eyebrow">Hot Topic → Creative Workshop</p>
        <h1>三生万梗<span class="dot">·</span>热点创意工坊</h1>
        <p class="lead">
          爬虫从 Bangumi 与知乎采集番剧热点素材，洞察、策划、创作三个 Agent 依次接力：
          找趋势 → 定角度 → 出成品。整个过程通过 SSE 实时推送，终稿自动落库归档。
        </p>
      </div>
      <div class="hero-links">
        <RouterLink to="/materials" class="btn">⌕ 查看素材池</RouterLink>
        <RouterLink to="/history" class="btn">▤ 历史档案</RouterLink>
      </div>
    </header>

    <section class="control panel">
      <div class="control-left">
        <div class="status-line">
          <StatusPill
            :text="isRunning ? '运行中' : phase === 'done' ? '已完成' : phase === 'error' ? '已中断' : '待开始'"
            :tone="isRunning ? 'cyan' : phase === 'done' ? 'ok' : phase === 'error' ? 'danger' : 'neutral'"
            dot
          />
          <strong class="status-title">{{ statusTitle }}</strong>
          <span class="status-stage">{{ stageMeta.agent }} · {{ stageMeta.hint }}</span>
        </div>
        <p class="control-note">
          全流程限时 90 秒（前端 120 秒兜底），编排过程与阶段进度实时可见；生成结束后自动落库。
        </p>
      </div>

      <div class="control-right">
        <span class="elapsed mono" :title="'本次已用时'">{{ elapsedText }}</span>
        <button v-if="!isRunning" type="button" class="btn btn-primary start" @click="handleStart">
          <span aria-hidden="true">▶</span>
          {{ phase === "done" ? "重新生成" : "开始创作" }}
        </button>
        <button v-else type="button" class="btn btn-danger" @click="handleStop">
          <span aria-hidden="true">■</span> 停止生成
        </button>
      </div>
    </section>

    <p v-if="notice" class="notice">{{ notice }}</p>

    <section v-if="error && phase === 'error'" class="error-banner" role="alert">
      <strong>生成失败：</strong>
      <span>{{ error }}</span>
      <span class="error-hint">
        （若为 HTTP 5xx / 网络错误，请确认后端已启动且素材与 API Key 配置正常；后端自带 90 秒超时。）
      </span>
    </section>

    <div class="workflow-grid">
      <AgentWorkflow
        :stage="stage"
        :phase="phase"
        :elapsed-text="elapsedText"
        :run-id="runId"
        :error="error"
      />
      <BrainstormBoard :items="brainstorm" />
    </div>

    <OutputPanel :record="record" />

    <div class="detail-grid">
      <IterationList :iterations="liveIterations" :created-at="createdAt" />
      <SourceTrace
        :sources="sources"
        :topic="topic"
        :format="format"
        :created-at="createdAt"
      />
    </div>

    <section class="pipeline panel">
      <header class="pipeline-head">
        <h2 class="section-title">本次运行说明</h2>
        <span class="hint">适配当前后端，不修改 server</span>
      </header>
      <ul class="pipeline-list">
        <li>
          <span class="idx">01</span>
          <div>
            <strong>洞察 Agent</strong>
            <p>调用 get_trending_topics 读取素材，再用 analyze_keywords 聚类关键词，产出趋势洞察报告。</p>
          </div>
        </li>
        <li>
          <span class="idx">02</span>
          <div>
            <strong>策划 Agent</strong>
            <p>基于洞察调用 generate_angle 生成三个角度，再用 match_format 匹配内容形式，给出策划案与溯源。</p>
          </div>
        </li>
        <li>
          <span class="idx">03</span>
          <div>
            <strong>创作 Agent</strong>
            <p>write_script 写初稿、add_humor 植入热梗，随后自评打分并迭代，直到 ≥90 分或满 3 版。</p>
          </div>
        </li>
        <li>
          <span class="idx">04</span>
          <div>
            <strong>落库与回放</strong>
            <p>编排结束后写入 SQLite；历史档案按需加载并重建迭代版本，支持对话回放与工具调用查看。</p>
          </div>
        </li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.create {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding-top: 34px;
  padding-bottom: 20px;
}

.hero {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 24px;
  flex-wrap: wrap;
}

.eyebrow {
  color: var(--accent);
  font-size: 10.5px;
  letter-spacing: 0.2em;
  text-transform: uppercase;
}

h1 {
  margin-top: 5px;
  font-size: clamp(26px, 3.4vw, 38px);
  letter-spacing: 0.01em;
  line-height: 1.2;
}

.dot {
  margin: 0 4px;
  color: var(--accent);
}

.lead {
  max-width: 780px;
  margin-top: 10px;
  color: var(--text-dim);
  font-size: 13.5px;
  line-height: 1.9;
}

.hero-links {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.control {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  padding: 16px 20px;
  flex-wrap: wrap;
}

.control-left {
  display: flex;
  flex-direction: column;
  gap: 7px;
  min-width: 0;
}

.status-line {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.status-title {
  font-size: 15px;
}

.status-stage {
  color: var(--text-faint);
  font-size: 12px;
}

.control-note {
  color: var(--text-faint);
  font-size: 11.5px;
}

.control-right {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: none;
}

.elapsed {
  min-width: 54px;
  text-align: right;
  color: var(--text-dim);
  font-size: 13px;
}

.start {
  min-width: 132px;
}

.notice {
  padding: 9px 14px;
  border: 1px solid rgba(0, 255, 204, 0.22);
  border-radius: var(--radius-sm);
  background: rgba(0, 255, 204, 0.06);
  color: var(--accent);
  font-size: 12.5px;
}

.error-banner {
  padding: 11px 14px;
  border: 1px solid rgba(255, 93, 115, 0.3);
  border-radius: var(--radius-sm);
  background: rgba(255, 93, 115, 0.08);
  color: #ffc2ca;
  font-size: 12.5px;
  line-height: 1.8;
}

.error-banner strong {
  color: var(--danger);
}

.error-hint {
  color: rgba(255, 194, 202, 0.7);
}

.workflow-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
  gap: 14px;
  align-items: start;
}

.detail-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr);
  gap: 14px;
  align-items: start;
}

.pipeline {
  padding: 18px 20px;
}

.pipeline-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.pipeline-head .hint {
  color: var(--text-faint);
  font-size: 11px;
}

.pipeline-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px 22px;
  margin: 16px 0 0;
  padding: 0;
  list-style: none;
}

.pipeline-list li {
  display: flex;
  gap: 12px;
}

.idx {
  color: var(--accent-3);
  font-family: var(--mono);
  font-size: 11px;
  padding-top: 2px;
}

.pipeline-list strong {
  color: var(--text);
  font-size: 13px;
}

.pipeline-list p {
  margin-top: 3px;
  color: var(--text-faint);
  font-size: 12px;
  line-height: 1.75;
}

@media (max-width: 980px) {
  .workflow-grid,
  .detail-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 680px) {
  .control {
    align-items: flex-start;
  }

  .control-right {
    width: 100%;
    justify-content: space-between;
  }

  .pipeline-list {
    grid-template-columns: 1fr;
  }

  .create {
    padding-top: 24px;
  }
}
</style>
