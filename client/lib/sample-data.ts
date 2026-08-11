export type MonthlySalesPoint = {
  month: string;
  thr: number;
  tkr: number;
};

export type SurgeryRow = {
  id: string;
  date: string;
  surgeon: string;
  hospital: string;
  type: "THR" | "TKR";
  area: string;
};

export const monthlySalesData: MonthlySalesPoint[] = [
  { month: "Apr", thr: 43, tkr: 79 },
  { month: "May", thr: 41, tkr: 88 },
  { month: "Jun", thr: 36, tkr: 57 },
  { month: "Jul", thr: 42, tkr: 57 },
  { month: "Aug", thr: 34, tkr: 48 },
];

export const surgeryTableData: SurgeryRow[] = [
  {
    id: "SR-001",
    date: "2026-04-02",
    surgeon: "Dr Pritam Agrawal",
    hospital: "Apollo Hospital",
    type: "TKR",
    area: "Raipur",
  },
  {
    id: "SR-002",
    date: "2026-04-05",
    surgeon: "Dr Sunil Khemka",
    hospital: "Ramkrishna Care",
    type: "THR",
    area: "Raipur",
  },
  {
    id: "SR-003",
    date: "2026-04-08",
    surgeon: "Dr Shreyash Zalharia",
    hospital: "Shree Narayana",
    type: "TKR",
    area: "Bilaspur",
  },
  {
    id: "SR-004",
    date: "2026-04-12",
    surgeon: "Dr Siddharth Agrawal",
    hospital: "City Hospital",
    type: "THR",
    area: "Durg",
  },
  {
    id: "SR-005",
    date: "2026-04-15",
    surgeon: "Dr Ankur Singhal",
    hospital: "Apollo Hospital",
    type: "TKR",
    area: "Raipur",
  },
  {
    id: "SR-006",
    date: "2026-04-18",
    surgeon: "Dr Susheel Sharma",
    hospital: "BM Birla",
    type: "THR",
    area: "Raigarh",
  },
  {
    id: "SR-007",
    date: "2026-04-22",
    surgeon: "Dr Abhinav Mishra",
    hospital: "Shree Narayana",
    type: "TKR",
    area: "Bilaspur",
  },
  {
    id: "SR-008",
    date: "2026-04-25",
    surgeon: "Dr Surendra Shukla",
    hospital: "City Hospital",
    type: "THR",
    area: "Durg",
  },
];

export const dashboardStats = {
  totalSales: monthlySalesData.reduce(
    (sum, item) => sum + item.thr + item.tkr,
    0,
  ),
  totalThr: monthlySalesData.reduce((sum, item) => sum + item.thr, 0),
  totalTkr: monthlySalesData.reduce((sum, item) => sum + item.tkr, 0),
  activeDoctors: 42,
};
