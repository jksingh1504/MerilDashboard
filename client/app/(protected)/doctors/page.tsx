import { DoctorsContent } from "@/components/doctors/DoctorsContent";
import { DashboardShell } from "@/components/layout/DashboardShell";

export default function DoctorsPage() {
  return (
    <DashboardShell
      title="Doctors"
      subtitle="Top performing surgeons by surgery count for the selected financial year"
    >
      <DoctorsContent />
    </DashboardShell>
  );
}
