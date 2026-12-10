import { api } from "../../api/client";
import { PropertyCard } from "../../components/PropertyCard";
import { Pagination } from "../../components/Pagination";
import { qs, clear } from "../../components/dom";
import type { Paginated, PropertyRow } from "../../api/types";

interface State {
  q: string;
  type: string;
  campus: string;
  page: number;
  page_size: number;
}

export async function initStudentBrowse(): Promise<void> {
  const grid = qs<HTMLElement>("#grid");
  const pagSlot = qs<HTMLElement>("#pagination-slot");
  const totalEl = qs<HTMLElement>("#total-count");
  const search = qs<HTMLInputElement>("#search");
  const typeSel = qs<HTMLSelectElement>("#filter-type");
  const campusSel = qs<HTMLSelectElement>("#filter-campus");

  const state: State = { q: "", type: "", campus: "", page: 1, page_size: 9 };
  let debounceTimer: number | undefined;

  async function load(): Promise<void> {
    clear(grid);
    for (let i = 0; i < 6; i++) grid.append(skeletonCard());

    try {
      const data: Paginated<PropertyRow> = await api.listProperties({
        q: state.q, type: state.type as never,
        page: state.page, page_size: state.page_size
      });

      clear(grid);
      if (data.results.length === 0) {
        const empty = document.createElement("div");
        empty.className = "k-card p-10 col-span-3 text-center text-body text-text-secondary";
        empty.textContent = "No rooms match your filters. Try a wider price range or another campus.";
        grid.append(empty);
      } else {
        for (const r of data.results) {
          grid.append(PropertyCard(r, (id) => {
            window.location.href = `/student/properties/${id}/`;
          }));
        }
      }

      totalEl.textContent = `${data.count} propert${data.count === 1 ? "y" : "ies"} available`;
      clear(pagSlot);
      pagSlot.append(Pagination({
        page: data.page, pageSize: data.page_size, total: data.count,
        onPage: (p) => { state.page = p; void load(); }
      }));
    } catch (err) {
      clear(grid);
      const errCard = document.createElement("div");
      errCard.className = "k-card p-6 col-span-3 text-center text-body text-text-secondary";
      errCard.textContent = `Could not load properties: ${String(err)}`;
      grid.append(errCard);
    }
  }

  search.addEventListener("input", () => {
    if (debounceTimer !== undefined) window.clearTimeout(debounceTimer);
    debounceTimer = window.setTimeout(() => {
      state.q = search.value; state.page = 1; void load();
    }, 300);
  });

  typeSel.addEventListener("change", () => { state.type = typeSel.value; state.page = 1; void load(); });
  campusSel.addEventListener("change", () => { state.campus = campusSel.value; state.page = 1; void load(); });

  await load();
}

function skeletonCard(): HTMLElement {
  const wrap = document.createElement("article");
  wrap.className = "k-card overflow-hidden animate-pulse";
  wrap.innerHTML = `
    <div class="h-40 bg-bg-sidebar"></div>
    <div class="p-4 space-y-2">
      <div class="h-4 w-3/4 bg-bg-sidebar rounded"></div>
      <div class="h-3 w-1/2 bg-bg-sidebar rounded"></div>
      <div class="h-3 w-2/3 bg-bg-sidebar rounded"></div>
    </div>`;
  return wrap;
}
