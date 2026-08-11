const { Router } = require("express");
const router = Router({ caseSensitive: true });

const {
  createUser,
  loginUser,
  logoutUser,
  getCurrentUser,
  getUser,
} = require("../controllers/user.controller");
const { authenticate } = require("../middlewares/auth.middleware");

router.post("/user/login", loginUser);
router.post("/user/logout", logoutUser);
router.post("/user", createUser);
router.get("/user/me", authenticate, getCurrentUser);
router.get("/user/:id", authenticate, getUser);

module.exports = router;
