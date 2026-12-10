import { h } from "./dom";

export interface PaginationOpts {
  page: number;
  pageSize: number;
  total: number;
  onPage: (p: number) => void;
}

export function Pagination(opts: PaginationOpts): HTMLElement {
  const { page, pageSize, total, onPage } = opts;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  const btn = (label: string, target: number, disabled: boolean): HTMLButtonElement =>
    h("button", {
      type: "button",
      disabled,
      className: "k-btn k-btn--ghost k-btn--sm",
      onClick: () => onPage(target)
    }, label);

  return h("div", { className: "flex items-center justify-between px-6 py-3 border-t border-border" },
    h("p", { className: "text-body text-text-secondary" }, `Showing ${from} to ${to} of ${total}`),
    h("div", { className: "flex items-center gap-2" },
      btn("Previous", page - 1, page <= 1),
      h("span", { className: "text-body text-text-secondary px-2" }, `Page ${page} of ${totalPages}`),
      btn("Next", page + 1, page >= totalPages)
    )
  );
}
