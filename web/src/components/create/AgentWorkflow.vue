<script setup lang="ts">
import { computed } from "vue";
import StatusPill from "../common/StatusPill.vue";
import { STAGE_META, stageIndex } from "../../composables/useGeneration";
import type { Phase, Stage } from "../../types/view";

const props = withDefaults(
  defineProps<{
    stage: Stage;
    phase: Phase;
    elapsedText?: string;
    runId?: string;
    error?: string;
  }>(),
  {
    elapsedText: "0.0s",
    runId: "",
    error: "",
  },
);

const current = computed(() => {
  if (props.phase === "done") return STAGE_META.length - 1;
  return stageIndex(props.stage);
});

const isRunning = computed(() => props.phase === "running");

const liveText = computed(() => {
  if (props.phase === "error") return props.error || "编排中断";
  if (props.phase === "idle") return "等待开始";
  if (props.phase === "done") return "终稿已生成";
  if (props.stage === "creation") return "写作 · 自评 · 修改迭代中";
  if (props.stage === "planning") return "生成角度并匹配内容形式中";
  return "分析热点素材与关键词中";
});

const progress = computed(() => {
  if (props.phase === "done") return 100;
  if (props.phase === "idle") return 0;
  return Math.round((current.value / (STAGE_META.length - 1)) * 100);
});

function stepStatus(index: number): "done" | "active" | "pending" {
  if (props.phase === "done") return "done";
  if (index < current.value) return "done";
  if (index === current.value) return "active";
  return "pending";
}
</script>

<template>
  <section class="workflow panel">
    <header class="head">
      <div>
        <p class="eyebrow">SOP 编排引擎</p>
        <h2 class="title">Agent 工作流</h2>
      </div>
      <div class="head-meta">
        <StatusPill
          :text="isRunning ? '运行中' : phase === 'done' ? '已完成' : phase === 'error' ? '已中断' : '未开始'"
          :tone="isRunning ? 'cyan' : phase === 'done' ? 'ok' : phase === 'error' ? 'danger' : 'neutral'"
          dot
        />
        <span class="elapsed">{{ elapsedText }}</span>
      </div>
    </header>

    <div class="progress-track" aria-hidden="true">
      <div class="progress-fill" :style="{ width: `${progress}%` }" />
    </div>

    <ol class="steps">
      <li v-for="(meta, index) in STAGE_META" :key="meta.key" class="step" :class="stepStatus(index)">
        <div class="rail">
          <div class="node">
            <span v-if="stepStatus(index) === 'done'">✓</span>
            <span v-else-if="stepStatus(index) === 'active' && isRunning" class="spin" />
            <span v-else>{{ index + 1 }}</span>
          </div>
          <div v-if="index < STAGE_META.length - 1" class="line" />
        </div>

        <div class="step-body">
          <div class="step-head">
            <strong class="step-name">{{ meta.label }}</strong>
            <StatusPill :text="meta.agent" :tone="meta.tone" />
          </div>
          <p class="step-hint">{{ meta.hint }}</p>

          <div v-if="stepStatus(index) === 'active'" class="live" :class="{ danger: phase === 'error' }">
            <span class="live-dot" />
            {{ liveText }}
          </div>
          <div v-else-if="stepStatus(index) === 'done'" class="done-note">
            {{ index === STAGE_META.length - 1 ? "编排完成" : "阶段已完成" }}
          </div>
        </div>
      </li>
    </ol>

    <footer class="foot">
      <span class="mono">runId</span>
      <code class="run-id">{{ runId || "等待生成后分配" }}</code>
    </footer>
  </section>
</template>

<style scoped>
.workflow {
  padding: 20px 22px 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.eyebrow {
  color: var(--text-faint);
  font-size: 10.5px;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}

.title {
  margin-top: 2px;
  font-size: 16px;
}

.head-meta {
  display: flex;
  align-items: center;
  gap: 10px;
}

.elapsed {
  color: var(--text-dim);
  font-family: var(--mono);
  font-size: 12.5px;
}

.progress-track {
  height: 3px;
  border-radius: 99px;
  background: rgba(255, 255, 255, 0.06);
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, var(--accent), var(--accent-3), var(--accent-2));
  transition: width 0.4s ease;
}

.steps {
  display: flex;
  flex-direction: column;
  gap: 0;
  margin: 0;
  padding: 0;
  list-style: none;
}

.step {
  display: flex;
  gap: 13px;
}

.rail {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 26px;
  flex: none;
}

.node {
  display: grid;
  width: 24px;
  height: 24px;
  place-items: center;
  border-radius: 50%;
  border: 1px solid var(--border);
  background: var(--bg-soft);
  color: var(--text-faint);
  font-size: 11px;
  font-weight: 650;
}

.line {
  flex: 1;
  width: 1px;
  min-height: 18px;
  background: var(--border);
  margin: 3px 0;
}

.step.done .node {
  border-color: rgba(56, 232, 160, 0.45);
  background: rgba(56, 232, 160, 0.12);
  color: var(--ok);
}

.step.done .line {
  background: rgba(56, 232, 160, 0.3);
}

.step.active .node {
  border-color: rgba(0, 255, 204, 0.55);
  background: var(--accent-soft);
  color: var(--accent);
  box-shadow: 0 0 0 4px rgba(0, 255, 204, 0.06);
}

.step-body {
  flex: 1;
  min-width: 0;
  padding: 2px 0 18px;
}

.step:last-child .step-body {
  padding-bottom: 4px;
}

.step-head {
  display: flex;
  align-items: center;
  gap: 9px;
  flex-wrap: wrap;
}

.step-name {
  font-size: 13.5px;
  color: var(--text-dim);
}

.step.active .step-name,
.step.done .step-name {
  color: var(--text);
}

.step-hint {
  margin-top: 3px;
  color: var(--text-faint);
  font-size: 12px;
}

.live {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  margin-top: 7px;
  padding: 4px 10px;
  border-radius: 99px;
  border: 1px solid rgba(0, 255, 204, 0.24);
  background: rgba(0, 255, 204, 0.07);
  color: var(--accent);
  font-size: 11.5px;
}

.live.danger {
  border-color: rgba(255, 93, 115, 0.3);
  background: rgba(255, 93, 115, 0.08);
  color: var(--danger);
}

.live-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
  animation: blink 1.2s ease-in-out infinite;
}

.done-note {
  margin-top: 5px;
  color: var(--text-faint);
  font-size: 11.5px;
}

@keyframes blink {
  50% {
    opacity: 0.3;
  }
}

.foot {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-top: 10px;
  border-top: 1px solid rgba(255, 255, 255, 0.05);
  font-size: 11.5px;
  color: var(--text-faint);
}

.run-id {
  font-family: var(--mono);
  color: var(--text-dim);
  word-break: break-all;
}
</style>
