const {
  getFinancialYearStatsService,
  getManagerSalesStatsService,
} = require("../services/surgery.services");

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

module.exports = { getFinancialYearStats, getManagerSalesStats };
