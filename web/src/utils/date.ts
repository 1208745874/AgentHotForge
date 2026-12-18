const DATE_TIME = new Intl.DateTimeFormat("zh-CN", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

const DATE_ONLY = new Intl.DateTimeFormat("zh-CN", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const TIME_ONLY = new Intl.DateTimeFormat("zh-CN", {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

export function toDate(value?: string | null): Date | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDateTime(value?: string | null): string {
  const date = toDate(value);
  return date ? DATE_TIME.format(date) : value || "—";
}

export function formatDate(value?: string | null): string {
  const date = toDate(value);
  return date ? DATE_ONLY.format(date) : value || "—";
}

export function formatTime(value?: string | null): string {
  const date = toDate(value);
  return date ? TIME_ONLY.format(date) : "—";
}

/** 相对时间：刚刚 / N 分钟前 / N 小时前 / N 天前 / 日期。 */
export function formatRelative(value?: string | null): string {
  const date = toDate(value);
  if (!date) return value || "—";
  const diff = Date.now() - date.getTime();
  if (diff < 0) return formatDateTime(value);
  const minute = 60_000;
  const hour = 60 * minute;
  const day = 24 * hour;

  if (diff < minute) return "刚刚";
  if (diff < hour) return `${Math.floor(diff / minute)} 分钟前`;
  if (diff < day) return `${Math.floor(diff / hour)} 小时前`;
  if (diff < 7 * day) return `${Math.floor(diff / day)} 天前`;
  return formatDate(value);
}

export function toTimestamp(value?: string | null): number {
  return toDate(value)?.getTime() ?? 0;
}

/** 取一组 ISO 时间中的最大值。 */
export function maxIso(values: Array<string | null | undefined>): string {
  let latest = "";
  let latestTime = -Infinity;
  for (const value of values) {
    const time = toTimestamp(value);
    if (time > latestTime) {
      latestTime = time;
      latest = value ?? "";
    }
  }
  return latest;
}

/** 文件名用的时间戳：20261211-2035 */
export function fileStamp(date = new Date()): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${pad(
    date.getHours(),
  )}${pad(date.getMinutes())}`;
}
