const express = require("express");
const { body, param, query } = require("express-validator");
const Product = require("../models/Product");
const productController = require("../controllers/productController");
const validateRequest = require("../middleware/validation");
const validateProduct = require("../middleware/validateProduct");
const { uploadProductImages } = require("../middleware/productUpload");
const { requireAdmin } = require("../middleware/auth");

const router = express.Router();
const { categories } = Product;
const productValidators = [
  body("name").trim().isLength({ min: 2, max: 120 }).withMessage("Name must be 2 to 120 characters."),
  body("category").isIn(categories).withMessage("Choose a valid category."),
  body("description").optional().trim().isLength({ max: 2000 }).withMessage("Description must be at most 2,000 characters."),
  body("price").isFloat({ min: 0.01, max: 10000000 }).withMessage("Price must be greater than 0 and no more than 10,000,000 EGP.").toFloat(),
  body("quantity").isInt({ min: 0, max: 1000000 }).withMessage("Quantity must be a whole number from 0 to 1,000,000.").toInt()
];

router.get(
  "/",
  [
    query("q").optional().trim().isLength({ max: 100 }).withMessage("Search text must be at most 100 characters."),
    query("category")
      .optional()
      .custom((value) => (Array.isArray(value) ? value : [value]).every((item) => categories.includes(item)))
      .withMessage("Choose a valid category."),
    query("max_price").optional().isFloat({ min: 0, max: 10000000 }).withMessage("Maximum price is invalid.").toFloat(),
    query("instock").optional().isIn(["true"]).withMessage("Availability filter is invalid.")
  ],
  validateRequest,
  productController.list
);

router.post(
  "/",
  requireAdmin,
  uploadProductImages.array("images", 5),
  productValidators,
  validateProduct,
  productController.create
);

router.put(
  "/:id",
  requireAdmin,
  uploadProductImages.array("images", 5),
  [param("id").isMongoId().withMessage("Invalid product ID."), ...productValidators],
  validateProduct,
  productController.update
);

router.delete(
  "/:id",
  requireAdmin,
  [param("id").isMongoId().withMessage("Invalid product ID.")],
  validateRequest,
  productController.remove
);

module.exports = router;
