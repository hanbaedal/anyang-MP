import type { CSSProperties } from "react";
import { pageSlotFuneralDocsField } from "@/lib/funeral-docs-cms";
import type { FuneralDocsKo, FuneralDocsKoField } from "@/lib/cms-types";
import { FUNERAL_BURIAL_ROWS, FUNERAL_CREMATION_ROWS } from "@/lib/funeral-docs-types";
import {
  FUNERAL_DOC_BG_FIELD,
  funeralDocBoxCssVars,
  type FuneralDocBox,
} from "@/lib/funeral-doc-box-color";
import { PastelBox } from "@/components/pastel-box";
import { cn } from "@/lib/utils";

function DocList({
  box,
  caption,
  captionField,
  rows,
  labels,
  bgColor,
  cmsEditMarkers = false,
}: {
  box: FuneralDocBox;
  caption: string;
  captionField: FuneralDocsKoField;
  rows: FuneralDocsKoField[];
  labels: Record<FuneralDocsKoField, string>;
  bgColor?: string;
  cmsEditMarkers?: boolean;
}) {
  const vars = funeralDocBoxCssVars(bgColor);
  return (
    <PastelBox
      className="overflow-hidden p-0"
      data-funeral-doc-box={box}
      style={Object.keys(vars).length ? (vars as CSSProperties) : undefined}
    >
      <div className="border-b border-[color:var(--pastel-chrome-border)] px-4 py-3 md:px-5">
        <h2
          {...(cmsEditMarkers ? { "data-cms-key": pageSlotFuneralDocsField("funeral", captionField) } : {})}
          className="text-xl font-semibold text-[color:var(--pastel-chrome-fg)]"
        >
          {caption}
        </h2>
      </div>
      <ul>
        {rows.map((field, index) => (
          <li
            key={field}
            {...(cmsEditMarkers ? { "data-cms-key": pageSlotFuneralDocsField("funeral", field) } : {})}
            className={cn(
              "border-b border-[color:var(--pastel-chrome-border)]/70 px-4 py-3 font-medium leading-7 text-[color:var(--pastel-chrome-fg)] last:border-b-0 md:px-5",
              index % 2 === 1 && "funeral-doc-stripe",
            )}
          >
            {labels[field]}
          </li>
        ))}
      </ul>
    </PastelBox>
  );
}

export function FuneralDocList({
  labels,
  bgColors,
  cmsEditMarkers = false,
}: {
  labels: Record<FuneralDocsKoField, string>;
  bgColors?: FuneralDocsKo;
  cmsEditMarkers?: boolean;
}) {
  return (
    <div className="grid gap-4 md:grid-cols-2 md:gap-6">
      <DocList
        box="burial"
        caption={labels.burialTitle}
        captionField="burialTitle"
        rows={FUNERAL_BURIAL_ROWS}
        labels={labels}
        bgColor={bgColors?.[FUNERAL_DOC_BG_FIELD.burial]}
        cmsEditMarkers={cmsEditMarkers}
      />
      <DocList
        box="cremation"
        caption={labels.cremationTitle}
        captionField="cremationTitle"
        rows={FUNERAL_CREMATION_ROWS}
        labels={labels}
        bgColor={bgColors?.[FUNERAL_DOC_BG_FIELD.cremation]}
        cmsEditMarkers={cmsEditMarkers}
      />
    </div>
  );
}
