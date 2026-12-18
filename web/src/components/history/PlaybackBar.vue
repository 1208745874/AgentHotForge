<script setup lang="ts">
const props = defineProps<{
  visibleCount: number;
  total: number;
  playing: boolean;
  progress: number;
  speed: number;
  speedOptions: number[];
}>();

const emit = defineEmits<{
  (event: "toggle"): void;
  (event: "replay"): void;
  (event: "show-all"): void;
  (event: "speed", value: number): void;
}>();
</script>

<template>
  <div class="playback">
    <div class="controls">
      <button type="button" class="btn play" @click="emit('toggle')">
        {{ playing ? "⏸ 暂停" : "▶ 播放" }}
      </button>
      <button type="button" class="btn" @click="emit('replay')">↺ 重播</button>
      <button type="button" class="btn" @click="emit('show-all')">⤓ 显示全部</button>

      <div class="speeds" role="group" aria-label="播放倍速">
        <button
          v-for="option in speedOptions"
          :key="option"
          type="button"
          class="speed"
          :class="{ active: option === speed }"
          @click="emit('speed', option)"
        >
          {{ option }}×
        </button>
      </div>

      <span class="counter mono">{{ visibleCount }} / {{ total }}</span>
    </div>

    <div class="bar" aria-hidden="true">
      <div class="bar-fill" :style="{ width: `${progress}%` }" />
    </div>
  </div>
</template>

<style scoped>
.playback {
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.play {
  min-width: 90px;
}

.controls .btn {
  padding: 6px 11px;
  font-size: 12px;
}

.speeds {
  display: inline-flex;
  gap: 2px;
  padding: 2px;
  border: 1px solid var(--border);
  border-radius: 8px;
}

.speed {
  padding: 4px 8px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--text-dim);
  font-family: var(--mono);
  font-size: 11px;
  cursor: pointer;
}

.speed.active {
  background: var(--accent-soft);
  color: var(--accent);
}

.counter {
  margin-left: auto;
  color: var(--text-faint);
  font-size: 11px;
}

.bar {
  height: 3px;
  border-radius: 99px;
  background: rgba(255, 255, 255, 0.06);
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--accent), var(--accent-3));
  transition: width 0.25s ease;
}
</style>
