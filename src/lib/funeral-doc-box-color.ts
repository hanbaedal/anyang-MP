export type FuneralDocBox = "burial" | "cremation";

export const FUNERAL_DOC_BOXES: FuneralDocBox[] = ["burial", "cremation"];

export type FuneralDocBgField = "burialBgColor" | "cremationBgColor";

export const FUNERAL_DOC_BG_FIELD: Record<FuneralDocBox, FuneralDocBgField> = {
  burial: "burialBgColor",
  cremation: "cremationBgColor",
};

export const FUNERAL_DOC_BOX_LABEL: Record<FuneralDocBox, string> = {
  burial: "매장시 서류",
  cremation: "화장시 서류",
};

const DEFAULT_FG = "#002b50";
const WHITE = "#ffffff";
const BLACK = "#000000";

/** #rgb / #rrggbb(# 생략 가능)만 허용 → 소문자 #rrggbb. 그 외는 "" (기본색). */
export function normalizeFuneralDocBgColor(raw: unknown): string {
  if (raw === null || raw === undefined) return "";
  const s = String(raw).trim();
  if (!s) return "";
  const hex = s.startsWith("#") ? s.slice(1) : s;
  if (/^[0-9a-fA-F]{3}$/.test(hex)) {
    return `#${hex
      .split("")
      .map((c) => c + c)
      .join("")
      .toLowerCase()}`;
  }
  if (/^[0-9a-fA-F]{6}$/.test(hex)) return `#${hex.toLowerCase()}`;
  return "";
}

function channel(v: number) {
  const c = v / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string) {
  const n = Number.parseInt(hex.slice(1), 16);
  return 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255);
}

function contrast(a: string, b: string) {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** 기본 남색 글자가 읽히면 유지, 아니면 흰색/검정 중 대비가 큰 쪽 */
export function funeralDocBoxTextColor(bg: string): string {
  if (contrast(bg, DEFAULT_FG) >= 4.5) return DEFAULT_FG;
  return contrast(bg, WHITE) >= contrast(bg, BLACK) ? WHITE : BLACK;
}

/** 박스에 붙일 CSS 변수. 미설정/무효면 빈 객체(기존 파스텔 기본 유지). */
export function funeralDocBoxCssVars(raw: unknown): Record<string, string> {
  const bg = normalizeFuneralDocBgColor(raw);
  if (!bg) return {};
  const fg = funeralDocBoxTextColor(bg);
  return {
    "--pastel-chrome-bg": bg,
    "--pastel-chrome-fg": fg,
    "--pastel-chrome-border": `color-mix(in srgb, ${fg} 28%, transparent)`,
    "--funeral-doc-stripe": `color-mix(in srgb, ${fg} 8%, transparent)`,
  };
}

export const FUNERAL_DOC_BOX_CSS_VAR_NAMES = [
  "--pastel-chrome-bg",
  "--pastel-chrome-fg",
  "--pastel-chrome-border",
  "--funeral-doc-stripe",
] as const;

/** 안치절차 단계 카드 그라데이션 (CmsItem.bgFrom/bgTo/bgDir) */
export const FUNERAL_CARD_GRADIENT_DIRS = [
  { value: "to right", label: "가로 →" },
  { value: "to bottom", label: "세로 ↓" },
  { value: "to bottom right", label: "대각선 ↘" },
  { value: "to top right", label: "대각선 ↗" },
] as const;

export type FuneralCardGradientDir = (typeof FUNERAL_CARD_GRADIENT_DIRS)[number]["value"];

export const FUNERAL_CARD_DEFAULT_DIR: FuneralCardGradientDir = "to bottom right";

/** CSS 기본 그라데이션(.fun-orbit-panel--N)의 시작·끝 색 — 편집 시 시작값 */
export const FUNERAL_CARD_DEFAULT_COLORS: [string, string][] = [
  ["#eef6fa", "#9ebfd4"],
  ["#eef8f0", "#8fbf96"],
  ["#fff4ea", "#d8b48e"],
  ["#f6f0fa", "#b8a4cc"],
];

export function funeralCardDefaultColors(index: number): [string, string] {
  return FUNERAL_CARD_DEFAULT_COLORS[((index % 4) + 4) % 4];
}

export function normalizeFuneralCardGradientDir(raw: unknown): FuneralCardGradientDir {
  const s = String(raw ?? "").trim();
  return (FUNERAL_CARD_GRADIENT_DIRS.find((d) => d.value === s)?.value ?? FUNERAL_CARD_DEFAULT_DIR) as FuneralCardGradientDir;
}

export type FuneralCardGradient = { bgFrom: string; bgTo: string; bgDir: FuneralCardGradientDir };

/** 시작·끝 색이 모두 유효할 때만 커스텀. 아니면 undefined(= 기존 기본 그라데이션). */
export function normalizeFuneralCardGradient(raw: {
  bgFrom?: unknown;
  bgTo?: unknown;
  bgDir?: unknown;
}): FuneralCardGradient | undefined {
  const bgFrom = normalizeFuneralDocBgColor(raw.bgFrom);
  const bgTo = normalizeFuneralDocBgColor(raw.bgTo);
  if (!bgFrom || !bgTo) return undefined;
  return { bgFrom, bgTo, bgDir: normalizeFuneralCardGradientDir(raw.bgDir) };
}

function mixHex(a: string, b: string) {
  const na = Number.parseInt(a.slice(1), 16);
  const nb = Number.parseInt(b.slice(1), 16);
  const ch = (shift: number) => Math.round((((na >> shift) & 255) + ((nb >> shift) & 255)) / 2);
  return `#${((ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).padStart(6, "0")}`;
}

export function funeralCardGradientCss(g: FuneralCardGradient) {
  return `linear-gradient(${g.bgDir}, ${g.bgFrom}, ${g.bgTo})`;
}

/** 중간색 기준으로 글자색(남색 유지 / 흰색 / 검정) 자동 선택 */
export function funeralCardGradientCssVars(raw: {
  bgFrom?: unknown;
  bgTo?: unknown;
  bgDir?: unknown;
}): Record<string, string> {
  const g = normalizeFuneralCardGradient(raw);
  if (!g) return {};
  const fg = funeralDocBoxTextColor(mixHex(g.bgFrom, g.bgTo));
  return {
    background: funeralCardGradientCss(g),
    borderColor: `color-mix(in srgb, ${g.bgFrom} 60%, ${g.bgTo})`,
    "--pastel-chrome-fg": fg,
  };
}

export function applyFuneralCardGradientToElement(
  el: HTMLElement,
  raw: { bgFrom?: unknown; bgTo?: unknown; bgDir?: unknown },
) {
  for (const name of ["background", "border-color", "--pastel-chrome-fg"]) el.style.removeProperty(name);
  for (const [name, value] of Object.entries(funeralCardGradientCssVars(raw))) {
    el.style.setProperty(name === "borderColor" ? "border-color" : name, value);
  }
}

export function applyFuneralDocBoxBgToElement(el: HTMLElement, raw: unknown) {
  for (const name of FUNERAL_DOC_BOX_CSS_VAR_NAMES) el.style.removeProperty(name);
  for (const [name, value] of Object.entries(funeralDocBoxCssVars(raw))) {
    el.style.setProperty(name, value);
  }
}
