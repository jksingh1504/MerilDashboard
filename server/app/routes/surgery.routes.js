const { Router } = require("express");
const router = Router({ caseSensitive: true });

const { getFinancialYearStats, getManagerSalesStats } = require("../controllers/surgery.controller");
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

module.exports = router;
