const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const test = require("node:test");
const Cart = require("../models/Cart");

test("cart model validates a user cart with product quantities", async () => {
  const cart = new Cart({
    user: new mongoose.Types.ObjectId(),
    items: [{ product: new mongoose.Types.ObjectId(), quantity: 2 }]
  });

  await assert.doesNotReject(cart.validate());
});

test("cart model rejects zero or negative quantities", async () => {
  const cart = new Cart({
    user: new mongoose.Types.ObjectId(),
    items: [{ product: new mongoose.Types.ObjectId(), quantity: 0 }]
  });

  await assert.rejects(cart.validate(), (error) => {
    assert.ok(error.errors["items.0.quantity"]);
    return true;
  });
});
