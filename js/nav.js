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
