import { createFileRoute } from "@tanstack/react-router";
import { RepositoriesPage } from "@/pages/RepositoriesPage";

export const Route = createFileRoute("/repositories")({ component: RepositoriesPage });
