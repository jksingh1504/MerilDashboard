const { Router } = require("express");
const router = Router();

// Import all route modules
const userRoutes = require("./user.routes");

router.use("/", userRoutes);

module.exports = router;