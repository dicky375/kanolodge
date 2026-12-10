import { h, clear } from "./dom";
import { StatusBadge } from "./StatusBadge";
import { OccupancyRing } from "./OccupancyRing";
import { formatNaira } from "../utils/format";
import type { PropertyRow } from "../api/types";

export interface DataTableOpts {
  tbody: HTMLTableSectionElement;
  rows: PropertyRow[];
  sortKey: string;
  sortDir: "asc" | "desc";
  onSort: (key: string) => void;
  onView: (id: number) => void;
}

const COLUMNS: Array<{ key: string; label: string; align?: "left" | "right" }> = [
  { key: "title", label: "Property" },
  { key: "type", label: "Type" },
  { key: "status", label: "Status" },
  { key: "units", label: "Rooms", align: "right" },
  { key: "occupancy", label: "Occupancy Rate" },
  { key: "fees", label: "Fees Due", align: "right" },
  { key: "action", label: "Action", align: "right" }
];

export function DataTable(opts: DataTableOpts): void {
  const { tbody, rows, onView } = opts;
  clear(tbody);

  if (rows.length === 0) {
    const tr = h("tr", {},
      h("td", { colspan: COLUMNS.length, className: "px-6 py-16 text-center text-body text-text-secondary" },
        "No properties match your filters. ",
        h("a", { href: "#", className: "text-brand-green font-medium", onClick: (e: Event) => e.preventDefault() }, "Clear filters")
      )
    );
    tbody.append(tr);
    return;
  }

  for (const r of rows) {
    const thumb = h("div", {
      className: "h-thumb w-thumb rounded-thumb bg-bg-sidebar border border-border flex items-center justify-center text-text-secondary overflow-hidden shrink-0"
    });
    if (r.cover_image) {
      const img = h("img", { src: r.cover_image, alt: "", className: "h-full w-full object-cover" });
      thumb.append(img);
    } else {
      thumb.append(h("span", { className: "text-label" }, "IMG"));
    }

    const nameCell = h("div", { className: "flex items-center gap-3 min-w-0" },
      thumb,
      h("div", { className: "min-w-0" },
        h("p", { className: "text-row-name font-semibold truncate" }, r.title),
        h("p", { className: "text-[12px] text-text-secondary truncate" }, r.address)
      )
    );

    const tr = h("tr", { className: "border-t border-border hover:bg-bg-sidebar/50" },
      h("td", { className: "px-6 py-3" }, nameCell),
      h("td", { className: "px-6 py-3 text-body text-text-secondary" }, r.type_label),
      h("td", { className: "px-6 py-3" }, StatusBadge(r.status, r.status_label)),
      h("td", { className: "px-6 py-3 text-body text-right" }, String(r.units)),
      h("td", { className: "px-6 py-3" }, OccupancyRing(r.occupancy_rate)),
      h("td", { className: "px-6 py-3 text-body text-right font-medium" }, formatNaira(r.fees_due)),
      h("td", { className: "px-6 py-3 text-right" },
        h("button", {
          type: "button",
          className: "k-btn k-btn--dark k-btn--sm",
          onClick: () => onView(r.id)
        }, "View")
      )
    );
    tbody.append(tr);
  }
}

export function renderSkeleton(tbody: HTMLTableSectionElement): void {
  clear(tbody);
  for (let i = 0; i < 6; i++) {
    const tr = h("tr", { className: "border-t border-border" },
      h("td", { className: "px-6 py-4" }, h("div", { className: "flex items-center gap-3" },
        h("div", { className: "h-thumb w-thumb rounded-thumb k-skel" }),
        h("div", { className: "flex-1 space-y-2" },
          h("div", { className: "h-3 w-48 k-skel" }),
          h("div", { className: "h-3 w-32 k-skel" })
        )
      )),
      h("td", { className: "px-6 py-4" }, h("div", { className: "h-3 w-20 k-skel" })),
      h("td", { className: "px-6 py-4" }, h("div", { className: "h-6 w-20 rounded-pill k-skel" })),
      h("td", { className: "px-6 py-4" }, h("div", { className: "h-3 w-8 ml-auto k-skel" })),
      h("td", { className: "px-6 py-4" }, h("div", { className: "h-5 w-12 k-skel" })),
      h("td", { className: "px-6 py-4" }, h("div", { className: "h-3 w-16 ml-auto k-skel" })),
      h("td", { className: "px-6 py-4" }, h("div", { className: "h-7 w-14 rounded-control ml-auto k-skel" }))
    );
    tbody.append(tr);
  }
}
