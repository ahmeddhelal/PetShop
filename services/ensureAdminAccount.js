const User = require("../models/User");
const { hashPassword } = require("../utils/password");

async function ensureAdminAccount() {
  const email = process.env.ADMIN_EMAIL.trim().toLowerCase();
  const existingAdmin = await User.findOne({ email });

  if (existingAdmin) {
    if (existingAdmin.role !== "admin") {
      throw new Error("ADMIN_EMAIL belongs to a non-admin account. Configure a different ADMIN_EMAIL.");
    }
    return;
  }

  const passwordHash = await hashPassword(process.env.ADMIN_PASSWORD);
  await User.create({
    name: "PetShop Admin",
    email,
    passwordHash,
    role: "admin"
  });
}

module.exports = ensureAdminAccount;
