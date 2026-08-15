const ManagerSalesTarget = require("../models/managerSalesTarget.model");
const { parseFinancialYear } = require("../utils/financialYear.utils");
const { AppError } = require("../utils/AppError");
const errorMessages = require("../constants/errorMessage.constants");

function validateFinancialYear(financialYear) {
  parseFinancialYear(financialYear);
}

function normalizeManagerName(managerName) {
  const text = String(managerName ?? "").trim();

  if (!text) {
    throw new AppError(errorMessages.MISSING_MANAGER_NAME, 400);
  }

  return text;
}

function validateTargetValue(target) {
  const parsed = Number(target);

  if (!Number.isFinite(parsed) || parsed <= 0) {
    throw new AppError(errorMessages.INVALID_SALES_TARGET, 400);
  }

  return Math.round(parsed);
}

async function getManagerSalesTargetsMapService(financialYear) {
  validateFinancialYear(financialYear);

  const records = await ManagerSalesTarget.find({ financialYear })
    .sort({ managerName: 1 })
    .lean();

  return records.reduce((targets, record) => {
    targets[record.managerName] = record.target;
    return targets;
  }, {});
}

function enrichManagerStatsWithTargets(managerStats, targetsMap) {
  return managerStats.map((manager) => {
    const target = targetsMap[manager.managerName] ?? null;
    const achievementPercent =
      target && target > 0
        ? Math.round((manager.totalSales / target) * 100)
        : null;

    return {
      ...manager,
      target,
      achievementPercent,
    };
  });
}

async function upsertManagerSalesTargetService(
  financialYear,
  managerName,
  target,
  userId,
) {
  validateFinancialYear(financialYear);
  const normalizedManagerName = normalizeManagerName(managerName);
  const normalizedTarget = validateTargetValue(target);

  const record = await ManagerSalesTarget.findOneAndUpdate(
    { financialYear, managerName: normalizedManagerName },
    {
      financialYear,
      managerName: normalizedManagerName,
      target: normalizedTarget,
      updatedBy: userId ?? null,
    },
    {
      new: true,
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    },
  ).lean();

  return {
    financialYear: record.financialYear,
    managerName: record.managerName,
    target: record.target,
  };
}

async function deleteManagerSalesTargetService(financialYear, managerName) {
  validateFinancialYear(financialYear);
  const normalizedManagerName = normalizeManagerName(managerName);

  await ManagerSalesTarget.deleteOne({
    financialYear,
    managerName: normalizedManagerName,
  });

  return {
    financialYear,
    managerName: normalizedManagerName,
  };
}

module.exports = {
  getManagerSalesTargetsMapService,
  enrichManagerStatsWithTargets,
  upsertManagerSalesTargetService,
  deleteManagerSalesTargetService,
};
