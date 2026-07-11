import { useQuery } from "@tanstack/react-query";
import { searchApi, type SearchResults } from "@/lib/api/search";

export const searchKeys = {
  all: ["search"] as const,
  query: (q: string, category: string) => ["search", q, category] as const,
};

export function useSearch(query: string, category = "all") {
  return useQuery<SearchResults>({
    queryKey: searchKeys.query(query, category),
    queryFn: () => searchApi.search(query, category),
    enabled: query.length >= 2,
    staleTime: 10_000,
  });
}
