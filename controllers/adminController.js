const User = require("../models/User");

async function listUsers(req, res, next) {
  try {
    const filter = { role: "customer" };
    if (req.query.q) {
      const escapedQuery = req.query.q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [
        { name: { $regex: escapedQuery, $options: "i" } },
        { email: { $regex: escapedQuery, $options: "i" } },
        { phone: { $regex: escapedQuery, $options: "i" } }
      ];
    }

    const users = await User.find(filter).select("name email phone createdAt").sort({ createdAt: -1 }).lean();
    return res.json({ users });
  } catch (error) {
    return next(error);
  }
}

module.exports = { listUsers };
