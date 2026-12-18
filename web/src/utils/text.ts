export interface TextSection {
  title: string;
  body: string;
}

/** 去掉 Markdown 粗体标记和行首标题符号，保留纯文本语义。 */
export function stripMarkers(value: string): string {
  return value
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/^\s{0,3}#{1,6}\s+/gm, "")
    .replace(/`([^`]+)`/g, "$1");
}

export function collapseWhitespace(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

export function truncate(value: string, maxLength: number): string {
  const text = value.trim();
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength)}…`;
}

export function excerpt(value: string | null | undefined, maxLength = 160): string {
  return truncate(collapseWhitespace(value ?? ""), maxLength);
}

export function firstMeaningfulLine(value: string | null | undefined): string {
  const lines = (value ?? "")
    .split(/\r?\n/)
    .map((line) => collapseWhitespace(line))
    .filter(Boolean);
  return lines[0] ?? "";
}

export function safeJsonParse<T>(value: unknown): T | null {
  if (typeof value !== "string") return null;
  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}

/**
 * 把后端报告文本按【小标题】拆成块，便于分节渲染。
 * 没有小标题时返回单块。
 */
export function splitSections(value: string | null | undefined): TextSection[] {
  const text = (value ?? "").replace(/\r\n?/g, "\n").trim();
  if (!text) return [];

  const sections: TextSection[] = [];
  const pattern = /^【([^】]{1,24})】\s*(.*)$/;
  let title = "";
  let lines: string[] = [];

  const flush = () => {
    if (!title && lines.every((line) => !line.trim())) return;
    sections.push({ title, body: lines.join("\n").trim() });
    lines = [];
  };

  for (const rawLine of text.split("\n")) {
    const line = rawLine.replace(/\s+$/, "");
    const match = line.match(pattern);
    if (match) {
      flush();
      title = match[1] ?? "";
      const rest = (match[2] ?? "").trim();
      lines = rest ? [rest] : [];
    } else {
      lines.push(line);
    }
  }
  flush();

  return sections;
}
