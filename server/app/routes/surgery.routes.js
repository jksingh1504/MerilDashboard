const { Router } = require("express");
const router = Router({ caseSensitive: true });

const {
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
  createSalesEntry,
  listSurgeryRecords,
  getSurgeryRecordById,
  updateSurgeryRecord,
  exportSurgeryRecords,
} = require("../controllers/surgery.controller");
const { authenticate } = require("../middlewares/auth.middleware");
const { requireAdmin } = require("../middlewares/admin.middleware");

router.post("/sales", authenticate, requireAdmin, createSalesEntry);

router.get("/records", authenticate, listSurgeryRecords);

router.get("/records/export", authenticate, exportSurgeryRecords);

router.get("/records/:recordId", authenticate, getSurgeryRecordById);

router.put(
  "/records/:recordId",
  authenticate,
  requireAdmin,
  updateSurgeryRecord,
);

router.get(
  "/financial-year/:financialYear",
  authenticate,
  getFinancialYearStats,
);

router.get(
  "/manager-sales/:financialYear",
  authenticate,
  getManagerSalesStats,
);

router.get(
  "/distributor-sales/:financialYear",
  authenticate,
  getDistributorSalesStats,
);

router.get(
  "/assistant-sales/:financialYear",
  authenticate,
  getAssistantSalesStats,
);

router.get("/sales-targets", authenticate, getSalesTargets);

router.get(
  "/sales-target/:financialYear",
  authenticate,
  getSalesTarget,
);

router.put(
  "/sales-target/:financialYear",
  authenticate,
  requireAdmin,
  upsertSalesTarget,
);

router.delete(
  "/sales-target/:financialYear",
  authenticate,
  requireAdmin,
  deleteSalesTarget,
);

router.get(
  "/manager-sales-targets/:financialYear",
  authenticate,
  getManagerSalesTargets,
);

router.put(
  "/manager-sales-target/:financialYear",
  authenticate,
  requireAdmin,
  upsertManagerSalesTarget,
);

router.delete(
  "/manager-sales-target/:financialYear",
  authenticate,
  requireAdmin,
  deleteManagerSalesTarget,
);

module.exports = router;
