const express = require("express");
const { body } = require("express-validator");
const { rateLimit } = require("express-rate-limit");
const { getCountries } = require("libphonenumber-js");
const authController = require("../controllers/authController");
const validateRequest = require("../middleware/validation");
const { requireAuthentication } = require("../middleware/auth");
const { isValidNationalPhoneNumber } = require("../utils/phone");

const router = express.Router();
const countries = getCountries();
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { message: "Too many sign-in attempts. Please try again later." }
});

router.post(
  "/register",
  authLimiter,
  [
    body("name").trim().isLength({ min: 2, max: 80 }).withMessage("Name must be 2 to 80 characters."),
    body("email").trim().isEmail().withMessage("Enter a valid email address.").normalizeEmail(),
    body("phoneCountry")
      .optional({ values: "falsy" })
      .isIn(countries)
      .withMessage("Choose a valid country calling code."),
    body("phone")
      .optional({ values: "falsy" })
      .trim()
      .custom((phone, { req }) => {
        if (!req.body.phoneCountry || !isValidNationalPhoneNumber(phone, req.body.phoneCountry)) {
          throw new Error("Enter a valid phone number for the selected country.");
        }
        return true;
      }),
    body("password")
      .isLength({ min: 8, max: 128 })
      .matches(/[A-Z]/)
      .matches(/\d/)
      .withMessage("Password must be 8 to 128 characters and include an uppercase letter and a number.")
  ],
  validateRequest,
  authController.register
);

router.post(
  "/login",
  authLimiter,
  [
    body("email").trim().isEmail().withMessage("Enter a valid email address.").normalizeEmail(),
    body("password").isString().isLength({ min: 1, max: 128 }).withMessage("Enter your password.")
  ],
  validateRequest,
  authController.login
);

router.get("/me", authController.getCurrentUser);
router.post("/logout", requireAuthentication, authController.logout);

module.exports = router;
