import type { Paginated, PropertyQuery, PropertyRow } from "./types";
import { mockApi, createProperty as mockCreate, importCsv as mockImport, USE_MOCK } from "./mock";

export const api = {
  async listProperties(q: PropertyQuery): Promise<Paginated<PropertyRow>> {
    if (USE_MOCK) return mockApi.listProperties(q);
    throw new Error("Real API not wired yet");
  },
  async createProperty(payload: unknown): Promise<PropertyRow> {
    if (USE_MOCK) return mockCreate(payload as Parameters<typeof mockCreate>[0]);
    throw new Error("Real API not wired yet");
  },
  async importCsv(rows: Array<Record<string, string>>, dryRun: boolean) {
    if (USE_MOCK) return mockImport(rows, dryRun);
    throw new Error("Real API not wired yet");
  }
};
