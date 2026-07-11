import { createFileRoute } from "@tanstack/react-router";
import { WorkItemsPage } from "@/pages/WorkItemsPage";

export const Route = createFileRoute("/work-items")({ component: WorkItemsPage });
