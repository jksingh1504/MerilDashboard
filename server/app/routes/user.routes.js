const { Router } = require("express");
const router = Router({ caseSensitive: true });

const {
  createUser,
  loginUser,
  logoutUser,
  getCurrentUser,
  getUser,
} = require("../controllers/user.controller");
const {
  requestSignupOtp,
  resendSignupOtp,
  verifySignupOtp,
} = require("../controllers/signup.controller");
const {
  requestPasswordReset,
  resendPasswordResetOtp,
  resetPassword,
} = require("../controllers/passwordReset.controller");
const { authenticate } = require("../middlewares/auth.middleware");

router.post("/user/login", loginUser);
router.post("/user/password/forgot", requestPasswordReset);
router.post("/user/password/resend-otp", resendPasswordResetOtp);
router.post("/user/password/reset", resetPassword);
router.post("/user/logout", logoutUser);
router.post("/user/signup/request-otp", requestSignupOtp);
router.post("/user/signup/resend-otp", resendSignupOtp);
router.post("/user/signup/verify-otp", verifySignupOtp);
router.post("/user", createUser);
router.get("/user/me", authenticate, getCurrentUser);
router.get("/user/:id", authenticate, getUser);

module.exports = router;
