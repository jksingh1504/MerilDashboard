const { Router } = require("express");
const router = Router();

// Import all route modules
const userRoutes = require("./user.routes");
const surgeryRoutes = require("./surgery.routes");
const masterDataRoutes = require("./masterData.routes");

router.use("/", userRoutes);
router.use("/surgery", surgeryRoutes);
router.use("/master-data", masterDataRoutes);

module.exports = router;
