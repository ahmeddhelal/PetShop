const assert = require("node:assert/strict");
const test = require("node:test");
const {
  isValidNationalPhoneNumber,
  listPhoneCountries,
  normalizePhoneNumber
} = require("../utils/phone");

test("signup country list includes country calling codes for every supported country", () => {
  const countries = listPhoneCountries();

  assert.ok(countries.length > 200);
  assert.deepEqual(countries.find(({ country }) => country === "EG"), {
    country: "EG",
    callingCode: "20"
  });
  assert.deepEqual(countries.find(({ country }) => country === "US"), {
    country: "US",
    callingCode: "1"
  });
});

test("phone numbers are validated and saved in international format", () => {
  assert.equal(isValidNationalPhoneNumber("01001234567", "EG"), true);
  assert.equal(normalizePhoneNumber("01001234567", "EG"), "+201001234567");
  assert.equal(isValidNationalPhoneNumber("not-a-number", "EG"), false);
  assert.equal(isValidNationalPhoneNumber("12345", "invalid-country"), false);
});
