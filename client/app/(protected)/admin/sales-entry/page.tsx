import { AdminGuard } from "@/components/admin/AdminGuard";
import { SalesEntryContent } from "@/components/sales/SalesEntryContent";
import { DashboardShell } from "@/components/layout/DashboardShell";

export default function SalesEntryPage() {
  return (
    <DashboardShell
      title="Sales Entry"
      subtitle="Add new sales records to the dashboard"
      showFinancialYearSelect={false}
    >
      <AdminGuard>
        <SalesEntryContent />
      </AdminGuard>
    </DashboardShell>
  );
}
