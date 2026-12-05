/** 日付を「2026年11月3日」形式にする */
export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("ja-JP", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
}

/** <time datetime> 属性用の ISO 表記 */
export function formatISO(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** 日記エントリの表示・シェア用タイトル（title が無ければ日付ベース） */
export function getDiaryTitle(date: Date, title?: string): string {
  const trimmed = title?.trim();
  return trimmed ? trimmed : `${formatISO(date)} の日記`;
}

/** 日記エントリの description（未設定時は本文からプレーンテキスト抜粋を生成） */
export function getDiaryDescription(
  date: Date,
  description?: string,
  body?: string,
): string {
  const trimmedDesc = description?.trim();
  if (trimmedDesc) return trimmedDesc;

  if (body) {
    const plain = body
      .replace(/```[\s\S]*?```/g, " ")
      .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/^#{1,6}\s+/gm, "")
      .replace(/^[>\-*+]\s+/gm, "")
      .replace(/[`*_~]/g, "")
      .replace(/\s+/g, " ")
      .trim();
    if (plain) {
      return plain.length > 120 ? `${plain.slice(0, 119)}…` : plain;
    }
  }

  return `${formatDate(date)} の日記。`;
}
