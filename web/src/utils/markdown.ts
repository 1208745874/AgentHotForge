// 轻量 Markdown 解析：只处理生成内容里真实出现的语法（标题、加粗、行内代码、
// 引用、列表、分隔线、代码块）。不引入第三方依赖，也不使用 v-html。
export interface MdInline {
  text: string;
  strong?: boolean;
  code?: boolean;
}

export type MdBlock =
  | { type: "heading"; level: 1 | 2 | 3 | 4; inlines: MdInline[] }
  | { type: "paragraph"; inlines: MdInline[] }
  | { type: "quote"; inlines: MdInline[] }
  | { type: "list"; ordered: boolean; items: MdInline[][] }
  | { type: "code"; text: string }
  | { type: "hr" };

const INLINE_PATTERN = /(\*\*[^*]+\*\*|`[^`]+`)/g;

export function parseInline(source: string): MdInline[] {
  const runs: MdInline[] = [];
  let cursor = 0;

  for (const match of source.matchAll(INLINE_PATTERN)) {
    const index = match.index ?? 0;
    if (index > cursor) runs.push({ text: source.slice(cursor, index) });

    const token = match[0];
    if (token.startsWith("**")) {
      runs.push({ text: token.slice(2, -2), strong: true });
    } else {
      runs.push({ text: token.slice(1, -1), code: true });
    }
    cursor = index + token.length;
  }

  if (cursor < source.length) runs.push({ text: source.slice(cursor) });
  return runs;
}

export function parseMarkdown(source: string): MdBlock[] {
  const lines = (source ?? "").replace(/\r\n?/g, "\n").split("\n");
  const blocks: MdBlock[] = [];

  let paragraph: string[] = [];
  let quote: string[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;
  let code: string[] | null = null;

  const flushParagraph = () => {
    if (paragraph.length === 0) return;
    blocks.push({ type: "paragraph", inlines: parseInline(paragraph.join("\n")) });
    paragraph = [];
  };

  const flushQuote = () => {
    if (quote.length === 0) return;
    blocks.push({ type: "quote", inlines: parseInline(quote.join("\n")) });
    quote = [];
  };

  const flushList = () => {
    if (!list) return;
    blocks.push({
      type: "list",
      ordered: list.ordered,
      items: list.items.map((item) => parseInline(item)),
    });
    list = null;
  };

  const flushAll = () => {
    flushParagraph();
    flushQuote();
    flushList();
  };

  for (const rawLine of lines) {
    const line = rawLine.trimEnd();

    if (line.trim().startsWith("```")) {
      if (code !== null) {
        blocks.push({ type: "code", text: code.join("\n") });
        code = null;
      } else {
        flushAll();
        code = [];
      }
      continue;
    }

    if (code !== null) {
      code.push(rawLine);
      continue;
    }

    if (line.trim() === "") {
      flushAll();
      continue;
    }

    const heading = /^(#{1,6})\s+(.*)$/.exec(line);
    if (heading) {
      flushAll();
      blocks.push({
        type: "heading",
        level: Math.min(4, heading[1].length) as 1 | 2 | 3 | 4,
        inlines: parseInline(heading[2].trim()),
      });
      continue;
    }

    if (/^\s*(---+|\*\*\*+|___+)\s*$/.test(line)) {
      flushAll();
      blocks.push({ type: "hr" });
      continue;
    }

    const quoted = /^>\s?(.*)$/.exec(line);
    if (quoted) {
      flushParagraph();
      flushList();
      quote.push(quoted[1]);
      continue;
    }

    const bullet = /^\s*([-*+]|\d+[.)])\s+(.*)$/.exec(line);
    if (bullet) {
      flushParagraph();
      flushQuote();
      const ordered = /\d/.test(bullet[1]);
      if (!list || list.ordered !== ordered) {
        flushList();
        list = { ordered, items: [bullet[2]] };
      } else {
        list.items.push(bullet[2]);
      }
      continue;
    }

    flushQuote();
    flushList();
    paragraph.push(line);
  }

  if (code !== null && code.length > 0) blocks.push({ type: "code", text: code.join("\n") });
  flushAll();

  return blocks;
}
