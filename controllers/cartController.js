const Cart = require("../models/Cart");
const Product = require("../models/Product");

const deliveryFee = 150;

async function findOrCreateCart(userId) {
  let cart = await Cart.findOne({ user: userId });
  if (cart) {
    return cart;
  }

  try {
    return await Cart.create({ user: userId, items: [] });
  } catch (error) {
    if (error.code !== 11000) {
      throw error;
    }
    return Cart.findOne({ user: userId });
  }
}

async function serializeCart(userId) {
  const cart = await Cart.findOne({ user: userId }).populate({
    path: "items.product",
    select: "name category description price quantity images"
  });
  if (cart && cart.items.some((item) => !item.product)) {
    cart.items = cart.items.filter((item) => item.product);
    await cart.save();
  }

  const items = (cart ? cart.items : [])
    .filter((item) => item.product)
    .map((item) => ({
      product: {
        id: item.product._id,
        name: item.product.name,
        category: item.product.category,
        description: item.product.description,
        price: item.product.price,
        quantity: item.product.quantity,
        images: item.product.images
      },
      quantity: item.quantity,
      subtotal: item.product.price * item.quantity
    }));

  const subtotal = items.reduce((total, item) => total + item.subtotal, 0);
  const itemCount = items.reduce((total, item) => total + item.quantity, 0);
  const shipping = items.length > 0 ? deliveryFee : 0;

  return { items, itemCount, subtotal, deliveryFee: shipping, total: subtotal + shipping };
}

async function get(req, res, next) {
  try {
    return res.json(await serializeCart(req.session.user.id));
  } catch (error) {
    return next(error);
  }
}

async function addItem(req, res, next) {
  try {
    const product = await Product.findById(req.body.productId);
    if (!product) {
      return res.status(404).json({ message: "Product not found." });
    }

    const quantity = req.body.quantity || 1;
    const cart = await findOrCreateCart(req.session.user.id);
    const cartItem = cart.items.find((item) => item.product.equals(product._id));
    const nextQuantity = (cartItem ? cartItem.quantity : 0) + quantity;

    if (product.quantity < 1 || nextQuantity > product.quantity) {
      return res.status(409).json({ message: "The requested quantity is not available in stock." });
    }

    if (cartItem) {
      cartItem.quantity = nextQuantity;
    } else {
      cart.items.push({ product: product._id, quantity });
    }
    await cart.save();

    return res.status(200).json(await serializeCart(req.session.user.id));
  } catch (error) {
    return next(error);
  }
}

async function updateItem(req, res, next) {
  try {
    const cart = await Cart.findOne({ user: req.session.user.id });
    const cartItem = cart && cart.items.find((item) => item.product.equals(req.params.productId));
    if (!cartItem) {
      return res.status(404).json({ message: "This product is not in your cart." });
    }

    const product = await Product.findById(req.params.productId);
    if (!product) {
      return res.status(404).json({ message: "Product not found." });
    }
    if (req.body.quantity > product.quantity) {
      return res.status(409).json({ message: "The requested quantity is not available in stock." });
    }

    cartItem.quantity = req.body.quantity;
    await cart.save();
    return res.json(await serializeCart(req.session.user.id));
  } catch (error) {
    return next(error);
  }
}

async function removeItem(req, res, next) {
  try {
    await Cart.updateOne(
      { user: req.session.user.id },
      { $pull: { items: { product: req.params.productId } } }
    );
    return res.json(await serializeCart(req.session.user.id));
  } catch (error) {
    return next(error);
  }
}

async function clear(req, res, next) {
  try {
    await Cart.updateOne({ user: req.session.user.id }, { $set: { items: [] } });
    return res.json(await serializeCart(req.session.user.id));
  } catch (error) {
    return next(error);
  }
}

module.exports = { get, addItem, updateItem, removeItem, clear };
