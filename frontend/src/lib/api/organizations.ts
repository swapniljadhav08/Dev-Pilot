import { apiClient, unwrap } from "./client";
import type { Organization } from "@/lib/types";

export interface CreateOrganizationPayload {
  name: string;
  description?: string;
  slug?: string;
}

function slugify(value: string): string {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

export const organizationsApi = {
  async list(): Promise<Organization[]> {
    const res = await apiClient.get("/orgs");
    const data = unwrap<Organization[] | { items: Organization[] }>(res.data);
    return Array.isArray(data) ? data : data.items ?? [];
  },
  async get(id: string): Promise<Organization> {
    const res = await apiClient.get(`/orgs/${id}`);
    return unwrap<Organization>(res.data);
  },
  async create(payload: CreateOrganizationPayload): Promise<Organization> {
    const res = await apiClient.post("/orgs", { name: payload.name, slug: payload.slug ?? slugify(payload.name) });
    return unwrap<Organization>(res.data);
  },
};
