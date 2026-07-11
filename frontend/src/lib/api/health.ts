import { apiClient, unwrap } from "./client";
import type { HealthStatus } from "@/lib/types";

export const healthApi = {
  async check(): Promise<HealthStatus> {
    const res = await apiClient.get("/health");
    return unwrap<HealthStatus>(res.data);
  },
};
