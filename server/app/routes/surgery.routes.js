const { Router } = require("express");
const router = Router({ caseSensitive: true });

const { getFinancialYearStats } = require("../controllers/surgery.controller");
const { authenticate } = require("../middlewares/auth.middleware");

router.get(
  "/financial-year/:financialYear",
  authenticate,
  getFinancialYearStats,
);

module.exports = router;
