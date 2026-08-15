const SalesTarget = require("../models/salesTarget.model");
const { parseFinancialYear } = require("../utils/financialYear.utils");
const { AppError } = require("../utils/AppError");
const errorMessages = require("../constants/errorMessage.constants");

function validateFinancialYear(financialYear) {
  parseFinancialYear(financialYear);
}

function validateTargetValue(target) {
  const parsed = Number(target);

  if (!Number.isFinite(parsed) || parsed <= 0) {
    throw new AppError(errorMessages.INVALID_SALES_TARGET, 400);
  }

  return Math.round(parsed);
}

async function getSalesTargetsService() {
  const records = await SalesTarget.find({}).sort({ financialYear: 1 }).lean();

  return records.reduce((targets, record) => {
    targets[record.financialYear] = record.target;
    return targets;
  }, {});
}

async function getSalesTargetByFinancialYearService(financialYear) {
  validateFinancialYear(financialYear);

  const record = await SalesTarget.findOne({ financialYear }).lean();
  return record?.target ?? null;
}

async function upsertSalesTargetService(financialYear, target, userId) {
  validateFinancialYear(financialYear);
  const normalizedTarget = validateTargetValue(target);

  const record = await SalesTarget.findOneAndUpdate(
    { financialYear },
    {
      financialYear,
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
    target: record.target,
  };
}

async function deleteSalesTargetService(financialYear) {
  validateFinancialYear(financialYear);
  await SalesTarget.deleteOne({ financialYear });
  return { financialYear };
}

module.exports = {
  getSalesTargetsService,
  getSalesTargetByFinancialYearService,
  upsertSalesTargetService,
  deleteSalesTargetService,
};
