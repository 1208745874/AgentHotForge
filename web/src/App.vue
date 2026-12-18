<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { RouterLink, RouterView } from "vue-router";
import { fetchRunList } from "./api/agent";

type Health = "checking" | "online" | "offline";

const health = ref<Health>("checking");
const healthText = computed(() => {
  if (health.value === "checking") return "连接后端中";
  if (health.value === "online") return "后端已连接";
  return "后端未连接";
});

async function checkHealth() {
  health.value = "checking";
  try {
    await fetchRunList();
    health.value = "online";
  } catch {
    health.value = "offline";
  }
}

onMounted(checkHealth);
</script>

<template>
  <div class="app-shell">
    <header class="app-header">
      <div class="container header-inner">
        <RouterLink class="brand" to="/" aria-label="返回创意工坊首页">
          <span class="brand-mark">梗</span>
          <span class="brand-text">
            <strong>三生万梗</strong>
            <small>多 Agent 热点创意工坊</small>
          </span>
        </RouterLink>

        <nav class="nav" aria-label="主导航">
          <RouterLink
            to="/"
            class="nav-link"
            active-class=""
            exact-active-class="active"
          >
            <span class="nav-icon">✦</span>创意工坊
          </RouterLink>
          <RouterLink to="/materials" class="nav-link">
            <span class="nav-icon">◈</span>热点素材池
          </RouterLink>
          <RouterLink to="/history" class="nav-link">
            <span class="nav-icon">▤</span>历史档案
          </RouterLink>
        </nav>

        <button
          class="health"
          :class="health"
          type="button"
          :title="healthText + '（点击重新检测）'"
          @click="checkHealth"
        >
          <span class="health-dot" />
          <span class="health-text">{{ healthText }}</span>
        </button>
      </div>
    </header>

    <main class="app-main">
      <RouterView />
    </main>

    <footer class="app-footer">
      <div class="container footer-inner">
        <span>三生万梗 · 多 Agent 梗指南热点创意工坊</span>
        <span class="footer-meta">洞察 Agent → 策划 Agent → 创作 Agent · SSE 实时编排</span>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.app-shell {
  display: flex;
  min-height: 100vh;
  flex-direction: column;
}

.app-header {
  position: sticky;
  top: 0;
  z-index: 50;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  background: rgba(11, 11, 16, 0.82);
  backdrop-filter: blur(16px);
}

.header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  height: 68px;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.brand-mark {
  display: grid;
  width: 38px;
  height: 38px;
  place-items: center;
  border-radius: 12px;
  border: 1px solid rgba(0, 255, 204, 0.35);
  background: linear-gradient(145deg, rgba(0, 255, 204, 0.16), rgba(124, 140, 255, 0.12));
  color: var(--accent);
  font-size: 18px;
  font-weight: 800;
  box-shadow: 0 0 22px rgba(0, 255, 204, 0.16);
}

.brand-text {
  display: flex;
  flex-direction: column;
  line-height: 1.2;
}

.brand-text strong {
  font-size: 18px;
  letter-spacing: 0.06em;
}

.brand-text small {
  color: var(--text-faint);
  font-size: 11px;
  letter-spacing: 0.12em;
}

.nav {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px;
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.02);
}

.nav-link {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 8px 14px;
  border-radius: 9px;
  color: var(--text-dim);
  font-size: 13.5px;
  transition: color 0.18s ease, background 0.18s ease;
}

.nav-link:hover {
  color: var(--text);
  background: rgba(255, 255, 255, 0.04);
}

.nav-link.active {
  color: #04120f;
  background: linear-gradient(135deg, var(--accent), #78ffe8);
  font-weight: 650;
  box-shadow: 0 6px 18px rgba(0, 255, 204, 0.2);
}

.nav-icon {
  font-size: 11px;
  opacity: 0.9;
}

.health {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 7px 12px;
  border: 1px solid var(--border);
  border-radius: 99px;
  background: rgba(255, 255, 255, 0.02);
  color: var(--text-dim);
  font-size: 12px;
  cursor: pointer;
  transition: border-color 0.18s ease, color 0.18s ease;
}

.health:hover {
  border-color: var(--border-strong);
  color: var(--text);
}

.health-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--text-faint);
}

.health.checking .health-dot {
  background: var(--warn);
  box-shadow: 0 0 8px rgba(255, 191, 71, 0.7);
  animation: pulse 1.2s ease-in-out infinite;
}

.health.online .health-dot {
  background: var(--ok);
  box-shadow: 0 0 8px rgba(56, 232, 160, 0.75);
}

.health.offline .health-dot {
  background: var(--danger);
  box-shadow: 0 0 8px rgba(255, 93, 115, 0.75);
}

.health.online .health-text {
  color: var(--ok);
}

.health.offline .health-text {
  color: var(--danger);
}

@keyframes pulse {
  50% {
    opacity: 0.4;
  }
}

.app-main {
  flex: 1;
}

.app-footer {
  margin-top: 56px;
  border-top: 1px solid rgba(255, 255, 255, 0.05);
  color: var(--text-faint);
  font-size: 12px;
}

.footer-inner {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 8px;
  padding-top: 20px;
  padding-bottom: 24px;
}

.footer-meta {
  color: var(--text-faint);
}

@media (max-width: 900px) {
  .health-text {
    display: none;
  }

  .health {
    padding: 9px;
  }
}

@media (max-width: 780px) {
  .header-inner {
    height: auto;
    flex-wrap: wrap;
    padding-top: 12px;
    padding-bottom: 12px;
    gap: 12px;
  }

  .nav {
    order: 3;
    width: 100%;
    justify-content: space-between;
  }

  .nav-link {
    flex: 1;
    justify-content: center;
    padding: 8px 6px;
  }
}
</style>
