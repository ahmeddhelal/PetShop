const {
  getCountries,
  getCountryCallingCode,
  isValidPhoneNumber,
  parsePhoneNumberFromString
} = require("libphonenumber-js");

const supportedCountries = getCountries();

function listPhoneCountries() {
  return supportedCountries.map((country) => ({
    country,
    callingCode: getCountryCallingCode(country)
  }));
}

function isValidNationalPhoneNumber(phone, country) {
  return supportedCountries.includes(country) && isValidPhoneNumber(phone, country);
}

function normalizePhoneNumber(phone, country) {
  return parsePhoneNumberFromString(phone, country).number;
}

module.exports = { listPhoneCountries, isValidNationalPhoneNumber, normalizePhoneNumber };
