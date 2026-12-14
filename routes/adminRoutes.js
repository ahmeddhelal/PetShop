const express = require("express");
const { query } = require("express-validator");
const adminController = require("../controllers/adminController");
const validateRequest = require("../middleware/validation");
const { requireAdmin } = require("../middleware/auth");

const router = express.Router();

router.get(
  "/users",
  requireAdmin,
  [query("q").optional().trim().isLength({ max: 100 }).withMessage("Search text must be at most 100 characters.")],
  validateRequest,
  adminController.listUsers
);

module.exports = router;
