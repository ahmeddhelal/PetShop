const assert = require("node:assert/strict");
const test = require("node:test");
const Product = require("../models/Product");
const { hashPassword, verifyPassword } = require("../utils/password");

test("product schema accepts valid items, including zero stock", async () => {
  const product = new Product({
    name: "Rope Toy",
    category: "Toys",
    price: 220,
    quantity: 0,
    images: ["/uploads/rope-toy.jpg"]
  });

  await assert.doesNotReject(product.validate());
});

test("product schema rejects invalid prices, quantities, categories, and pictures", async () => {
  const product = new Product({
    name: "Bad Item",
    category: "Invalid",
    price: 0,
    quantity: -1,
    images: []
  });

  await assert.rejects(product.validate(), (error) => {
    assert.ok(error.errors.category);
    assert.ok(error.errors.price);
    assert.ok(error.errors.quantity);
    assert.ok(error.errors.images);
    return true;
  });
});

test("passwords are stored as verifiable hashes, not plaintext", async () => {
  const password = "StrongPass123";
  const hash = await hashPassword(password);

  assert.notEqual(hash, password);
  assert.equal(await verifyPassword(password, hash), true);
  assert.equal(await verifyPassword("WrongPass123", hash), false);
});
