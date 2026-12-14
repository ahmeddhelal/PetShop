const User = require("../models/User");
const { hashPassword, verifyPassword } = require("../utils/password");
const { normalizePhoneNumber } = require("../utils/phone");

function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role
  };
}

function startSession(req, user) {
  return new Promise((resolve, reject) => {
    req.session.regenerate((error) => {
      if (error) {
        reject(error);
        return;
      }

      req.session.user = publicUser(user);
      req.session.save((saveError) => (saveError ? reject(saveError) : resolve()));
    });
  });
}

async function register(req, res, next) {
  try {
    const email = req.body.email.toLowerCase();
    const existingUser = await User.findOne({ email }).select("_id");

    if (existingUser) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }

    const user = await User.create({
      name: req.body.name,
      email,
      phone: req.body.phone
        ? normalizePhoneNumber(req.body.phone, req.body.phoneCountry)
        : undefined,
      passwordHash: await hashPassword(req.body.password),
      role: "customer"
    });

    await startSession(req, user);
    return res.status(201).json({ user: publicUser(user) });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }
    return next(error);
  }
}

async function login(req, res, next) {
  try {
    const user = await User.findOne({ email: req.body.email.toLowerCase() }).select("+passwordHash");

    if (!user || !(await verifyPassword(req.body.password, user.passwordHash))) {
      return res.status(401).json({ message: "Email or password is incorrect." });
    }

    await startSession(req, user);
    return res.json({ user: publicUser(user) });
  } catch (error) {
    return next(error);
  }
}

function getCurrentUser(req, res) {
  return res.json({ user: req.session.user || null });
}

function logout(req, res, next) {
  req.session.destroy((error) => {
    if (error) {
      return next(error);
    }
    res.clearCookie("petshop.sid", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production"
    });
    return res.status(204).end();
  });
}

module.exports = { register, login, getCurrentUser, logout };
