const { Router } = require("express");
const router = Router({ caseSensitive: true });

const {
  getMasterData,
  createMasterData,
  replaceMasterData,
  updateMasterData,
  deleteMasterData,
} = require("../controllers/masterData.controller");
const { authenticate } = require("../middlewares/auth.middleware");

router.get("/", authenticate, getMasterData);
router.post("/", authenticate, createMasterData);
router.put("/", authenticate, replaceMasterData);
router.patch("/", authenticate, updateMasterData);
router.delete("/", authenticate, deleteMasterData);

module.exports = router;
