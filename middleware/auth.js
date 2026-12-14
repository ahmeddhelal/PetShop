function requireAuthentication(req, res, next) {
  if (!req.session.user) {
    return res.status(401).json({ message: "Please sign in to continue." });
  }

  return next();
}

function requireAdmin(req, res, next) {
  if (!req.session.user || req.session.user.role !== "admin") {
    return res.status(403).json({ message: "Administrator access is required." });
  }

  return next();
}

module.exports = { requireAuthentication, requireAdmin };
