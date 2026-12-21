import { DashboardContent } from "@/components/dashboard/DashboardContent";
import { DashboardShell } from "@/components/layout/DashboardShell";

export default function Home() {
  return (
    <DashboardShell>
      <DashboardContent />
    </DashboardShell>
  );
}
