import { useMutation } from "@tanstack/react-query";
import { aiApi, type ChatRequest } from "@/lib/api/ai";
import { docsApi } from "@/lib/api/docs";
import type { DocsGenerateRequest } from "@/lib/types";

export function useChatMutation() {
  return useMutation({ mutationFn: (payload: ChatRequest) => aiApi.chat(payload) });
}
export function useGenerateDocs() {
  return useMutation({ mutationFn: (p: DocsGenerateRequest) => docsApi.generate(p) });
}
