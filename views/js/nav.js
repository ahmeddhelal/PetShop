// Theme preference (saved preference, otherwise the system preference)
const savedTheme = localStorage.getItem("petshopTheme");
const preferredTheme = savedTheme || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");

document.documentElement.setAttribute("data-theme", preferredTheme);

function updateThemeButton(button) {
  const isDark = document.documentElement.getAttribute("data-theme") === "dark";
  button.innerHTML = isDark ? "☀️" : "🌙";
  button.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
  button.setAttribute("title", isDark ? "Switch to light mode" : "Switch to dark mode");
  button.setAttribute("aria-pressed", isDark ? "true" : "false");
}

function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute("data-theme");
  const nextTheme = currentTheme === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", nextTheme);
  localStorage.setItem("petshopTheme", nextTheme);
  document.querySelectorAll(".theme-toggle").forEach(updateThemeButton);
}

function createThemeToggle() {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "theme-toggle";
  button.addEventListener("click", toggleTheme);
  updateThemeButton(button);
  return button;
}

function createLanguageToggle() {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "language-toggle";
  button.addEventListener("click", () => {
    const nextLanguage = window.getCurrentLanguage() === "ar" ? "en" : "ar";
    window.applyLanguage(nextLanguage);
  });
  button.textContent = window.getCurrentLanguage() === "ar" ? "English" : "العربية";
  button.setAttribute(
    "aria-label",
    window.getCurrentLanguage() === "ar" ? "Switch language to English" : "تغيير اللغة إلى العربية"
  );
  return button;
}

const navLinks = document.querySelector(".nav-links");
if (navLinks) {
  const languageItem = document.createElement("li");
  languageItem.append(createLanguageToggle());
  navLinks.append(languageItem);
  const themeItem = document.createElement("li");
  themeItem.append(createThemeToggle());
  navLinks.append(themeItem);
}

const sidebar = document.querySelector(".sidebar");
if (sidebar) {
  const languageItem = document.createElement("div");
  languageItem.className = "theme-toggle-item";
  languageItem.append(createLanguageToggle());
  sidebar.append(languageItem);
  const themeItem = document.createElement("div");
  themeItem.className = "theme-toggle-item";
  themeItem.append(createThemeToggle());
  sidebar.append(themeItem);
}

const topBar = document.querySelector(".top-bar");
if (topBar) {
  topBar.append(createLanguageToggle());
  topBar.append(createThemeToggle());
}

const navButton = document.querySelector(".btn-nav");
const cartNavLinks = document.querySelectorAll(".nav-links a[href*='cart.html']");
let signedInUser = null;
let cartItemCount = 0;

function updateCartLinks() {
  const label = window.getCurrentLanguage() === "ar"
    ? `السلة (${cartItemCount})`
    : `Cart (${cartItemCount})`;
  cartNavLinks.forEach((link) => {
    link.textContent = label;
  });
}

async function refreshCartCount() {
  if (!signedInUser || signedInUser.role !== "customer") {
    cartItemCount = 0;
    updateCartLinks();
    return;
  }

  try {
    const response = await fetch("/api/cart");
    const result = await parseApiResponse(response);
    if (!response.ok) {
      throw new Error(result.message || "Could not load cart count.");
    }
    cartItemCount = result.itemCount;
    updateCartLinks();
  } catch (error) {
    console.error("Could not load cart count:", error);
  }
}

updateCartLinks();
window.addEventListener("petshop:cartchange", refreshCartCount);
document.addEventListener("petshop:languagechange", updateCartLinks);

if (navButton) {
  fetch("/api/auth/me")
    .then(parseApiResponse)
    .then(({ user }) => {
      if (!user) return;
      signedInUser = user;
      navButton.textContent = "Log Out";
      navButton.href = "#";
      navButton.addEventListener("click", (event) => {
        event.preventDefault();
        logout();
      });
      refreshCartCount();
    })
    .catch((error) => console.error("Could not check sign-in status:", error));
}

async function logout() {
  try {
    const response = await fetch("/api/auth/logout", { method: "POST" });
    if (!response.ok && response.status !== 401) {
      throw new Error("Could not sign out. Please try again.");
    }
  } catch (error) {
    window.alert(window.getCurrentLanguage() === "ar" ? "تعذّر تسجيل الخروج. حاول مرة أخرى." : error.message);
    return;
  }

  sessionStorage.removeItem("petshopLoggedIn");

  const dialog = document.createElement("dialog");
  dialog.className = "logout-prompt";
  dialog.setAttribute("aria-labelledby", "logout-prompt-title");
  dialog.setAttribute("aria-describedby", "logout-prompt-description");
  dialog.innerHTML = `
    <div class="login-prompt-content">
      <button class="login-prompt-close" type="button" aria-label="Close logout message">&times;</button>
      <span class="badge">PetShop</span>
      <h2 id="logout-prompt-title">See you next time!</h2>
      <p id="logout-prompt-description">You have been logged out of your PetShop account.</p>
      <div class="login-prompt-actions">
        <button class="btn-primary" type="button">Continue</button>
      </div>
    </div>
  `;

  document.body.append(dialog);
  dialog.querySelector(".login-prompt-close").addEventListener("click", () => dialog.close());
  dialog.querySelector(".btn-primary").addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => window.location.reload());
  dialog.showModal();
}
