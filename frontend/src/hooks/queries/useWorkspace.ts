import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { workspaceApi, type FileNode } from "@/lib/api/workspace";

export const workspaceKeys = {
  files: (workspacePath?: string) => ["workspace", "files", workspacePath ?? "default"] as const,
  file: (path: string, workspacePath?: string) => ["workspace", "file", path, workspacePath ?? "default"] as const,
};

export function useWorkspaceFiles(workspacePath?: string) {
  return useQuery({
    queryKey: workspaceKeys.files(workspacePath),
    queryFn: () => workspaceApi.listFiles(workspacePath),
  });
}

export function useReadFile(path: string, workspacePath?: string) {
  return useQuery({
    queryKey: workspaceKeys.file(path, workspacePath),
    queryFn: () => workspaceApi.readFile(path, workspacePath),
    enabled: Boolean(path),
  });
}

export function useWriteFile(workspacePath?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ path, content }: { path: string; content: string }) => workspaceApi.writeFile(path, content, workspacePath),
    onSuccess: (_, { path }) => {
      qc.invalidateQueries({ queryKey: workspaceKeys.file(path, workspacePath) });
      qc.invalidateQueries({ queryKey: workspaceKeys.files(workspacePath) });
    },
  });
}
