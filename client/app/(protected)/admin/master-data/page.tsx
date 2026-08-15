import { AdminGuard } from "@/components/admin/AdminGuard";
import { MasterDataAdminContent } from "@/components/admin/master-data/MasterDataAdminContent";
import { DashboardShell } from "@/components/layout/DashboardShell";

export default function MasterDataAdminPage() {
  return (
    <DashboardShell
      title="Master Data"
      subtitle="Add or edit reference data with review and email verification"
      showFinancialYearSelect={false}
    >
      <AdminGuard>
        <MasterDataAdminContent />
      </AdminGuard>
    </DashboardShell>
  );
}
