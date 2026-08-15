const { Router } = require("express");
const router = Router({ caseSensitive: true });

const {
  getFinancialYearStats,
  getManagerSalesStats,
  getSalesTargets,
  getSalesTarget,
  upsertSalesTarget,
  deleteSalesTarget,
} = require("../controllers/surgery.controller");
const { authenticate } = require("../middlewares/auth.middleware");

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

router.get("/sales-targets", authenticate, getSalesTargets);

router.get(
  "/sales-target/:financialYear",
  authenticate,
  getSalesTarget,
);

router.put(
  "/sales-target/:financialYear",
  authenticate,
  upsertSalesTarget,
);

router.delete(
  "/sales-target/:financialYear",
  authenticate,
  deleteSalesTarget,
);

module.exports = router;
