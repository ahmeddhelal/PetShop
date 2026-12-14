require("dotenv").config();

const path = require("node:path");
const fs = require("node:fs/promises");
const express = require("express");
const session = require("express-session");
const MongoStore = require("connect-mongo").default;
const helmet = require("helmet");
const connectDB = require("./config/db");
const validateEnvironment = require("./config/validateEnvironment");
const ensureAdminAccount = require("./services/ensureAdminAccount");
const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");
const adminRoutes = require("./routes/adminRoutes");
const cartRoutes = require("./routes/cartRoutes");
const metadataRoutes = require("./routes/metadataRoutes");

validateEnvironment();

const uploadsDirectory = path.join(__dirname, "uploads");
const viewsDirectory = path.join(__dirname, "views");
const app = express();

app.set("views", viewsDirectory);
if (process.env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}

app.disable("x-powered-by");
app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: "20kb" }));
app.use(express.urlencoded({ extended: false, limit: "20kb" }));
app.use(
  session({
    name: "petshop.sid",
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      mongoUrl: process.env.MONGODB_URI,
      collectionName: "sessions",
      ttl: 60 * 60 * 24 * 7
    }),
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 1000 * 60 * 60 * 24 * 7
    }
  })
);

app.use("/uploads", express.static(uploadsDirectory, { fallthrough: false, index: false }));
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api", metadataRoutes);

app.get(["/", "/index.html"], (req, res) => res.sendFile(path.join(viewsDirectory, "index.html")));
app.use("/pages", express.static(path.join(viewsDirectory, "pages"), { extensions: ["html"] }));
app.use("/css", express.static(path.join(viewsDirectory, "css")));
app.use("/js", express.static(path.join(viewsDirectory, "js")));
app.use("/images", express.static(path.join(viewsDirectory, "images")));

app.use("/api", (req, res) => {
  res.status(404).json({ message: "API endpoint not found." });
});

app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  if (error.name === "MulterError") {
    return res.status(400).json({ message: error.message });
  }

  if (error.status === 404 && req.path.startsWith("/uploads/")) {
    return res.status(404).json({ message: "Image not found." });
  }

  console.error(error);
  return res.status(error.status || 500).json({
    message: error.status && error.status < 500 ? error.message : "An unexpected server error occurred."
  });
});

async function start() {
  await fs.mkdir(uploadsDirectory, { recursive: true });
  await connectDB();
  await ensureAdminAccount();

  const port = Number(process.env.PORT) || 3000;
  return app.listen(port, () => {
    console.log(`PetShop server is running at http://localhost:${port}`);
  });
}

if (require.main === module) {
  start().catch((error) => {
    console.error("Could not start PetShop:", error);
    process.exitCode = 1;
  });
}

module.exports = { app, start };
