import { SurgeriesContent } from "@/components/surgeries/SurgeriesContent";
import { DashboardShell } from "@/components/layout/DashboardShell";

export default function SurgeriesPage() {
  return (
    <DashboardShell
      title="Surgeries"
      subtitle="Browse surgery records for the selected financial year"
    >
      <SurgeriesContent />
    </DashboardShell>
  );
}
