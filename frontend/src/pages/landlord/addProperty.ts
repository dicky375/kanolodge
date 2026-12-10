// Add Property drawer — 4-step stepper (spec §9).
import { h, clear } from "../../components/dom";
import { Drawer } from "../../components/Drawer";
import { showToast } from "../../components/Toast";
import { api } from "../../api/client";
import type { PropertyType } from "../../api/types";

interface RoomDraft {
  label: string;
  beds: number;
  price: string;
  billing_period: "year" | "semester" | "month";
  gender: "any" | "male" | "female";
  status: "available" | "occupied";
}

interface Draft {
  title: string;
  type: PropertyType;
  address: string;
  neighborhood: string;
  nearest_campus: string;
  distance_km: string;
  description: string;
  rooms: RoomDraft[];
  amenities: string[];
}

const EMPTY_DRAFT: Draft = {
  title: "",
  type: "self_contain",
  address: "",
  neighborhood: "",
  nearest_campus: "Bayero University Kano",
  distance_km: "",
  description: "",
  rooms: [{ label: "Room A", beds: 1, price: "120000", billing_period: "semester", gender: "any", status: "available" }],
  amenities: []
};

const AMENITIES = ["Water", "Power / generator", "Security", "Wi-Fi", "Kitchen", "Fenced compound"];

export function openAddPropertyDrawer(onCreated: () => void): void {
  const draft: Draft = JSON.parse(JSON.stringify(EMPTY_DRAFT));
  let step = 1;
  let body: HTMLElement;
  let footer: HTMLElement;

  const render = (): void => {
    clear(body);
    clear(footer);
    body.append(renderStep(step, draft, () => render()));
    footer.append(renderFooter(step,
      () => { step = Math.max(1, step - 1); render(); },
      () => {
        const err = validateStep(step, draft);
        if (err) { showToast(err, "error"); return; }
        if (step < 4) { step++; render(); return; }
        void submit(draft).then(() => {
          showToast("Property created — listing fee invoice generated", "success");
          drawer.close();
          onCreated();
        }).catch((e: unknown) => showToast(String(e), "error"));
      }
    ));
  };

  body = h("div", { className: "p-6 space-y-4" });
  footer = h("footer", { className: "px-6 py-4 border-t border-border flex items-center justify-between" });

  const panel = h("div", { className: "flex flex-col h-full" },
    h("div", { className: "p-6 shrink-0" }, h("p", { className: "text-label text-text-secondary uppercase" }, `Step ${step} of 4`)),
    body,
    footer
  );

  const drawer = new Drawer({
    title: "Add Property",
    onClose: () => {},
    children: [panel]
  });

  render();

  function validateStep(s: number, d: Draft): string | null {
    if (s === 1) {
      if (!d.title.trim()) return "Title is required";
      if (!d.address.trim()) return "Address is required";
      if (!d.neighborhood.trim()) return "Neighbourhood is required";
    }
    if (s === 2) {
      if (d.rooms.length === 0) return "At least one room is required";
      for (const r of d.rooms) {
        if (!r.label.trim()) return "Every room needs a label";
        if (!Number.isFinite(Number(r.price)) || Number(r.price) <= 0) return `Room "${r.label}" needs a valid price`;
      }
    }
    return null;
  }
}

async function submit(draft: Draft): Promise<void> {
  await api.createProperty({
    title: draft.title,
    type: draft.type,
    address: draft.address,
    neighborhood: draft.neighborhood,
    nearest_campus: draft.nearest_campus,
    distance_km: draft.distance_km ? Number(draft.distance_km) : null,
    description: draft.description,
    amenities: draft.amenities.map((n, i) => ({ id: i + 1, name: n, icon: n.toLowerCase() })),
    units_list: draft.rooms.map((r, i) => ({
      id: i + 1, label: r.label, beds: r.beds, price: `${r.price}.00`,
      billing_period: r.billing_period, gender: r.gender,
      caution_fee: "0.00", agent_fee: "0.00", utilities_fee: "0.00",
      status: r.status
    }))
  });
}

function renderStep(step: number, draft: Draft, rerender: () => void): HTMLElement {
  if (step === 1) return renderBasics(draft);
  if (step === 2) return renderRooms(draft, rerender);
  if (step === 3) return renderAmenities(draft, rerender);
  return renderReview(draft);
}

function field(label: string, control: HTMLElement): HTMLElement {
  return h("label", { className: "block" },
    h("span", { className: "text-[12px] font-medium text-text-secondary mb-1 block" }, label),
    control
  );
}

function input(value: string, onInput: (v: string) => void, placeholder = ""): HTMLInputElement {
  const el = h("input", { className: "k-input", placeholder });
  el.value = value;
  el.addEventListener("input", () => onInput(el.value));
  return el;
}

function renderBasics(d: Draft): HTMLElement {
  return h("div", { className: "space-y-4" },
    field("Title", input(d.title, (v) => (d.title = v), "e.g. Cedar Ridge Hostel")),
    field("Property type", (() => {
      const sel = h("select", { className: "k-input" });
      for (const [v, l] of [["self_contain", "Self-contain"], ["shared_room", "Shared room"], ["room_in_flat", "Room in a flat"], ["hostel", "Hostel"]] as const) {
        const o = h("option", { value: v }, l);
        if (d.type === v) o.selected = true;
        sel.append(o);
      }
      sel.addEventListener("change", () => (d.type = sel.value as PropertyType));
      return sel;
    })()),
    field("Full address", input(d.address, (v) => (d.address = v), "12 Example Road, Kano")),
    field("Neighbourhood", input(d.neighborhood, (v) => (d.neighborhood = v), "Kabuga")),
    field("Nearest campus", (() => {
      const sel = h("select", { className: "k-input" });
      for (const c of ["Bayero University Kano", "Kano State Polytechnic", "Yusuf Maitama Sule University"]) {
        const o = h("option", { value: c }, c);
        if (d.nearest_campus === c) o.selected = true;
        sel.append(o);
      }
      sel.addEventListener("change", () => (d.nearest_campus = sel.value));
      return sel;
    })()),
    field("Distance to campus (km)", input(d.distance_km, (v) => (d.distance_km = v), "2.4")),
    field("Short description", (() => {
      const ta = h("textarea", { className: "k-input h-24", rows: 3, placeholder: "Walking distance to campus…" });
      ta.value = d.description;
      ta.addEventListener("input", () => (d.description = ta.value));
      return ta;
    })())
  );
}

function renderRooms(d: Draft, rerender: () => void): HTMLElement {
  const rows = h("div", { className: "space-y-3" });
  d.rooms.forEach((r, i) => {
    rows.append(
      h("div", { className: "border border-border rounded-card p-3 space-y-2" },
        h("div", { className: "flex items-center justify-between" },
          h("span", { className: "text-body font-medium" }, `Room ${i + 1}`),
          h("button", {
            type: "button",
            className: "text-[12px] text-text-secondary hover:text-text-primary",
            onClick: () => { d.rooms.splice(i, 1); rerender(); }
          }, "Remove")
        ),
        field("Label", input(r.label, (v) => (r.label = v))),
        h("div", { className: "grid grid-cols-2 gap-3" },
          field("Beds", (() => {
            const el = h("input", { type: "number", className: "k-input", min: 1 });
            el.value = String(r.beds);
            el.addEventListener("input", () => (r.beds = Number(el.value) || 1));
            return el;
          })()),
          field("Price (NGN)", input(r.price, (v) => (r.price = v), "120000"))
        ),
        h("div", { className: "grid grid-cols-2 gap-3" },
          field("Billing", (() => {
            const sel = h("select", { className: "k-input" });
            for (const [v, l] of [["year", "Per year"], ["semester", "Per semester"], ["month", "Per month"]] as const) {
              const o = h("option", { value: v }, l);
              if (r.billing_period === v) o.selected = true;
              sel.append(o);
            }
            sel.addEventListener("change", () => (r.billing_period = sel.value as RoomDraft["billing_period"]));
            return sel;
          })()),
          field("Gender", (() => {
            const sel = h("select", { className: "k-input" });
            for (const [v, l] of [["any", "Any"], ["male", "Male"], ["female", "Female"]] as const) {
              const o = h("option", { value: v }, l);
              if (r.gender === v) o.selected = true;
              sel.append(o);
            }
            sel.addEventListener("change", () => (r.gender = sel.value as RoomDraft["gender"]));
            return sel;
          })())
        )
      )
    );
  });

  return h("div", { className: "space-y-3" },
    rows,
    h("button", {
      type: "button",
      className: "k-btn k-btn--ghost k-btn--sm",
      onClick: () => {
        d.rooms.push({ label: `Room ${String.fromCharCode(65 + d.rooms.length)}`, beds: 1, price: "120000", billing_period: "semester", gender: "any", status: "available" });
        rerender();
      }
    }, "+ Add room")
  );
}

function renderAmenities(d: Draft, rerender: () => void): HTMLElement {
  const list = h("div", { className: "grid grid-cols-2 gap-2" });
  for (const name of AMENITIES) {
    const checked = d.amenities.includes(name);
    const cb = h("input", { type: "checkbox" }) as HTMLInputElement;
    cb.checked = checked;
    cb.addEventListener("change", () => {
      if (cb.checked) d.amenities.push(name);
      else d.amenities = d.amenities.filter((a) => a !== name);
      rerender();
    });
    list.append(
      h("label", { className: "flex items-center gap-2 p-2 border border-border rounded-control cursor-pointer hover:bg-bg-sidebar text-body" },
        cb, name)
    );
  }
  return h("div", { className: "space-y-3" },
    h("p", { className: "text-body text-text-secondary" }, "Choose amenities available at the property."),
    list,
    h("p", { className: "text-[12px] text-text-secondary" }, "Photos upload lands with Cloudinary in Step 16 backend.")
  );
}

function renderReview(d: Draft): HTMLElement {
  const rows: Array<[string, string]> = [
    ["Title", d.title],
    ["Type", d.type.replace("_", " ")],
    ["Address", `${d.address}, ${d.neighborhood}`],
    ["Campus", d.nearest_campus],
    ["Distance", d.distance_km ? `${d.distance_km} km` : "—"],
    ["Rooms", String(d.rooms.length)],
    ["Amenities", d.amenities.length ? d.amenities.join(", ") : "None"],
    ["Listing fee", "₦5,000 (invoiced)"]
  ];
  const list = h("dl", { className: "divide-y divide-border border border-border rounded-card" });
  for (const [k, v] of rows) {
    list.append(h("div", { className: "flex justify-between px-4 py-3 text-body" },
      h("dt", { className: "text-text-secondary" }, k),
      h("dd", { className: "font-medium text-text-primary text-right" }, v)
    ));
  }
  return h("div", { className: "space-y-4" },
    h("p", { className: "text-body text-text-secondary" }, "Review and submit. A listing-fee invoice will be generated."),
    list
  );
}

function renderFooter(step: number, onBack: () => void, onNext: () => void): HTMLElement {
  const back = h("button", {
    type: "button",
    className: `k-btn k-btn--ghost k-btn--sm ${step === 1 ? "invisible" : ""}`,
    onClick: onBack
  }, "Back");
  const next = h("button", {
    type: "button",
    className: "k-btn k-btn--dark k-btn--sm",
    onClick: onNext
  }, step === 4 ? "Submit" : "Continue");
  return h("div", { className: "flex items-center justify-between w-full" }, back, next);
}
