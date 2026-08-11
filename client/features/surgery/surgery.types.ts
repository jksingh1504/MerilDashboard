export type MonthlyStat = {
  month: string;
  monthLabel: string;
  thr: number;
  tkr: number;
  totalSales: number;
};

export type DoctorStat = {
  doctorName: string;
  thr: number;
  tkr: number;
  totalSurgeries: number;
};

export type FinancialYearStats = {
  success: boolean;
  financialYear: string;
  period: {
    from: string | null;
    to: string | null;
  };
  monthlyStats: MonthlyStat[];
  doctorStats: DoctorStat[];
  summary: {
    totalThr: number;
    totalTkr: number;
    totalSales: number;
  };
};

export type FetchFinancialYearStatsArgs = {
  financialYear: string;
};
