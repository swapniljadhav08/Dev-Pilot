import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { organizationsApi, type CreateOrganizationPayload } from "@/lib/api/organizations";

export const orgKeys = {
  all: ["organizations"] as const,
  detail: (id: string) => ["organizations", id] as const,
};

export function useOrganizations() {
  return useQuery({ queryKey: orgKeys.all, queryFn: () => organizationsApi.list() });
}
export function useOrganization(id: string | undefined) {
  return useQuery({
    queryKey: orgKeys.detail(id ?? ""),
    queryFn: () => organizationsApi.get(id as string),
    enabled: Boolean(id),
  });
}
export function useCreateOrganization() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateOrganizationPayload) => organizationsApi.create(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: orgKeys.all }),
  });
}
