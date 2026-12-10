import { h } from "./dom";
import type { PropertyStatus } from "../api/types";

export function StatusBadge(status: PropertyStatus, label: string): HTMLElement {
  const styles = status === "occupied"
    ? "bg-status-occupied-bg text-status-occupied-text"
    : "bg-status-vacant-bg text-status-vacant-text";
  return h("span", { className: `k-pill ${styles}` },
    h("span", { className: "inline-block h-1.5 w-1.5 rounded-full bg-current" }),
    label
  );
}
