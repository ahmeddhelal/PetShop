const { validationResult } = require("express-validator");
const { removeUploadedFiles } = require("./productUpload");

async function validateProduct(req, res, next) {
  const errors = validationResult(req);
  if (errors.isEmpty()) {
    return next();
  }

  try {
    await removeUploadedFiles(req.files || []);
    return res.status(400).json({
      message: "Please correct the highlighted information.",
      errors: errors.array().map(({ path: field, msg: message }) => ({ field, message }))
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = validateProduct;
