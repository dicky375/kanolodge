// Deterministic mock backend. Replaced by real DRF in Step 16.
import type { Paginated, PropertyQuery, PropertyRow, PropertyStatus, PropertyType } from "./types";

const TYPE_LABEL: Record<PropertyType, string> = {
  self_contain: "Self-contain",
  shared_room: "Shared room",
  room_in_flat: "Room in a flat",
  hostel: "Hostel"
};
const TYPES: PropertyType[] = ["self_contain", "shared_room", "room_in_flat", "hostel"];
const NEIGHBORHOODS = ["Kabuga", "Gyadi-Gyadi", "Hotoro", "Kofar Wambai", "Tarauni", "Nassarawa", "Sabon Gari"];
const TITLES = [
  "Cedar Ridge Hostel", "Greenfield Apartments", "Blue Sky Towers", "Rivers Edge Suites",
  "Crystal Bay Flats", "Golden Valley Homes", "Sunset Hills Lodge", "Kano Student Village",
  "Danladi Court", "Sultan Suites", "Emir Heights", "Kano Garden Lodge",
  "Hausa Court", "Bayajidda Residency", "Dala View Hostel", "Kofar Ruwa Rooms",
  "Sabon Gari Student Hostel", "Tarauni Court", "Nassarawa Student Flats"
];

function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 0xffffffff; };
}

function buildRows(): PropertyRow[] {
  const rand = rng(42);
  const out: PropertyRow[] = [];
  for (let i = 0; i < 19; i++) {
    const type = TYPES[Math.floor(rand() * TYPES.length)] ?? "hostel";
    const unitsTotal = 8 + Math.floor(rand() * 30);
    const occupied = Math.floor(rand() * (unitsTotal + 1));
    const status: PropertyStatus = occupied > 0 ? "occupied" : "vacant";
    const fees = rand() < 0.4 ? String(5000 + Math.floor(rand() * 3) * 5000) + ".00" : "0.00";
    out.push({
      id: i + 1,
      title: TITLES[i] ?? `Property ${i + 1}`,
      address: `${Math.floor(rand() * 200) + 1} ${NEIGHBORHOODS[i % NEIGHBORHOODS.length]} Road, Kano`,
      neighborhood: NEIGHBORHOODS[i % NEIGHBORHOODS.length] ?? "Kabuga",
      cover_image: null,
      type, type_label: TYPE_LABEL[type], status,
      status_label: status === "occupied" ? "Occupied" : "Vacant",
      units: unitsTotal,
      occupancy_rate: Math.round((occupied / unitsTotal) * 100),
      fees_due: fees,
      is_verified: rand() < 0.6,
      nearest_campus: rand() < 0.5 ? "Bayero University Kano" : "Kano State Polytechnic",
      distance_km: Math.round(rand() * 60) / 10
    });
  }
  return out;
}

const DB: PropertyRow[] = buildRows();
const delay = (ms = 120): Promise<void> => new Promise((r) => setTimeout(r, ms));

export const mockApi = {
  async listProperties(q: PropertyQuery): Promise<Paginated<PropertyRow>> {
    await delay();
    const pageSize = Math.min(q.page_size ?? 8, 50);
    const page = Math.max(1, q.page ?? 1);
    const needle = (q.q ?? "").trim().toLowerCase();
    let rows = DB.slice();
    if (needle) rows = rows.filter((r) =>
      r.title.toLowerCase().includes(needle) ||
      r.address.toLowerCase().includes(needle) ||
      r.neighborhood.toLowerCase().includes(needle));
    if (q.type) rows = rows.filter((r) => r.type === q.type);
    if (q.status) rows = rows.filter((r) => r.status === q.status);
    const count = rows.length;
    const total_pages = Math.max(1, Math.ceil(count / pageSize));
    const start = (page - 1) * pageSize;
    return { count, page, page_size: pageSize, total_pages, results: rows.slice(start, start + pageSize) };
  }
};

export interface CreatePayload {
  title?: string; type?: string; address?: string; neighborhood?: string;
  nearest_campus?: string | null; distance_km?: number | null;
  description?: string;
  amenities?: Array<{ id: number; name: string; icon: string }>;
  units_list?: Array<{ id: number; label: string; beds: number; price: string;
    billing_period: string; gender: string; caution_fee: string;
    agent_fee: string; utilities_fee: string; status: string }>;
}

export async function createProperty(payload: CreatePayload): Promise<PropertyRow> {
  await delay(200);
  const occupied = (payload.units_list ?? []).filter((u) => u.status === "occupied").length;
  const unitsTotal = (payload.units_list ?? []).length;
  const row: PropertyRow = {
    id: DB.length + 1,
    title: payload.title ?? "Untitled",
    address: payload.address ?? "",
    neighborhood: payload.neighborhood ?? "",
    cover_image: null,
    type: (payload.type as PropertyType) ?? "self_contain",
    type_label: (payload.type ?? "self_contain").replace("_", " "),
    status: occupied > 0 ? "occupied" : "vacant",
    status_label: occupied > 0 ? "Occupied" : "Vacant",
    units: unitsTotal,
    occupancy_rate: unitsTotal ? Math.round((occupied / unitsTotal) * 100) : 0,
    fees_due: "5000.00",
    is_verified: false,
    nearest_campus: payload.nearest_campus ?? null,
    distance_km: payload.distance_km ?? null
  };
  DB.unshift(row);
  return row;
}

export async function importCsv(rows: Array<Record<string, string>>, dryRun: boolean) {
  await delay(180);
  const errors: Array<{ row: number; field: string; message: string }> = [];
  rows.forEach((r, i) => {
    if (!r.title) errors.push({ row: i + 1, field: "title", message: "Title is required" });
    if (!r.price || Number.isNaN(Number(r.price))) errors.push({ row: i + 1, field: "price", message: "Price must be numeric" });
  });
  return { dry_run: dryRun, valid: errors.length === 0, errors, preview: rows.slice(0, 20) };
}

export const USE_MOCK = true;
