import { computed, onBeforeUnmount, ref, watch } from "vue";
import type { ComputedRef, Ref } from "vue";
import type { LogEntry } from "../types/view";

export function useLogPlayback(entries: Ref<LogEntry[]> | ComputedRef<LogEntry[]>) {
  const visibleCount = ref(entries.value.length);
  const playing = ref(false);
  const speed = ref(1);
  const speedOptions = [1, 2, 4];

  let timer: number | null = null;

  const total = computed(() => entries.value.length);
  const visibleEntries = computed(() => entries.value.slice(0, visibleCount.value));
  const finished = computed(() => visibleCount.value >= total.value);
  const progress = computed(() => (total.value === 0 ? 0 : (visibleCount.value / total.value) * 100));

  function clearTimer() {
    if (timer !== null) {
      window.clearTimeout(timer);
      timer = null;
    }
  }

  function schedule() {
    clearTimer();
    if (!playing.value) return;
    if (finished.value) {
      playing.value = false;
      return;
    }
    timer = window.setTimeout(() => {
      if (visibleCount.value < total.value) {
        visibleCount.value += 1;
        schedule();
      } else {
        playing.value = false;
      }
    }, Math.max(120, Math.round(700 / speed.value)));
  }

  function play() {
    if (total.value === 0) return;
    if (finished.value) visibleCount.value = 0;
    playing.value = true;
    schedule();
  }

  function pause() {
    playing.value = false;
    clearTimer();
  }

  function toggle() {
    if (playing.value) pause();
    else play();
  }

  function replay() {
    visibleCount.value = 0;
    playing.value = true;
    schedule();
  }

  function showAll() {
    pause();
    visibleCount.value = total.value;
  }

  function setSpeed(value: number) {
    speed.value = value;
    if (playing.value) schedule();
  }

  function reset() {
    pause();
    visibleCount.value = 0;
  }

  watch(
    () => entries.value.length,
    (length) => {
      if (!playing.value) visibleCount.value = length;
    },
  );

  onBeforeUnmount(clearTimer);

  return {
    visibleEntries,
    visibleCount,
    total,
    finished,
    playing,
    progress,
    speed,
    speedOptions,
    play,
    pause,
    toggle,
    replay,
    showAll,
    setSpeed,
    reset,
  };
}
