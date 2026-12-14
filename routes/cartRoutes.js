const express = require("express");
const { body, param } = require("express-validator");
const cartController = require("../controllers/cartController");
const validateRequest = require("../middleware/validation");
const { requireAuthentication } = require("../middleware/auth");

const router = express.Router();

router.use(requireAuthentication);
router.use((req, res, next) => {
  res.set("Cache-Control", "no-store");
  return next();
});

router.get("/", cartController.get);

router.post(
  "/items",
  [
    body("productId").isMongoId().withMessage("Choose a valid product."),
    body("quantity").optional().isInt({ min: 1, max: 1000000 }).withMessage("Quantity must be a positive whole number.").toInt()
  ],
  validateRequest,
  cartController.addItem
);

router.patch(
  "/items/:productId",
  [
    param("productId").isMongoId().withMessage("Choose a valid product."),
    body("quantity").isInt({ min: 1, max: 1000000 }).withMessage("Quantity must be a positive whole number.").toInt()
  ],
  validateRequest,
  cartController.updateItem
);

router.delete(
  "/items/:productId",
  [param("productId").isMongoId().withMessage("Choose a valid product.")],
  validateRequest,
  cartController.removeItem
);

router.delete("/", cartController.clear);

module.exports = router;
