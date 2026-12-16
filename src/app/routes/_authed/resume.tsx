import { createFileRoute } from "@tanstack/react-router";
import { RequirePermission } from "@/contexts/identity";
import { ResumePage } from "@/contexts/resume";

export const Route = createFileRoute("/_authed/resume")({
  component: () => (
    <RequirePermission anyOf={[]}>
      <ResumePage />
    </RequirePermission>
  ),
});
