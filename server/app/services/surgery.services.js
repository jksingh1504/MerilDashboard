const SurgeryRecord = require("../models/surgeryRecord.model");
const {
  INDIA_TIMEZONE,
  parseFinancialYear,
  formatMonthKey,
  getMonthLabel,
  buildMonthRange,
  formatDateLocal,
} = require("../utils/financialYear.utils");

async function getFinancialYearStats(financialYear) {
  const { fyStart, fyEnd, isEmpty } = parseFinancialYear(financialYear);

  if (isEmpty) {
    return {
      financialYear,
      period: { from: null, to: null },
      monthlyStats: [],
      doctorStats: [],
      summary: { totalThr: 0, totalTkr: 0, totalSales: 0 },
    };
  }

  const matchStage = {
    surgeryDate: { $gte: fyStart, $lte: fyEnd },
  };

  const [monthlyAgg, doctorAgg] = await Promise.all([
    SurgeryRecord.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m",
              date: "$surgeryDate",
              timezone: INDIA_TIMEZONE,
            },
          },
          thr: {
            $sum: { $cond: [{ $eq: ["$surgeryType", "THR"] }, 1, 0] },
          },
          tkr: {
            $sum: { $cond: [{ $eq: ["$surgeryType", "TKR"] }, 1, 0] },
          },
        },
      },
      { $sort: { _id: 1 } },
    ]),

    SurgeryRecord.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: "$surgeon",
          thr: {
            $sum: { $cond: [{ $eq: ["$surgeryType", "THR"] }, 1, 0] },
          },
          tkr: {
            $sum: { $cond: [{ $eq: ["$surgeryType", "TKR"] }, 1, 0] },
          },
          totalSurgeries: { $sum: 1 },
        },
      },
      { $match: { _id: { $ne: "" } } },
      { $sort: { totalSurgeries: -1 } },
    ]),
  ]);

  const monthlyMap = new Map(monthlyAgg.map((row) => [row._id, row]));

  const monthlyStats = buildMonthRange(fyStart, fyEnd).map((monthDate) => {
    const key = formatMonthKey(monthDate);
    const row = monthlyMap.get(key);

    const thr = row?.thr || 0;
    const tkr = row?.tkr || 0;

    return {
      month: key,
      monthLabel: getMonthLabel(monthDate),
      thr,
      tkr,
      totalSales: thr + tkr,
    };
  });

  const doctorStats = doctorAgg.map((row) => ({
    doctorName: row._id,
    thr: row.thr,
    tkr: row.tkr,
    totalSurgeries: row.totalSurgeries,
  }));

  const summary = monthlyStats.reduce(
    (acc, item) => {
      acc.totalThr += item.thr;
      acc.totalTkr += item.tkr;
      acc.totalSales += item.totalSales;
      return acc;
    },
    { totalThr: 0, totalTkr: 0, totalSales: 0 },
  );

  return {
    financialYear,
    period: {
      from: formatDateLocal(fyStart),
      to: formatDateLocal(fyEnd),
    },
    monthlyStats,
    doctorStats,
    summary,
  };
}

module.exports = { getFinancialYearStatsService: getFinancialYearStats };
