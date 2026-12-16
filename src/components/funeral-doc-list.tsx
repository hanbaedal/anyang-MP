import { pageSlotFuneralDocsField } from "@/lib/funeral-docs-cms";
import type { FuneralDocsKoField } from "@/lib/cms-types";
import { FUNERAL_BURIAL_ROWS, FUNERAL_CREMATION_ROWS } from "@/lib/funeral-docs-types";
import { PastelBox } from "@/components/pastel-box";
import { cn } from "@/lib/utils";

function DocList({
  caption,
  captionField,
  rows,
  labels,
  cmsEditMarkers = false,
}: {
  caption: string;
  captionField: FuneralDocsKoField;
  rows: FuneralDocsKoField[];
  labels: Record<FuneralDocsKoField, string>;
  cmsEditMarkers?: boolean;
}) {
  return (
    <PastelBox className="overflow-hidden p-0">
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
              index % 2 === 1 && "bg-[color:color-mix(in_srgb,#fff_40%,transparent)]",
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
  cmsEditMarkers = false,
}: {
  labels: Record<FuneralDocsKoField, string>;
  cmsEditMarkers?: boolean;
}) {
  return (
    <div className="grid gap-4 md:grid-cols-2 md:gap-6">
      <DocList
        caption={labels.burialTitle}
        captionField="burialTitle"
        rows={FUNERAL_BURIAL_ROWS}
        labels={labels}
        cmsEditMarkers={cmsEditMarkers}
      />
      <DocList
        caption={labels.cremationTitle}
        captionField="cremationTitle"
        rows={FUNERAL_CREMATION_ROWS}
        labels={labels}
        cmsEditMarkers={cmsEditMarkers}
      />
    </div>
  );
}
