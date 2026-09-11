const SurgeryRecord = require("../models/surgeryRecord.model");
const {
  getManagerSalesTargetsMapService,
  enrichManagerStatsWithTargets,
} = require("./managerSalesTarget.services");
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
      areaStats: [],
      summary: { totalThr: 0, totalTkr: 0, totalSales: 0 },
    };
  }

  const matchStage = {
    surgeryDate: { $gte: fyStart, $lte: fyEnd },
  };

  const [monthlyAgg, doctorAgg, areaAgg] = await Promise.all([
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

    SurgeryRecord.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: "$area",
          thr: {
            $sum: { $cond: [{ $eq: ["$surgeryType", "THR"] }, 1, 0] },
          },
          tkr: {
            $sum: { $cond: [{ $eq: ["$surgeryType", "TKR"] }, 1, 0] },
          },
          totalSales: { $sum: 1 },
        },
      },
      { $match: { _id: { $ne: "" } } },
      { $sort: { totalSales: -1 } },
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

  const areaStats = areaAgg.map((row) => ({
    area: row._id,
    thr: row.thr,
    tkr: row.tkr,
    totalSales: row.totalSales,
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
    areaStats,
    summary,
  };
}

async function getManagerSalesStats(financialYear) {
  const { fyStart, fyEnd, isEmpty } = parseFinancialYear(financialYear);

  if (isEmpty) {
    return {
      financialYear,
      period: { from: null, to: null },
      managerStats: [],
    };
  }

  const matchStage = {
    surgeryDate: { $gte: fyStart, $lte: fyEnd },
    manager: { $nin: ["", null] },
  };

  const managerAreaAgg = await SurgeryRecord.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: { manager: "$manager", area: "$area" },
        thr: {
          $sum: { $cond: [{ $eq: ["$surgeryType", "THR"] }, 1, 0] },
        },
        tkr: {
          $sum: { $cond: [{ $eq: ["$surgeryType", "TKR"] }, 1, 0] },
        },
        totalSales: { $sum: 1 },
      },
    },
    { $match: { "_id.area": { $ne: "" } } },
    { $sort: { totalSales: -1 } },
  ]);

  const managerMap = new Map();

  for (const row of managerAreaAgg) {
    const managerName = row._id.manager;
    const areaStat = {
      area: row._id.area,
      thr: row.thr,
      tkr: row.tkr,
      totalSales: row.totalSales,
    };

    const existing = managerMap.get(managerName);
    if (existing) {
      existing.areaStats.push(areaStat);
      existing.thr += row.thr;
      existing.tkr += row.tkr;
      existing.totalSales += row.totalSales;
      continue;
    }

    managerMap.set(managerName, {
      managerName,
      thr: row.thr,
      tkr: row.tkr,
      totalSales: row.totalSales,
      areaStats: [areaStat],
    });
  }

  const managerStats = Array.from(managerMap.values()).sort(
    (a, b) => b.totalSales - a.totalSales,
  );

  for (const manager of managerStats) {
    manager.areaStats.sort((a, b) => b.totalSales - a.totalSales);
  }

  const targetsMap = await getManagerSalesTargetsMapService(financialYear);
  const enrichedManagerStats = enrichManagerStatsWithTargets(
    managerStats,
    targetsMap,
  );

  return {
    financialYear,
    period: {
      from: formatDateLocal(fyStart),
      to: formatDateLocal(fyEnd),
    },
    managerStats: enrichedManagerStats,
  };
}

async function getGroupedSalesStats(financialYear, fieldName, statsKey) {
  const { fyStart, fyEnd, isEmpty } = parseFinancialYear(financialYear);

  if (isEmpty) {
    return {
      financialYear,
      period: { from: null, to: null },
      summary: { totalThr: 0, totalTkr: 0, totalSales: 0 },
      [statsKey]: [],
    };
  }

  const matchStage = {
    surgeryDate: { $gte: fyStart, $lte: fyEnd },
  };

  const [summaryAgg, groupAgg] = await Promise.all([
    SurgeryRecord.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: null,
          thr: {
            $sum: { $cond: [{ $eq: ["$surgeryType", "THR"] }, 1, 0] },
          },
          tkr: {
            $sum: { $cond: [{ $eq: ["$surgeryType", "TKR"] }, 1, 0] },
          },
          totalSales: { $sum: 1 },
        },
      },
    ]),
    SurgeryRecord.aggregate([
      {
        $match: {
          ...matchStage,
          [fieldName]: { $nin: ["", null, "--"] },
        },
      },
      {
        $group: {
          _id: `$${fieldName}`,
          thr: {
            $sum: { $cond: [{ $eq: ["$surgeryType", "THR"] }, 1, 0] },
          },
          tkr: {
            $sum: { $cond: [{ $eq: ["$surgeryType", "TKR"] }, 1, 0] },
          },
          totalSales: { $sum: 1 },
        },
      },
      { $sort: { totalSales: -1, _id: 1 } },
    ]),
  ]);

  const summaryRow = summaryAgg[0] ?? {
    thr: 0,
    tkr: 0,
    totalSales: 0,
  };

  const nameKey =
    fieldName === "distributor" ? "distributorName" : "assistantName";

  return {
    financialYear,
    period: {
      from: formatDateLocal(fyStart),
      to: formatDateLocal(fyEnd),
    },
    summary: {
      totalThr: summaryRow.thr,
      totalTkr: summaryRow.tkr,
      totalSales: summaryRow.totalSales,
    },
    [statsKey]: groupAgg.map((row) => ({
      [nameKey]: row._id,
      thr: row.thr,
      tkr: row.tkr,
      totalSales: row.totalSales,
    })),
  };
}

async function getDistributorSalesStats(financialYear) {
  return getGroupedSalesStats(
    financialYear,
    "distributor",
    "distributorStats",
  );
}

async function getAssistantSalesStats(financialYear) {
  return getGroupedSalesStats(financialYear, "assistedBy", "assistantStats");
}

module.exports = {
  getFinancialYearStatsService: getFinancialYearStats,
  getManagerSalesStatsService: getManagerSalesStats,
  getDistributorSalesStatsService: getDistributorSalesStats,
  getAssistantSalesStatsService: getAssistantSalesStats,
};
