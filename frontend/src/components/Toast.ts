// Simple bottom-right toast. Auto-dismisses after 3.5s.
import { h, icon } from "./dom";

export type ToastKind = "success" | "error" | "info";

export function showToast(message: string, kind: ToastKind = "info"): void {
  const container = ensureContainer();
  const bg = kind === "success" ? "bg-status-occupied-bg text-status-occupied-text"
    : kind === "error" ? "bg-status-vacant-bg text-status-vacant-text"
    : "bg-btn-dark text-white";
  const toast = h("div", {
    className: `${bg} px-4 py-3 rounded-control shadow-frame flex items-center gap-2 text-body`
  },
    icon(kind === "success" ? "check" : "close", 16),
    h("span", {}, message)
  );
  container.append(toast);
  setTimeout(() => toast.remove(), 3500);
}

function ensureContainer(): HTMLElement {
  let c = document.getElementById("toast-container");
  if (!c) {
    c = h("div", {
      id: "toast-container",
      className: "fixed bottom-6 right-6 z-50 flex flex-col gap-2"
    });
    document.body.append(c);
  }
  return c;
}
