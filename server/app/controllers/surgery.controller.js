const {
  getFinancialYearStatsService,
  getManagerSalesStatsService,
} = require("../services/surgery.services");
const {
  getSalesTargetsService,
  getSalesTargetByFinancialYearService,
  upsertSalesTargetService,
  deleteSalesTargetService,
} = require("../services/salesTarget.services");

async function getFinancialYearStats(req, res, next) {
  try {
    const { financialYear } = req.params;
    const data = await getFinancialYearStatsService(financialYear);

    return res.status(200).json({
      success: true,
      ...data,
    });
  } catch (error) {
    if (error.statusCode === 400) {
      return res.status(400).json({ success: false, message: error.message });
    }
    next(error);
  }
}

async function getManagerSalesStats(req, res, next) {
  try {
    const { financialYear } = req.params;
    const data = await getManagerSalesStatsService(financialYear);

    return res.status(200).json({
      success: true,
      ...data,
    });
  } catch (error) {
    if (error.statusCode === 400) {
      return res.status(400).json({ success: false, message: error.message });
    }
    next(error);
  }
}

async function getSalesTargets(req, res, next) {
  try {
    const targets = await getSalesTargetsService();

    return res.status(200).json({
      success: true,
      targets,
    });
  } catch (error) {
    next(error);
  }
}

async function getSalesTarget(req, res, next) {
  try {
    const { financialYear } = req.params;
    const target = await getSalesTargetByFinancialYearService(financialYear);

    return res.status(200).json({
      success: true,
      financialYear,
      target,
    });
  } catch (error) {
    if (error.statusCode === 400) {
      return res.status(400).json({ success: false, message: error.message });
    }
    next(error);
  }
}

async function upsertSalesTarget(req, res, next) {
  try {
    const { financialYear } = req.params;
    const data = await upsertSalesTargetService(
      financialYear,
      req.body?.target,
      req.auth?.userId,
    );

    return res.status(200).json({
      success: true,
      ...data,
    });
  } catch (error) {
    if (error.statusCode === 400) {
      return res.status(400).json({ success: false, message: error.message });
    }
    next(error);
  }
}

async function deleteSalesTarget(req, res, next) {
  try {
    const { financialYear } = req.params;
    const data = await deleteSalesTargetService(financialYear);

    return res.status(200).json({
      success: true,
      ...data,
    });
  } catch (error) {
    if (error.statusCode === 400) {
      return res.status(400).json({ success: false, message: error.message });
    }
    next(error);
  }
}

module.exports = {
  getFinancialYearStats,
  getManagerSalesStats,
  getSalesTargets,
  getSalesTarget,
  upsertSalesTarget,
  deleteSalesTarget,
};
