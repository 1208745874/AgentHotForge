import { computed, onBeforeUnmount, ref, shallowRef } from "vue";
import { startGeneration } from "../api/agent";
import type { AgentState, SSEMessage } from "../types/api";
import type { IterationVersion, Phase, Stage } from "../types/view";

export interface StageMeta {
  key: Stage;
  label: string;
  agent: string;
  hint: string;
  tone: "cyan" | "magenta" | "blue" | "ok";
}

export const STAGE_META: StageMeta[] = [
  { key: "insight", label: "趋势洞察", agent: "洞察 Agent", hint: "分析热点素材，提炼趋势与关键词", tone: "cyan" },
  { key: "planning", label: "创意策划", agent: "策划 Agent", hint: "选定话题，生成角度与内容形式", tone: "magenta" },
  { key: "creation", label: "内容创作", agent: "创作 Agent", hint: "多轮写作、自评与打磨终稿", tone: "blue" },
  { key: "done", label: "已完成", agent: "编排器", hint: "终稿已生成，可导出与复用", tone: "ok" },
];

export function stageIndex(stage: Stage): number {
  const index = STAGE_META.findIndex((item) => item.key === stage);
  return index === -1 ? 0 : index;
}

function normalizeIterations(state: AgentState): IterationVersion[] {
  const drafts = Array.isArray(state.draftHistory) ? state.draftHistory : [];
  return drafts
    .map((draft, index) => ({
      version: Number(draft.version) || index + 1,
      content: String(draft.content ?? ""),
      score: Number(draft.score) || 0,
      reason: "",
      source: "live" as const,
    }))
    .filter((draft) => draft.content);
}

export function useGeneration() {
  const phase = ref<Phase>("idle");
  const state = shallowRef<AgentState>({});
  const liveIterations = ref<IterationVersion[]>([]);
  const error = ref("");
  const elapsedMs = ref(0);
  const runId = ref("");

  let controller: AbortController | null = null;
  let timer: number | null = null;
  let startedAt = 0;

  const stage = computed<Stage>(() => {
    if (phase.value === "done") return "done";
    const current = state.value;
    if (current.finalContent) return "done";
    if (current.plan) return "creation";
    if (current.insightReport || current.topic) return "planning";
    return "insight";
  });

  const currentStageMeta = computed(
    () => STAGE_META.find((item) => item.key === stage.value) ?? STAGE_META[0]!,
  );

  const insights = computed(() => state.value.insightReport ?? "");
  const plan = computed(() => state.value.plan ?? "");
  const finalContent = computed(() => state.value.finalContent ?? "");
  const topic = computed(() => state.value.topic ?? "");
  const format = computed(() => state.value.format ?? "");
  const brainstorm = computed(() => state.value.brainstormBoard ?? []);

  const elapsedText = computed(() => {
    const seconds = elapsedMs.value / 1000;
    return `${seconds.toFixed(1)}s`;
  });

  const isRunning = computed(() => phase.value === "running");

  function stopTimer() {
    if (timer !== null) {
      window.clearInterval(timer);
      timer = null;
    }
    if (startedAt) {
      elapsedMs.value = Date.now() - startedAt;
      startedAt = 0;
    }
  }

  function startElapsed() {
    stopTimer();
    startedAt = Date.now();
    elapsedMs.value = 0;
    timer = window.setInterval(() => {
      elapsedMs.value = Date.now() - startedAt;
    }, 200);
  }

  function applyState(next: AgentState | undefined) {
    state.value = next && typeof next === "object" ? next : {};
    liveIterations.value = normalizeIterations(state.value);
    if (state.value.runId) runId.value = state.value.runId;
  }

  function reset() {
    controller?.abort();
    controller = null;
    stopTimer();
    phase.value = "idle";
    state.value = {};
    liveIterations.value = [];
    error.value = "";
    elapsedMs.value = 0;
    runId.value = "";
  }

  function handleEvent(message: SSEMessage) {
    if (message.status === "running") {
      applyState(message.state);
      return;
    }
    if (message.status === "done") {
      if (message.runId) runId.value = message.runId;
      phase.value = "done";
      stopTimer();
      return;
    }
    if (message.status === "error") {
      error.value = message.message || "生成失败";
      phase.value = "error";
      stopTimer();
    }
  }

  async function start() {
    if (phase.value === "running") return;
    reset();
    phase.value = "running";
    controller = new AbortController();
    startElapsed();

    const current = controller;
    try {
      await startGeneration({ signal: current.signal, onEvent: handleEvent });
      if (phase.value === "running" && !current.signal.aborted) {
        phase.value = error.value ? "error" : "done";
      }
    } catch (errorValue) {
      if (current.signal.aborted) {
        if (phase.value === "running") phase.value = "idle";
      } else if (phase.value === "running") {
        error.value = errorValue instanceof Error ? errorValue.message : "生成失败";
        phase.value = "error";
      }
    } finally {
      if (controller === current) controller = null;
      stopTimer();
    }
  }

  function stop() {
    controller?.abort();
  }

  onBeforeUnmount(() => {
    controller?.abort();
    stopTimer();
  });

  return {
    phase,
    state,
    stage,
    stageMeta: currentStageMeta,
    liveIterations,
    error,
    elapsedMs,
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
    reset,
  };
}
