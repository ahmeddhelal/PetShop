const { listPhoneCountries } = require("../utils/phone");

function listPhoneCountriesHandler(req, res) {
  return res.json({ countries: listPhoneCountries() });
}

module.exports = { listPhoneCountries: listPhoneCountriesHandler };
