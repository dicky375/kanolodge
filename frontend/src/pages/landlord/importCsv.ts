// CSV import modal with template download, dry-run preview, per-row errors.
import { h, clear } from "../../components/dom";
import { Drawer } from "../../components/Drawer";
import { showToast } from "../../components/Toast";
import { api } from "../../api/client";

const TEMPLATE = `title,type,address,neighbourhood,campus,distance_km,room_label,beds,price,billing_period
Example Hostel,hostel,12 Example Road,Kabuga,Bayero University Kano,2.4,Room A,2,120000,semester
`;

export function openImportModal(onImported: () => void): void {
  let csvText = "";
  let rows: Array<Record<string, string>> = [];
  let errors: Array<{ row: number; field: string; message: string }> = [];
  let step: "upload" | "preview" = "upload";

  const body = h("div", { className: "p-6 space-y-4" });
  const footer = h("footer", { className: "px-6 py-4 border-t border-border flex items-center justify-between" });

  const drawer = new Drawer({
    title: "Import properties",
    onClose: () => {},
    children: [body, footer]
  });

  const render = (): void => {
    clear(body);
    clear(footer);
    if (step === "upload") {
      body.append(renderUpload());
      footer.append(
        h("a", { href: "#", className: "text-body text-brand-green", onClick: (e: Event) => {
          e.preventDefault();
          downloadTemplate();
        } }, "Download template"),
        h("button", {
          type: "button", className: "k-btn k-btn--dark k-btn--sm",
          onClick: () => void doPreview()
        }, "Upload & preview")
      );
    } else {
      body.append(renderPreview());
      footer.append(
        h("button", { type: "button", className: "k-btn k-btn--ghost k-btn--sm",
          onClick: () => { step = "upload"; render(); } }, "Back"),
        h("button", {
          type: "button", className: "k-btn k-btn--dark k-btn--sm",
          disabled: errors.length > 0,
          onClick: () => void doCommit()
        }, errors.length > 0 ? `Fix ${errors.length} error${errors.length === 1 ? "" : "s"}` : "Import")
      );
    }
  };

  const renderUpload = (): HTMLElement => {
    const fileInput = h("input", { type: "file", accept: ".csv" }) as HTMLInputElement;
    fileInput.addEventListener("change", async () => {
      const f = fileInput.files?.[0];
      if (!f) return;
      csvText = await f.text();
      rows = parseCsv(csvText);
      showToast(`Loaded ${rows.length} rows`, "info");
    });
    return h("div", { className: "space-y-3" },
      h("p", { className: "text-body text-text-secondary" },
        "Upload a CSV with the columns: title, type, address, neighbourhood, campus, distance_km, room_label, beds, price, billing_period."),
      h("div", { className: "border-2 border-dashed border-border rounded-card p-6 text-center" },
        h("p", { className: "text-body text-text-secondary mb-2" }, "Choose a file"),
        fileInput
      )
    );
  };

  const renderPreview = (): HTMLElement => {
    const table = h("table", { className: "w-full text-body" });
    const thead = h("thead", { className: "bg-bg-sidebar/60" });
    const tbody = h("tbody");
    if (rows[0]) {
      const tr = h("tr");
      for (const k of Object.keys(rows[0])) tr.append(h("th", { className: "text-left px-3 py-2 text-table-head text-text-secondary" }, k));
      thead.append(tr);
    }
    rows.forEach((r, i) => {
      const rowErr = errors.find((e) => e.row === i + 1);
      const tr = h("tr", { className: rowErr ? "bg-status-vacant-bg/40" : "" });
      for (const k of Object.keys(r)) tr.append(h("td", { className: "px-3 py-2 border-t border-border" }, r[k] ?? ""));
      tbody.append(tr);
    });
    return h("div", { className: "space-y-3" },
      h("p", { className: "text-body" }, `${rows.length} rows · ${errors.length ? `${errors.length} error${errors.length === 1 ? "" : "s"}` : "no errors"}`),
      h("div", { className: "border border-border rounded-card max-h-64 overflow-auto" }, table),
      ...(errors.length ? [h("div", { className: "bg-status-vacant-bg text-status-vacant-text p-3 rounded-control text-body" },
        ...errors.map((e) => h("p", {}, `Row ${e.row}: ${e.field} — ${e.message}`)))] : [])
    );
  };

  const doPreview = async (): Promise<void> => {
    if (rows.length === 0) { showToast("No CSV loaded", "error"); return; }
    const res = await api.importCsv(rows, true);
    errors = res.errors;
    step = "preview";
    render();
  };

  const doCommit = async (): Promise<void> => {
    const res = await api.importCsv(rows, false);
    if (res.valid) {
      showToast(`Imported ${rows.length} rows`, "success");
      drawer.close();
      onImported();
    } else {
      errors = res.errors;
      render();
    }
  };

  render();
  void (async () => {
    body.append(h("p", { className: "text-[12px] text-text-secondary" }, "Tip: use the template for column order."));
  })();
}

function parseCsv(text: string): Array<Record<string, string>> {
  const lines = text.trim().split(/\r?\n/);
  if (lines.length < 2) return [];
  const headers = lines[0]!.split(",").map((s) => s.trim());
  return lines.slice(1).map((line) => {
    const cells = line.split(",");
    const row: Record<string, string> = {};
    headers.forEach((h, i) => (row[h] = (cells[i] ?? "").trim()));
    return row;
  });
}

function downloadTemplate(): void {
  const blob = new Blob([TEMPLATE], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "kanolodge-properties-template.csv";
  a.click();
  URL.revokeObjectURL(url);
}
