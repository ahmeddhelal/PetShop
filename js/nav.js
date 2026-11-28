// Changes the "Login / Sign Up" button in the navbar to "Log Out" when the user is logged in

let navButton = document.querySelector(".btn-nav");

if (navButton != null && sessionStorage.getItem("petshopLoggedIn") == "true") {
  navButton.innerHTML = "Log Out";
  navButton.setAttribute("href", "#");
  navButton.setAttribute("onclick", "logout()");
}

function logout() {
  sessionStorage.removeItem("petshopLoggedIn");
  alert("You have been logged out");
  window.location.reload();
}
