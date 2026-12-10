import { h } from "./dom";
import { formatNaira } from "../utils/format";
import type { PropertyRow } from "../api/types";

export interface CardData extends PropertyRow {
  price_from?: string;
}

export function PropertyCard(row: CardData, onView: (id: number) => void): HTMLElement {
  const img = h("div", {
    className: "h-40 bg-bg-sidebar border-b border-border flex items-center justify-center text-text-secondary rounded-t-card overflow-hidden"
  });
  if (row.cover_image) {
    img.append(h("img", { src: row.cover_image, alt: "", className: "h-full w-full object-cover" }));
  } else {
    img.append(h("span", { className: "text-label" }, "NO IMAGE"));
  }

  const pill = h("span", {
    className: row.status === "occupied"
      ? "k-pill bg-status-occupied-bg text-status-occupied-text"
      : "k-pill bg-status-vacant-bg text-status-vacant-text"
  },
    h("span", { className: "inline-block h-1.5 w-1.5 rounded-full bg-current" }),
    row.status_label
  );

  const body = h("div", { className: "p-4 space-y-2" },
    h("div", { className: "flex items-start justify-between gap-2" },
      h("div", { className: "min-w-0" },
        h("h3", { className: "text-row-name font-semibold truncate" }, row.title),
        h("p", { className: "text-[12px] text-text-secondary truncate" }, row.address)
      ),
      pill
    ),
    h("p", { className: "text-[12px] text-text-secondary" },
      row.nearest_campus ?? "—",
      row.distance_km !== null && row.distance_km !== undefined ? ` · ${row.distance_km} km` : ""
    ),
    h("div", { className: "flex items-end justify-between pt-2" },
      h("div", {},
        h("p", { className: "text-[11px] text-text-secondary uppercase tracking-wide" }, "From"),
        h("p", { className: "text-body font-semibold" }, row.price_from ? formatNaira(row.price_from) : "—")
      ),
      h("div", { className: "text-right" },
        h("p", { className: "text-[11px] text-text-secondary uppercase tracking-wide" }, "Rooms"),
        h("p", { className: "text-body font-medium" }, String(row.units))
      )
    ),
    h("button", {
      type: "button",
      className: "k-btn k-btn--dark k-btn--sm w-full justify-center mt-2",
      onClick: () => onView(row.id)
    }, "View details")
  );

  return h("article", { className: "k-card overflow-hidden flex flex-col" }, img, body);
}
