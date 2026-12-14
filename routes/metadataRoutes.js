const express = require("express");
const metadataController = require("../controllers/metadataController");

const router = express.Router();

router.get("/phone-countries", metadataController.listPhoneCountries);

module.exports = router;
