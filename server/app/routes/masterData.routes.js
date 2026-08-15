const { Router } = require("express");
const router = Router({ caseSensitive: true });

const {
  getMasterData,
  requestMasterDataChangeOtp,
  resendMasterDataChangeOtp,
  verifyMasterDataChangeOtp,
} = require("../controllers/masterData.controller");
const { authenticate } = require("../middlewares/auth.middleware");
const { requireAdmin } = require("../middlewares/admin.middleware");

router.get("/", authenticate, requireAdmin, getMasterData);
router.post(
  "/change/request-otp",
  authenticate,
  requireAdmin,
  requestMasterDataChangeOtp,
);
router.post(
  "/change/resend-otp",
  authenticate,
  requireAdmin,
  resendMasterDataChangeOtp,
);
router.post(
  "/change/verify-otp",
  authenticate,
  requireAdmin,
  verifyMasterDataChangeOtp,
);

module.exports = router;
