import type { CSSProperties } from "react";
import { funeralCardGradientCssVars } from "@/lib/funeral-doc-box-color";

export function FuneralGradientPreview({
  bgFrom,
  bgTo,
  bgDir,
  sample,
}: {
  bgFrom: string;
  bgTo: string;
  bgDir?: string;
  sample: string;
}) {
  const vars = funeralCardGradientCssVars({ bgFrom, bgTo, bgDir });
  return (
    <div
      className="flex h-16 items-center justify-center rounded-xl border px-3 text-center text-sm font-semibold"
      style={{
        color: "var(--pastel-chrome-fg, #002b50)",
        ...(vars as CSSProperties),
      }}
    >
      {sample}
    </div>
  );
}
