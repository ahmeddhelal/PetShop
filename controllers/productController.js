const Product = require("../models/Product");
const { removeUploadedFiles, getUploadedFilePath } = require("../middleware/productUpload");

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function list(req, res, next) {
  try {
    const filter = {};
    if (req.query.q) {
      filter.name = { $regex: escapeRegex(req.query.q), $options: "i" };
    }
    if (req.query.category) {
      const selected = Array.isArray(req.query.category) ? req.query.category : [req.query.category];
      filter.category = { $in: selected };
    }
    if (req.query.max_price !== undefined) {
      filter.price = { $lte: req.query.max_price };
    }
    if (req.query.instock === "true") {
      filter.quantity = { $gt: 0 };
    }

    const products = await Product.find(filter).sort({ createdAt: -1 }).lean();
    return res.json({ products });
  } catch (error) {
    return next(error);
  }
}

async function create(req, res, next) {
  const files = req.files || [];
  if (files.length === 0) {
    return res.status(400).json({ message: "Add at least one product picture." });
  }

  try {
    const product = await Product.create({
      name: req.body.name,
      category: req.body.category,
      description: req.body.description || "",
      price: req.body.price,
      quantity: req.body.quantity,
      images: files.map((file) => `/uploads/${file.filename}`)
    });

    return res.status(201).json({ product });
  } catch (error) {
    try {
      await removeUploadedFiles(files);
    } catch (cleanupError) {
      return next(cleanupError);
    }
    return next(error);
  }
}

async function update(req, res, next) {
  let updated = false;
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      await removeUploadedFiles(req.files || []);
      return res.status(404).json({ message: "Product not found." });
    }

    product.name = req.body.name;
    product.category = req.body.category;
    product.description = req.body.description || "";
    product.price = req.body.price;
    product.quantity = req.body.quantity;

    const files = req.files || [];
    if (files.length > 0) {
      const oldImages = product.images;
      product.images = files.map((file) => `/uploads/${file.filename}`);
      await product.save();
      updated = true;
      await removeUploadedFiles(oldImages.map((image) => ({ path: getUploadedFilePath(image) })));
    } else {
      await product.save();
      updated = true;
    }

    return res.json({ product });
  } catch (error) {
    if (!updated) {
      try {
        await removeUploadedFiles(req.files || []);
      } catch (cleanupError) {
        return next(cleanupError);
      }
    }
    return next(error);
  }
}

async function remove(req, res, next) {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found." });
    }

    await removeUploadedFiles(product.images.map((image) => ({
      path: getUploadedFilePath(image)
    })));
    return res.status(204).end();
  } catch (error) {
    return next(error);
  }
}

module.exports = { list, create, update, remove };
