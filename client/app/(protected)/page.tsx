import { SalesBarChart } from "@/components/dashboard/SalesBarChart";
import { StatCard } from "@/components/dashboard/StatCard";
import { SurgeryTable } from "@/components/dashboard/SurgeryTable";
import { DashboardShell } from "@/components/layout/DashboardShell";
import {
  dashboardStats,
  monthlySalesData,
  surgeryTableData,
} from "@/lib/sample-data";

export default function Home() {
  return (
    <DashboardShell>
      <div className="space-y-6">
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Sales"
            value={dashboardStats.totalSales}
            subtitle="THR + TKR this period"
            icon="statTotalSales"
            accent="sky"
          />
          <StatCard
            title="THR Surgeries"
            value={dashboardStats.totalThr}
            subtitle="Hip replacement count"
            icon="statThr"
            accent="violet"
          />
          <StatCard
            title="TKR Surgeries"
            value={dashboardStats.totalTkr}
            subtitle="Knee replacement count"
            icon="statTkr"
            accent="rose"
          />
          <StatCard
            title="Active Doctors"
            value={dashboardStats.activeDoctors}
            subtitle="Contributing surgeons"
            icon="statDoctors"
            accent="amber"
          />
        </section>

        <SalesBarChart data={monthlySalesData} />

        <SurgeryTable data={surgeryTableData} />
      </div>
    </DashboardShell>
  );
}
