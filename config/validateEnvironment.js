function validateEnvironment() {
  const requiredEnvironment = ["MONGODB_URI", "SESSION_SECRET", "ADMIN_EMAIL", "ADMIN_PASSWORD"];
  const missingEnvironment = requiredEnvironment.filter((name) => !process.env[name]);

  if (missingEnvironment.length > 0) {
    throw new Error(`Missing required environment variables: ${missingEnvironment.join(", ")}`);
  }

  if (process.env.SESSION_SECRET.length < 32) {
    throw new Error("SESSION_SECRET must be at least 32 characters long.");
  }

  if (!/^(?=.*[A-Z])(?=.*\d).{8,128}$/.test(process.env.ADMIN_PASSWORD)) {
    throw new Error("ADMIN_PASSWORD must be 8 to 128 characters and include an uppercase letter and a number.");
  }
}

module.exports = validateEnvironment;
