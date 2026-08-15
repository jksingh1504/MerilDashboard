const {
  getFinancialYearStatsService,
  getManagerSalesStatsService,
} = require("../services/surgery.services");
const { createSalesEntryService } = require("../services/surgeryRecord.services");
const {
  getSalesTargetsService,
  getSalesTargetByFinancialYearService,
  upsertSalesTargetService,
  deleteSalesTargetService,
} = require("../services/salesTarget.services");
const {
  getManagerSalesTargetsMapService,
  upsertManagerSalesTargetService,
  deleteManagerSalesTargetService,
} = require("../services/managerSalesTarget.services");

const { AppError } = require("../utils/AppError");
const errorMessages = require("../constants/errorMessage.constants");

async function createSalesEntry(req, res, next) {
  try {
    const record = await createSalesEntryService(req.body);

    return res.status(201).json({
      success: true,
      record,
      message: errorMessages.SALES_ENTRY_CREATED,
    });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    next(error);
  }
}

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

async function getManagerSalesTargets(req, res, next) {
  try {
    const { financialYear } = req.params;
    const targets = await getManagerSalesTargetsMapService(financialYear);

    return res.status(200).json({
      success: true,
      financialYear,
      targets,
    });
  } catch (error) {
    if (error.statusCode === 400) {
      return res.status(400).json({ success: false, message: error.message });
    }
    next(error);
  }
}

async function upsertManagerSalesTarget(req, res, next) {
  try {
    const { financialYear } = req.params;
    const data = await upsertManagerSalesTargetService(
      financialYear,
      req.body?.managerName,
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

async function deleteManagerSalesTarget(req, res, next) {
  try {
    const { financialYear } = req.params;
    const data = await deleteManagerSalesTargetService(
      financialYear,
      req.body?.managerName,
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

module.exports = {
  createSalesEntry,
  getFinancialYearStats,
  getManagerSalesStats,
  getSalesTargets,
  getSalesTarget,
  upsertSalesTarget,
  deleteSalesTarget,
  getManagerSalesTargets,
  upsertManagerSalesTarget,
  deleteManagerSalesTarget,
};
