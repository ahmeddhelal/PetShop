async function requireAdminPage() {
  try {
    const response = await fetch("/api/auth/me");
    const result = await parseApiResponse(response);
    if (!response.ok || !result.user || result.user.role !== "admin") {
      window.location.replace("admin-login.html");
    }
  } catch (error) {
    window.location.replace("admin-login.html");
  }
}

document.querySelectorAll(".sidebar a[href='admin-login.html']").forEach((link) => {
  link.addEventListener("click", async (event) => {
    event.preventDefault();
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "../index.html";
  });
});

requireAdminPage();
