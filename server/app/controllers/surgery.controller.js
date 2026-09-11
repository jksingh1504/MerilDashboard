const {
  getFinancialYearStatsService,
  getManagerSalesStatsService,
  getDistributorSalesStatsService,
  getAssistantSalesStatsService,
} = require("../services/surgery.services");
const {
  createSalesEntryService,
  listSurgeryRecordsService,
  getSurgeryRecordByIdService,
  updateSurgeryRecordService,
  exportSurgeryRecordsService,
} = require("../services/surgeryRecord.services");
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

async function getDistributorSalesStats(req, res, next) {
  try {
    const { financialYear } = req.params;
    const data = await getDistributorSalesStatsService(financialYear);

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

async function getAssistantSalesStats(req, res, next) {
  try {
    const { financialYear } = req.params;
    const data = await getAssistantSalesStatsService(financialYear);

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

async function listSurgeryRecords(req, res, next) {
  try {
    const data = await listSurgeryRecordsService({
      financialYear: req.query.financialYear,
      page: req.query.page,
      limit: req.query.limit,
      search: req.query.search,
      surgeryType: req.query.surgeryType,
      area: req.query.area,
      month: req.query.month,
      sortBy: req.query.sortBy,
      sortOrder: req.query.sortOrder,
    });

    return res.status(200).json({
      success: true,
      permissions: {
        canUpdate: req.auth?.userType === "admin",
      },
      ...data,
    });
  } catch (error) {
    if (error.statusCode === 400) {
      return res.status(400).json({ success: false, message: error.message });
    }
    next(error);
  }
}

async function getSurgeryRecordById(req, res, next) {
  try {
    const record = await getSurgeryRecordByIdService(req.params.recordId);

    return res.status(200).json({
      success: true,
      permissions: {
        canUpdate: req.auth?.userType === "admin",
      },
      record,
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

async function exportSurgeryRecords(req, res, next) {
  try {
    const { buffer, filename } = await exportSurgeryRecordsService({
      financialYear: req.query.financialYear,
      search: req.query.search,
      surgeryType: req.query.surgeryType,
      area: req.query.area,
      month: req.query.month,
    });

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    );
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${filename}"`,
    );
    return res.status(200).send(buffer);
  } catch (error) {
    if (error.statusCode === 400) {
      return res.status(400).json({ success: false, message: error.message });
    }
    next(error);
  }
}

async function updateSurgeryRecord(req, res, next) {
  try {
    const record = await updateSurgeryRecordService(
      req.params.recordId,
      req.body,
    );

    return res.status(200).json({
      success: true,
      record,
      message: errorMessages.SALES_ENTRY_UPDATED,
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

module.exports = {
  createSalesEntry,
  getFinancialYearStats,
  getManagerSalesStats,
  getDistributorSalesStats,
  getAssistantSalesStats,
  getSalesTargets,
  getSalesTarget,
  upsertSalesTarget,
  deleteSalesTarget,
  getManagerSalesTargets,
  upsertManagerSalesTarget,
  deleteManagerSalesTarget,
  listSurgeryRecords,
  getSurgeryRecordById,
  updateSurgeryRecord,
  exportSurgeryRecords,
};
