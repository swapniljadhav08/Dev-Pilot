import { apiClient, unwrap } from "./client";
import type { DocsGenerateRequest, DocsGenerateResponse, HealthStatus } from "@/lib/types";

export const docsApi = {
  async generate(payload: DocsGenerateRequest): Promise<DocsGenerateResponse> {
    const res = await apiClient.post("/docs/generate", {
      projectName: payload.projectId ? `Project ${payload.projectId}` : "DevPilot Workspace",
      description: payload.prompt,
      moduleName: "frontend",
      endpointSummary: payload.prompt,
      className: "Workspace",
      classPurpose: payload.prompt,
      methodName: "generateDocs",
      methodBehavior: payload.prompt,
      decisionTitle: "Documentation Generation",
      decisionRationale: payload.prompt,
      query: payload.prompt,
    });
    const raw = unwrap<Record<string, unknown>>(res.data);
    const readme = String(raw.readme ?? "");
    const apiDoc = String(raw.apiDoc ?? "");
    const architecture = String(raw.architecture ?? "");
    const classDoc = String(raw.classDoc ?? "");
    const methodDoc = String(raw.methodDoc ?? "");
    const decision = String(raw.decision ?? "");
    const searchHits = Array.isArray(raw.searchHits) ? (raw.searchHits as string[]) : [];

    // Combine all non-empty sections into a single markdown document for the UI.
    const content = [readme, apiDoc, architecture, classDoc, methodDoc, decision]
      .filter((s) => s.trim().length > 0)
      .join("\n\n---\n\n");

    return { readme, apiDoc, architecture, classDoc, methodDoc, decision, searchHits, content };
  },
  async health(): Promise<HealthStatus> {
    const res = await apiClient.get("/docs/health");
    return unwrap<HealthStatus>(res.data);
  },
};
