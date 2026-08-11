import { HeatmapContent } from "@/components/heatmap/HeatmapContent";
import { DashboardShell } from "@/components/layout/DashboardShell";

export default function HeatmapPage() {
  return (
    <DashboardShell
      title="Sales Heatmap"
      subtitle="District-wise sales intensity across Chhattisgarh areas"
    >
      <HeatmapContent />
    </DashboardShell>
  );
}
