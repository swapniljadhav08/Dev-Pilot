import { useQuery } from "@tanstack/react-query";
import { analyticsApi } from "@/lib/api/analytics";

export function useAnalyticsOverview() {
  return useQuery({ queryKey: ["analytics", "overview"], queryFn: () => analyticsApi.overview() });
}
export function useAnalyticsHealth() {
  return useQuery({ queryKey: ["analytics", "health"], queryFn: () => analyticsApi.health() });
}
