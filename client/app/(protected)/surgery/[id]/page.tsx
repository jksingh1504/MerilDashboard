import { SurgeryDetailContent } from "@/components/surgeries/SurgeryDetailContent";
import { DashboardShell } from "@/components/layout/DashboardShell";

type SurgeryDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function SurgeryDetailPage({ params }: SurgeryDetailPageProps) {
  const { id } = await params;

  return (
    <DashboardShell
      title="Surgery Record"
      subtitle="Complete details for this surgery entry"
      showFinancialYearSelect={false}
    >
      <SurgeryDetailContent recordId={id} />
    </DashboardShell>
  );
}
