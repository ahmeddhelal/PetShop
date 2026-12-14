document.getElementById("admin-login-form").addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;
  const message = document.getElementById("loginMessage");
  message.textContent = "";
  document.getElementById("emailError").textContent = "";
  document.getElementById("passwordError").textContent = "";

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    document.getElementById("emailError").textContent = "Enter a valid email address.";
    return;
  }
  if (!password || password.length > 128) {
    document.getElementById("passwordError").textContent = "Enter your password.";
    return;
  }

  try {
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });
    const result = await parseApiResponse(response);

    if (!response.ok) {
      throw new Error(result.message || "Unable to sign in.");
    }
    if (!result.user || result.user.role !== "admin") {
      await fetch("/api/auth/logout", { method: "POST" });
      throw new Error("This account does not have administrator access.");
    }

    window.location.href = "admin-dashboard.html";
  } catch (error) {
    message.textContent = error.message;
  }
});
