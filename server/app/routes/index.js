const { Router } = require("express");
const router = Router();

// Import all route modules
const userRoutes = require("./user.routes");
const surgeryRoutes = require("./surgery.routes");

router.use("/", userRoutes);
router.use("/surgery", surgeryRoutes);

module.exports = router;
