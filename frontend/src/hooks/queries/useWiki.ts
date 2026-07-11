import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { wikiApi, type DocPage } from "@/lib/api/wiki";

export const wikiKeys = {
  list: (projectId: string) => ["wiki", "list", projectId] as const,
  detail: (pageId: string) => ["wiki", "detail", pageId] as const,
  versions: (pageId: string) => ["wiki", "versions", pageId] as const,
};

export function useWikiPages(projectId: string) {
  return useQuery({
    queryKey: wikiKeys.list(projectId),
    queryFn: () => wikiApi.listForProject(projectId),
    enabled: Boolean(projectId),
  });
}

export function useWikiPage(pageId: string) {
  return useQuery({
    queryKey: wikiKeys.detail(pageId),
    queryFn: () => wikiApi.getPage(pageId),
    enabled: Boolean(pageId),
  });
}

export function useWikiVersions(pageId: string) {
  return useQuery({
    queryKey: wikiKeys.versions(pageId),
    queryFn: () => wikiApi.getVersions(pageId),
    enabled: Boolean(pageId),
  });
}

export function useCreateWikiPage(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { title: string; content: string; parentId: string | null }) => 
      wikiApi.createPage({ ...payload, projectId }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: wikiKeys.list(projectId) });
    },
  });
}

export function useUpdateWikiPage(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ pageId, title, content, parentId }: { pageId: string; title: string; content: string; parentId: string | null }) =>
      wikiApi.updatePage(pageId, { title, content, parentId }),
    onSuccess: (_, { pageId }) => {
      qc.invalidateQueries({ queryKey: wikiKeys.list(projectId) });
      qc.invalidateQueries({ queryKey: wikiKeys.detail(pageId) });
      qc.invalidateQueries({ queryKey: wikiKeys.versions(pageId) });
    },
  });
}

export function useDeleteWikiPage(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (pageId: string) => wikiApi.deletePage(pageId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: wikiKeys.list(projectId) });
    },
  });
}
