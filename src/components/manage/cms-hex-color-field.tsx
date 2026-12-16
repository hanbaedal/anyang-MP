"use client";

import { useEffect, useState } from "react";
import { normalizeFuneralDocBgColor } from "@/lib/funeral-doc-box-color";

/**
 * 컬러 피커 + #hex 입력 + 기본값 되돌리기.
 * value: "" = 미설정(기본). #rgb / #rrggbb 만 반영하고 나머지는 입력 중 상태로만 둔다.
 * 안치절차 서류 박스 배경 · 단계 카드 그라데이션 시작/끝 색에서 공통 사용.
 */
export function CmsHexColorField({
  label,
  value,
  defaultHex,
  disabled,
  onChange,
  resetLabel = "기본색",
}: {
  label: string;
  value: string;
  /** 미설정일 때 피커에 보여줄 현재 기본 색 */
  defaultHex: string;
  disabled?: boolean;
  onChange: (hex: string) => void;
  resetLabel?: string;
}) {
  const normalized = normalizeFuneralDocBgColor(value);
  const [draft, setDraft] = useState(normalized);
  const draftValid = !draft.trim() || Boolean(normalizeFuneralDocBgColor(draft));

  useEffect(() => {
    setDraft(normalized);
  }, [normalized]);

  function commit(next: string) {
    setDraft(next);
    const hex = normalizeFuneralDocBgColor(next);
    if (hex) onChange(hex);
  }

  return (
    <div className="space-y-1.5 border-b border-border/60 py-2.5">
      <span className="text-sm font-semibold text-primary">{label}</span>
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="color"
          aria-label={`${label} 선택`}
          disabled={disabled}
          value={normalized || defaultHex}
          onChange={(e) => commit(e.target.value)}
          className="h-10 w-12 shrink-0 cursor-pointer rounded-md border border-black/15 bg-transparent p-0.5 disabled:opacity-50"
        />
        <input
          type="text"
          inputMode="text"
          spellCheck={false}
          maxLength={7}
          aria-label={`${label} 16진수`}
          disabled={disabled}
          placeholder={defaultHex}
          value={draft}
          onChange={(e) => commit(e.target.value)}
          onBlur={() => setDraft(normalized)}
          className="h-10 w-28 rounded-md border border-input bg-background px-2 font-mono text-sm disabled:opacity-50"
        />
        <button
          type="button"
          disabled={disabled || !normalized}
          onClick={() => {
            setDraft("");
            onChange("");
          }}
          className="h-10 rounded-md border border-input px-3 text-xs text-primary hover:bg-accent disabled:opacity-40"
        >
          {resetLabel}
        </button>
      </div>
      {!draftValid ? (
        <p className="text-xs text-destructive">#rgb 또는 #rrggbb 형식만 입력할 수 있습니다.</p>
      ) : !normalized ? (
        <p className="text-xs text-muted-foreground">미설정 — 기본 색을 사용합니다.</p>
      ) : null}
    </div>
  );
}
