export type PropertyType = "self_contain" | "shared_room" | "room_in_flat" | "hostel";
export type PropertyStatus = "occupied" | "vacant";

export interface PropertyRow {
  id: number;
  title: string;
  address: string;
  neighborhood: string;
  cover_image: string | null;
  type: PropertyType;
  type_label: string;
  status: PropertyStatus;
  status_label: string;
  units: number;
  occupancy_rate: number;
  fees_due: string;
  is_verified: boolean;
  nearest_campus: string | null;
  distance_km: number | null;
}

export interface Paginated<T> {
  count: number;
  page: number;
  page_size: number;
  total_pages: number;
  results: T[];
}

export interface PropertyQuery {
  q?: string;
  type?: PropertyType | "";
  status?: PropertyStatus | "";
  ordering?: string;
  page?: number;
  page_size?: number;
}
