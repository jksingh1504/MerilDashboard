const { Router } = require("express");
const router = Router({ caseSensitive: true });

const { getFinancialYearStats } = require("../controllers/surgery.controller");

router.get("/financial-year/:financialYear", getFinancialYearStats);

module.exports = router;
