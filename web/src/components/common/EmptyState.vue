<script setup lang="ts">
withDefaults(
  defineProps<{
    icon?: string;
    title: string;
    description?: string;
    compact?: boolean;
  }>(),
  {
    icon: "◍",
    description: "",
    compact: false,
  },
);
</script>

<template>
  <div class="empty" :class="{ compact }">
    <div class="empty-icon" aria-hidden="true">{{ icon }}</div>
    <p class="empty-title">{{ title }}</p>
    <p v-if="description" class="empty-desc">{{ description }}</p>
    <div v-if="$slots.default" class="empty-action">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 48px 24px;
  border: 1px dashed var(--border);
  border-radius: var(--radius);
  background: rgba(255, 255, 255, 0.015);
  text-align: center;
}

.empty.compact {
  padding: 22px 16px;
}

.empty-icon {
  display: grid;
  width: 42px;
  height: 42px;
  place-items: center;
  border-radius: 12px;
  border: 1px solid var(--border);
  background: var(--panel-2);
  color: var(--text-faint);
  font-size: 18px;
}

.empty-title {
  color: var(--text-dim);
  font-size: 14px;
  font-weight: 600;
}

.empty-desc {
  max-width: 460px;
  color: var(--text-faint);
  font-size: 12.5px;
  line-height: 1.7;
}

.empty-action {
  margin-top: 6px;
}
</style>
