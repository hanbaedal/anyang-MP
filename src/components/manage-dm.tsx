"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";

type SolapiStatus = {
  configured?: boolean;
  authOk?: boolean;
  from?: string | null;
  error?: string;
  balance?: { balance?: number; point?: number };
};

const field =
  "w-full rounded-md border border-input bg-card px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function ManageDm() {
  const [solapi, setSolapi] = useState<SolapiStatus | null>(null);
  const [to, setTo] = useState("");
  const [subject, setSubject] = useState("");
  const [text, setText] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const res = await fetch("/api/manage/dm");
      const json = (await res.json()) as { solapi?: SolapiStatus };
      if (!cancelled && json.solapi) setSolapi(json.solapi);
    })().catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  const cash = (solapi?.balance?.balance || 0) + (solapi?.balance?.point || 0);
  const blocked = Boolean(solapi) && (!solapi?.authOk || cash <= 0);

  async function onSend(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const form = new FormData();
      form.set("to", to);
      form.set("subject", subject);
      form.set("text", text);
      if (image) form.set("image", image);
      const res = await fetch("/api/manage/dm", { method: "POST", body: form });
      const json = (await res.json()) as {
        ok?: boolean;
        error?: string;
        to?: string;
        type?: string;
        count?: number;
      };
      if (!res.ok || !json.ok) {
        setMessage(json.error || "발송에 실패했습니다.");
        return;
      }
      setMessage(
        `발송 요청 완료 · ${json.type ?? "문자"} ${json.count ?? 1}건 → ${json.to ?? ""}`.trim(),
      );
      setText("");
      setSubject("");
      setImage(null);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="site-container space-y-6 py-10">
      {solapi ? (
        <p
          className={
            solapi.authOk && cash > 0
              ? "rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-900"
              : "rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800"
          }
        >
          {!solapi.authOk
            ? `솔라피 미연결 · ${solapi.error || "문자 발송 설정을 확인해 주세요."}`
            : cash <= 0
              ? `솔라피 연결됨(발신 ${solapi.from ?? "—"}) · 잔액 0원 — 콘솔에서 충전해야 발송됩니다.`
              : `솔라피 연결됨 · 발신 ${solapi.from ?? "—"} · 잔액 ${solapi.balance?.balance ?? 0}원`}
        </p>
      ) : null}

      <form onSubmit={onSend} className="mx-auto max-w-xl space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="dm-to" className="text-sm font-medium">
            수신번호
          </label>
          <textarea
            id="dm-to"
            required
            rows={3}
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className={field}
            placeholder={"01012345678\n여러 번호는 줄바꿈 또는 쉼표"}
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="dm-subject" className="text-sm font-medium">
            제목 (LMS·MMS)
          </label>
          <input
            id="dm-subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className={field}
            maxLength={40}
            placeholder="선택"
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="dm-text" className="text-sm font-medium">
            본문
          </label>
          <textarea
            id="dm-text"
            required
            rows={8}
            value={text}
            onChange={(e) => setText(e.target.value)}
            className={field}
            maxLength={1900}
          />
          <p className="text-xs text-muted-foreground">{text.length} / 1900</p>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="dm-image" className="text-sm font-medium">
            MMS 이미지 (JPG · 최대 200KB · 선택)
          </label>
          <input
            id="dm-image"
            type="file"
            accept="image/jpeg,.jpg,.jpeg"
            className="block w-full text-sm"
            onChange={(e) => setImage(e.target.files?.[0] ?? null)}
          />
          {image ? <p className="text-xs text-muted-foreground">{image.name} ({Math.ceil(image.size / 1024)}KB)</p> : null}
        </div>
        {blocked ? (
          <p className="text-sm text-red-700">솔라피 연결·잔액을 확인한 뒤에 발송할 수 있습니다.</p>
        ) : null}
        {message ? <p className="text-sm">{message}</p> : null}
        <Button type="submit" disabled={busy || blocked}>
          {busy ? "보내는 중…" : image ? "MMS 발송" : "문자 발송"}
        </Button>
      </form>
    </div>
  );
}
