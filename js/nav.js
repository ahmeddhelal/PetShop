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

const navLinks = document.querySelector(".nav-links");
if (navLinks) {
  const themeItem = document.createElement("li");
  themeItem.append(createThemeToggle());
  navLinks.append(themeItem);
}

const sidebar = document.querySelector(".sidebar");
if (sidebar) {
  const themeItem = document.createElement("div");
  themeItem.className = "theme-toggle-item";
  themeItem.append(createThemeToggle());
  sidebar.append(themeItem);
}

const topBar = document.querySelector(".top-bar");
if (topBar) {
  topBar.append(createThemeToggle());
}

// Changes the "Login / Sign Up" button in the navbar to "Log Out" when the user is logged in

let navButton = document.querySelector(".btn-nav");

if (navButton != null && sessionStorage.getItem("petshopLoggedIn") == "true") {
  navButton.innerHTML = "Log Out";
  navButton.setAttribute("href", "#");
  navButton.addEventListener("click", (event) => {
    event.preventDefault();
    logout();
  });
}

function logout() {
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
