import { apiClient, unwrap } from "./client";
import type { ChatMessage, HealthStatus } from "@/lib/types";

export interface ChatRequest {
  messages: Array<{ role: ChatMessage["role"]; content: string }>;
  projectId?: string;
  context?: Record<string, unknown>;
  type?: string;
}
export interface ChatResponse {
  message: ChatMessage;
}

export const aiApi = {
  async chat(payload: ChatRequest): Promise<ChatResponse> {
    const question = payload.messages.at(-1)?.content ?? "";
    const res = await apiClient.post("/ai/chat", {
      question,
      workspacePath: (payload.context as { workspacePath?: string } | undefined)?.workspacePath ?? "",
      type: payload.type,
    });
    const raw = unwrap<Record<string, unknown>>(res.data);
    const answer = String(raw.answer ?? raw.content ?? raw.message ?? "");
    return {
      message: {
        id: String(raw.id ?? crypto.randomUUID()),
        role: "assistant",
        content: answer,
        createdAt: new Date().toISOString(),
      },
    };
  },
  async health(): Promise<HealthStatus> {
    const res = await apiClient.get("/ai/health");
    return unwrap<HealthStatus>(res.data);
  },
};
