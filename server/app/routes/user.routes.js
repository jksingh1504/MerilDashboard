const { Router } = require("express");
const router = Router({ caseSensitive: true });

const { createUser } = require("../controllers/user.controller");

router.post("/user", createUser);

module.exports = router;