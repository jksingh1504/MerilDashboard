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

export type AreaStat = {
  area: string;
  thr: number;
  tkr: number;
  totalSales: number;
};

export type ManagerStat = {
  managerName: string;
  thr: number;
  tkr: number;
  totalSales: number;
  areaStats: AreaStat[];
  target: number | null;
  achievementPercent: number | null;
};

export type ManagerSalesStats = {
  success: boolean;
  financialYear: string;
  period: {
    from: string | null;
    to: string | null;
  };
  managerStats: ManagerStat[];
};

export type FetchManagerSalesStatsArgs = {
  financialYear: string;
};

export type DistributorStat = {
  distributorName: string;
  thr: number;
  tkr: number;
  totalSales: number;
};

export type DistributorSalesStats = {
  success: boolean;
  financialYear: string;
  period: {
    from: string | null;
    to: string | null;
  };
  summary: {
    totalThr: number;
    totalTkr: number;
    totalSales: number;
  };
  distributorStats: DistributorStat[];
};

export type FetchDistributorSalesStatsArgs = {
  financialYear: string;
};

export type AssistantStat = {
  assistantName: string;
  thr: number;
  tkr: number;
  totalSales: number;
};

export type AssistantSalesStats = {
  success: boolean;
  financialYear: string;
  period: {
    from: string | null;
    to: string | null;
  };
  summary: {
    totalThr: number;
    totalTkr: number;
    totalSales: number;
  };
  assistantStats: AssistantStat[];
};

export type FetchAssistantSalesStatsArgs = {
  financialYear: string;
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
  areaStats: AreaStat[];
  summary: {
    totalThr: number;
    totalTkr: number;
    totalSales: number;
  };
};

export type FetchFinancialYearStatsArgs = {
  financialYear: string;
};

export type SalesAchievementTargets = Record<string, number>;

export type SalesTargetsResponse = {
  success: boolean;
  targets: SalesAchievementTargets;
};

export type SalesTargetResponse = {
  success: boolean;
  financialYear: string;
  target: number | null;
};

export type UpsertSalesTargetArgs = {
  financialYear: string;
  target: number;
};

export type ManagerSalesTargets = Record<string, number>;

export type ManagerSalesTargetsResponse = {
  success: boolean;
  financialYear: string;
  targets: ManagerSalesTargets;
};

export type ManagerSalesTargetResponse = {
  success: boolean;
  financialYear: string;
  managerName: string;
  target: number;
};

export type UpsertManagerSalesTargetArgs = {
  financialYear: string;
  managerName: string;
  target: number;
};

export type DeleteManagerSalesTargetArgs = {
  financialYear: string;
  managerName: string;
};
