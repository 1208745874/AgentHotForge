import type { CreativeRecord, IterationVersion } from "../types/view";
import type { SourceMaterial } from "../types/api";
import { fileStamp, formatDateTime } from "./date";
import { stripMarkers, truncate } from "./text";

export type ExportKey = "plain" | "markdown" | "xiaohongshu" | "storyboard" | "douyin";

export interface ExportFormat {
  key: ExportKey;
  label: string;
  hint: string;
  build: (record: CreativeRecord) => string;
}

function safeName(value: string): string {
  return value.replace(/[\\/:*?"<>|\s]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 40) || "创意方案";
}

export function exportFileName(record: CreativeRecord, key: ExportKey): string {
  const base = safeName(record.topic || "创意方案");
  const stamp = fileStamp();
  if (key === "storyboard") return `${base}-分镜表-${stamp}.md`;
  if (key === "douyin") return `${base}-抖音脚本-${stamp}.md`;
  if (key === "xiaohongshu") return `${base}-小红书文案-${stamp}.txt`;
  if (key === "markdown") return `${base}-完整方案-${stamp}.md`;
  return `${base}-成品-${stamp}.txt`;
}

function sourceLines(record: CreativeRecord): string[] {
  if (record.sources.length === 0) return ["- 暂无溯源信息"];
  return record.sources.map((source) => {
    const parts = [
      `番剧：${source.anime_name || "—"}`,
      `采集时间：${formatDateTime(source.anime_created_at)}`,
      `相关文章：${source.article_titles.length > 0 ? source.article_titles.join("、") : "无"}`,
    ];
    return `- ${parts.join("｜")}`;
  });
}

function iterationBlocks(record: CreativeRecord): string[] {
  return record.iterations.map((version) => {
    const header = `V${version.version}（自评 ${version.score} 分）`;
    const reason = version.reason ? `\n扣分原因：${version.reason}` : "";
    return `#### ${header}${reason}\n\n${version.content}`;
  });
}

function metaLine(record: CreativeRecord): string {
  return [
    record.format ? `内容形式：${record.format}` : "",
    record.createdAt ? `生成时间：${formatDateTime(record.createdAt)}` : "",
  ]
    .filter(Boolean)
    .join("｜");
}

export function toPlainText(record: CreativeRecord): string {
  return [
    `${record.topic || "未命名创意"}${record.format ? `（${record.format}）` : ""}`,
    metaLine(record),
    "",
    "【素材溯源】",
    ...sourceLines(record),
    "",
    "【洞察报告】",
    stripMarkers(record.insightReport) || "暂无",
    "",
    "【创意策划案】",
    stripMarkers(record.plan) || "暂无",
    "",
    "【迭代记录】",
    ...(record.iterations.length > 0
      ? record.iterations.map((version) => `V${version.version}（${version.score} 分）`)
      : ["暂无"]),
    "",
    "【最终成品】",
    record.finalContent || "暂无",
  ].join("\n");
}

export function toMarkdown(record: CreativeRecord): string {
  const iterations = iterationBlocks(record);
  return [
    `# ${record.topic || "未命名创意"}`,
    "",
    `> ${metaLine(record)}`,
    "",
    "## 素材溯源",
    "",
    ...sourceLines(record),
    "",
    "## 洞察报告",
    "",
    record.insightReport || "_暂无_",
    "",
    "## 创意策划案",
    "",
    record.plan || "_暂无_",
    "",
    "## 迭代记录",
    "",
    ...(iterations.length > 0 ? iterations.flatMap((block) => [block, ""]) : ["_暂无_", ""]),
    "## 最终成品",
    "",
    record.finalContent || "_暂无_",
    "",
  ].join("\n");
}

const XHS_EMOJI = ["✨", "🔥", "💡", "🎬", "🫶", "💥", "🌈", "🎯"];

export function toXiaohongshu(record: CreativeRecord): string {
  const paragraphs = (record.finalContent || "")
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
  const body = paragraphs
    .slice(0, 8)
    .map((paragraph, index) => `${XHS_EMOJI[index % XHS_EMOJI.length]} ${stripMarkers(paragraph)}`)
    .join("\n\n");

  const tags = new Set<string>(["#二次元", "#动漫", "#创意工坊"]);
  if (record.topic) tags.add(`#${record.topic.replace(/[\s#，。！？!?、:：;；"'“”‘’（）()《》<>]/g, "")}`);
  for (const source of record.sources) {
    if (source.anime_name) tags.add(`#${source.anime_name.replace(/\s/g, "")}`);
  }

  return [
    `标题：${truncate(record.topic || "今日份二次元脑洞", 20)}`,
    "",
    body || "（成品内容为空）",
    "",
    "——",
    Array.from(tags).slice(0, 8).join(" "),
  ].join("\n");
}

interface Shot {
  scene: string;
  line: string;
}

/** 优先解析【画面】/【台词】，否则按空行切分段落兜底。 */
export function extractShots(content: string): Shot[] {
  const normalized = (content || "").replace(/\r\n?/g, "\n").trim();
  if (!normalized) return [];

  const shots: Shot[] = [];
  let current: Shot | null = null;
  const lines = normalized.split("\n").map((line) => line.trim()).filter(Boolean);

  const pushCurrent = () => {
    if (current && (current.scene || current.line)) shots.push(current);
  };

  for (const line of lines) {
    const sceneMatch = line.match(/^[【[]\s*画面\s*[】\]]?\s*[：:]\s*(.*)$/);
    const lineMatch = line.match(/^[【[]\s*台词\s*[】\]]?\s*[：:]\s*(.*)$/);
    const extraMatch = line.match(/^[【[]\s*(?:音效|旁白|字幕|BGM)\s*[】\]]?\s*[：:]\s*(.*)$/i);

    if (sceneMatch) {
      pushCurrent();
      current = { scene: sceneMatch[1] ?? "", line: "" };
    } else if (lineMatch) {
      if (!current) current = { scene: "", line: "" };
      current.line = [current.line, lineMatch[1] ?? ""].filter(Boolean).join("\n");
    } else if (extraMatch) {
      if (!current) current = { scene: "", line: "" };
      current.line = [current.line, extraMatch[1] ?? ""].filter(Boolean).join("\n");
    } else if (current) {
      current.scene = [current.scene, line].filter(Boolean).join(" ");
    } else {
      current = { scene: line, line: "" };
    }
  }
  pushCurrent();

  if (shots.length <= 1) {
    const paragraphs = normalized.split(/\n{2,}/).map((part) => part.trim()).filter(Boolean);
    if (paragraphs.length > 1) {
      return paragraphs.map((paragraph) => ({ scene: paragraph, line: "" }));
    }
  }

  return shots;
}

function escapeCell(value: string): string {
  return value.replace(/\|/g, "\\|").replace(/\n/g, "<br>");
}

export function toStoryboard(record: CreativeRecord): string {
  const shots = extractShots(record.finalContent);
  const rows =
    shots.length > 0
      ? shots.map((shot, index) => {
          const scene = escapeCell(stripMarkers(shot.scene) || "—");
          const line = escapeCell(stripMarkers(shot.line) || "—");
          return `| ${String(index + 1).padStart(2, "0")} | ${scene} | ${line} |`;
        })
      : ["| 01 | （无分镜内容） | — |"];

  return [
    `# ${record.topic || "未命名创意"} · 视频脚本分镜表`,
    "",
    `> ${metaLine(record)}`,
    "",
    "| 镜号 | 画面 | 台词 / 旁白 |",
    "| --- | --- | --- |",
    ...rows,
    "",
    "## 素材溯源",
    "",
    ...sourceLines(record),
    "",
  ].join("\n");
}

export function toDouyinScript(record: CreativeRecord): string {
  const shots = extractShots(record.finalContent);
  const fallback: Shot[] = [{ scene: record.finalContent || "（成品内容为空）", line: "" }];
  const list = shots.length > 0 ? shots : fallback;

  let cursor = 0;
  const blocks = list.map((shot, index) => {
    const text = `${shot.scene} ${shot.line}`;
    const seconds = Math.max(2, Math.min(15, Math.round(text.length / 4.5) || 3));
    const start = cursor;
    cursor += seconds;
    return [
      `## 镜头 ${index + 1}（${start}-${cursor}s）`,
      "",
      `画面：${stripMarkers(shot.scene) || "—"}`,
      `台词：${stripMarkers(shot.line) || "—"}`,
      "",
    ].join("\n");
  });

  return [
    `# ${record.topic || "未命名创意"} · 抖音短视频脚本`,
    "",
    `> ${metaLine(record)}｜预计时长 ${cursor}s`,
    "",
    "## 0-3s 钩子",
    "",
    `开场直接抛出话题：${record.topic || "未命名创意"}。用一句反常识结论或强情绪吐槽抓住注意力。`,
    "",
    "## 分镜脚本",
    "",
    ...blocks,
    "## 发布信息",
    "",
    `话题标签：${["#二次元", "#动漫", "#创意工坊", record.topic ? `#${record.topic}` : ""]
      .filter(Boolean)
      .join(" ")}`,
    "",
  ].join("\n");
}

export const EXPORT_FORMATS: ExportFormat[] = [
  { key: "plain", label: "纯文本", hint: "适合直接粘贴", build: toPlainText },
  { key: "markdown", label: "Markdown", hint: "完整方案文档", build: toMarkdown },
  { key: "xiaohongshu", label: "小红书文案", hint: "标题 + emoji + 话题标签", build: toXiaohongshu },
  { key: "storyboard", label: "分镜表", hint: "Markdown 表格", build: toStoryboard },
  { key: "douyin", label: "抖音脚本", hint: "钩子 + 分镜 + 时长", build: toDouyinScript },
];

export function downloadText(filename: string, content: string, mime = "text/plain;charset=utf-8"): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // 继续走降级方案
  }

  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "readonly");
    textarea.style.position = "fixed";
    textarea.style.top = "-1000px";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand("copy");
    textarea.remove();
    return ok;
  } catch {
    return false;
  }
}

export function iterationLabel(version: IterationVersion): string {
  return `V${version.version} · 自评 ${version.score} 分`;
}

export function sourceCount(sources: SourceMaterial[]): number {
  return sources.reduce((sum, source) => sum + source.article_titles.length, 0);
}
