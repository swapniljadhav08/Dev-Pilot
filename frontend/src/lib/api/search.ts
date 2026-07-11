import { apiClient, unwrap } from "./client";

export interface SearchResults {
  workItems?: SearchResultItem[];
  docs?: SearchResultItem[];
  repositories?: SearchResultItem[];
}

export interface SearchResultItem {
  id: string;
  type: "workitem" | "doc" | "repository";
  title: string;
  description?: string;
  status?: string;
  priority?: string;
  projectId?: string;
}

export const searchApi = {
  async search(query: string, category = "all"): Promise<SearchResults> {
    const res = await apiClient.get("/search", { params: { q: query, category } });
    return unwrap<SearchResults>(res.data) ?? {};
  },
};
