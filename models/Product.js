const mongoose = require("mongoose");

const categories = ["Pet - Dog", "Pet - Cat", "Food", "Toys", "Accessories"];

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
    category: { type: String, required: true, enum: categories },
    description: { type: String, trim: true, maxlength: 2000, default: "" },
    price: { type: Number, required: true, min: 0.01, max: 10000000 },
    quantity: { type: Number, required: true, min: 0, max: 1000000 },
    images: {
      type: [{ type: String, required: true }],
      validate: {
        validator: (images) => images.length >= 1 && images.length <= 5,
        message: "Add between 1 and 5 product pictures."
      }
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Product", productSchema);
module.exports.categories = categories;
