import { api } from "../../api/client";
import { DataTable, renderSkeleton } from "../../components/DataTable";
import { Pagination } from "../../components/Pagination";
import { qs, clear } from "../../components/dom";
import { openAddPropertyDrawer } from "./addProperty";
import { openImportModal } from "./importCsv";
import type { Paginated, PropertyRow } from "../../api/types";

interface State {
  q: string;
  type: string;
  status: string;
  page: number;
  page_size: number;
}

export async function initPortfolio(): Promise<void> {
  const tbody = qs<HTMLTableSectionElement>("#table-body");
  const pagSlot = qs<HTMLElement>("#pagination-slot");
  const totalEl = qs<HTMLElement>("#total-count");
  const search = qs<HTMLInputElement>("#search");
  const typeSel = qs<HTMLSelectElement>("#filter-type");
  const statusSel = qs<HTMLSelectElement>("#filter-status");

  const state: State = { q: "", type: "", status: "", page: 1, page_size: 8 };
  let debounceTimer: number | undefined;

  async function load(): Promise<void> {
    renderSkeleton(tbody);
    try {
      const data: Paginated<PropertyRow> = await api.listProperties({
        q: state.q, type: state.type as never, status: state.status as never,
        page: state.page, page_size: state.page_size
      });
      DataTable({
        tbody, rows: data.results, sortKey: "title", sortDir: "asc",
        onSort: () => {}, onView: (id) => { window.location.href = `/portfolio/properties/${id}/`; }
      });
      totalEl.textContent = `Total ${data.count}`;
      clear(pagSlot);
      pagSlot.append(Pagination({
        page: data.page, pageSize: data.page_size, total: data.count,
        onPage: (p) => { state.page = p; void load(); }
      }));
    } catch (err) {
      clear(tbody);
      const tr = document.createElement("tr");
      const td = document.createElement("td");
      td.colSpan = 7;
      td.className = "px-6 py-16 text-center text-body text-text-secondary";
      td.textContent = `Could not load properties: ${String(err)}`;
      tr.append(td);
      tbody.append(tr);
    }
  }

  search.addEventListener("input", () => {
    if (debounceTimer !== undefined) window.clearTimeout(debounceTimer);
    debounceTimer = window.setTimeout(() => {
      state.q = search.value; state.page = 1; void load();
    }, 300);
  });
  typeSel.addEventListener("change", () => { state.type = typeSel.value; state.page = 1; void load(); });
  statusSel.addEventListener("change", () => { state.status = statusSel.value; state.page = 1; void load(); });

  document.querySelectorAll<HTMLElement>("[data-action='add-property']").forEach((btn) =>
    btn.addEventListener("click", () => openAddPropertyDrawer(() => void load())));
  document.querySelectorAll<HTMLElement>("[data-action='import']").forEach((btn) =>
    btn.addEventListener("click", () => openImportModal(() => void load())));

  await load();
}
