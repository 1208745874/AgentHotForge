import { Router } from "express";


import { streamCreationFlow } from "../graph/orchestrator.js"; 

import { getAllCreativeRuns, getCreativeRunById } from "../database/play_creative_run.js";

import { getLogsByRunId } from "../database/play_agent_log.js";


const router = Router()

// ==========================================
// 接口 1：触发 AI 流水线（SSE 流式推流）
// ==========================================
router.post("/generate", async (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  const runId = Date.now().toString();
  console.log(`\n[API] 前端触发流水线，任务 ID: ${runId}`);

  let isTimeout = false;
  const timeoutTimer = setTimeout(() => {
    isTimeout = true;
    res.write(`data: {"status": "error", "message": "执行超时(90s)"}\n\n`);
    res.end();
    console.log(`[API] 任务 ${runId} 超时`);
  }, 90000);

  try {
    // 🌟 核心：直接消费生成器，无需关心落库逻辑
    for await (const chunk of streamCreationFlow(runId)) {
      if (isTimeout) break;

      // 把当前的全量状态推给前端
      const payload = {
        status: "running",
        runId: runId,
        state: chunk,
      };
      res.write(`data: ${JSON.stringify(payload)}\n\n`);
    }

    if (!isTimeout) {
      clearTimeout(timeoutTimer);
      res.write(`data: {"status": "done", "runId": "${runId}"}\n\n`);
      res.end();
      // 注意：落库已经在 orchestrator 的 streamCreationFlow 内部自动完成了
    }
  } catch (error) {
    clearTimeout(timeoutTimer);
    console.error("[API] 运行失败:", error);
    if (!isTimeout) {
      res.write(`data: {"status": "error", "message": "${String(error)}"}\n\n`);
      res.end();
    }
  }
});



// ==========================================
// 接口 2：获取历史列表（轻量，不带长文本）
// ==========================================
router.get("/history", (req, res) => {
  try {
    const rows = getAllCreativeRuns();
    res.json({ success: true, data: rows });
  } catch (error) {
    res.status(500).json({ success: false, error: String(error) });
  }
});




// ==========================================
// 接口 3：获取某次任务详情（用于回放）
// ==========================================
router.get("/history/:runId", (req, res) => {
  try {
    const { runId } = req.params;
    const run = getCreativeRunById(runId);
    const logs = getLogsByRunId(runId);

    if (!run) {
      return res.status(404).json({ success: false, error: "未找到该记录" });
    }
    
    res.json({ 
      success: true, 
      data: {
        ...run,
        brainstorm_board: JSON.parse(run.brainstorm_board || "[]"),
        source_materials: JSON.parse(run.source_materials || "[]"),
        logs // 把 Agent 的执行日志一并返回，前端直接渲染对话
      } 
    });
  } catch (error) {
    res.status(500).json({ success: false, error: String(error) });
  }
});


//导出
export default router