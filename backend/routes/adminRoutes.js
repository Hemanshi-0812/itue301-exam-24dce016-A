const express = require("express");
const { createUser } = require("../controllers/adminController");
const authGuard = require("../middleware/authGuard");
const { authorize } = require("../middleware/authorize");

const router = express.Router();

router.post("/users", authGuard, authorize("admin"), createUser);

module.exports = router;
