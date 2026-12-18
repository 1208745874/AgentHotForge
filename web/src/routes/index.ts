import { createRouter, createWebHistory } from "vue-router";
import CreateView from "../views/CreateView.vue";

const router = createRouter({
  history: createWebHistory(),
  scrollBehavior: () => ({ top: 0 }),
  routes: [
    {
      path: "/",
      name: "create",
      component: CreateView,
      meta: { title: "创意工坊" },
    },
    {
      path: "/materials",
      name: "materials",
      component: () => import("../views/MaterialsView.vue"),
      meta: { title: "热点素材池" },
    },
    {
      path: "/history",
      name: "history",
      component: () => import("../views/HistoryView.vue"),
      meta: { title: "历史档案" },
    },
    { path: "/:pathMatch(.*)*", redirect: "/" },
  ],
});

router.afterEach((to) => {
  const title = to.meta.title as string | undefined;
  document.title = title ? `${title} · 三生万梗` : "三生万梗 · 多 Agent 热点创意工坊";
});

export default router;
