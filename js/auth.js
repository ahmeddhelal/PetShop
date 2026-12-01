// Validation for the Sign In and Create Account forms (auth.html)

let emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
let passRegex = /^(?=.*[A-Z])(?=.*\d).{8,}$/;
let phoneRegex = /^\+?\d{10,15}$/;

// show a message under a field and make its border red
function showError(inputId, message) {
  document.getElementById(inputId + "-error").innerHTML = message;
  document.getElementById(inputId).style.borderColor = "red";
}

// remove the message and the red border
function clearError(inputId) {
  document.getElementById(inputId + "-error").innerHTML = "";
  document.getElementById(inputId).style.borderColor = "";
}

// after a correct form, go back to the cart if the user came from there
function loginUser() {
  sessionStorage.setItem("petshopLoggedIn", "true");

  if (window.location.search == "?return=cart.html") {
    window.location.href = "cart.html";
  } else {
    window.location.href = "../index.html";
  }
}

function validateLogin() {
  let email = document.getElementById("login-email").value;
  let password = document.getElementById("login-password").value;
  let valid = true;

  clearError("login-email");
  clearError("login-password");

  if (email == "") {
    showError("login-email", "Please enter your email");
    valid = false;
  } else if (!emailRegex.test(email)) {
    showError("login-email", "Please enter a valid email");
    valid = false;
  }

  if (password == "") {
    showError("login-password", "Please enter your password");
    valid = false;
  } else if (password.length < 8) {
    showError("login-password", "Password must be at least 8 characters");
    valid = false;
  }

  if (valid) {
    loginUser();
  }
  return false;
}

function validateSignup() {
  let name = document.getElementById("register-name").value;
  let email = document.getElementById("register-email").value;
  let phone = document.getElementById("register-phone").value.replace(/ /g, "");
  let password = document.getElementById("register-password").value;
  let confirmPassword = document.getElementById("confirm-password").value;
  let valid = true;

  clearError("register-name");
  clearError("register-email");
  clearError("register-phone");
  clearError("register-password");
  clearError("confirm-password");

  if (name.length < 3) {
    showError("register-name", "Name must be at least 3 characters");
    valid = false;
  }

  if (!emailRegex.test(email)) {
    showError("register-email", "Please enter a valid email");
    valid = false;
  }

  if (!phoneRegex.test(phone)) {
    showError("register-phone", "Phone must be 10-15 digits");
    valid = false;
  }

  if (!passRegex.test(password)) {
    showError("register-password", "Password must be 8 characters with a capital letter and a number");
    valid = false;
  }

  if (confirmPassword != password || confirmPassword == "") {
    showError("confirm-password", "Passwords do not match");
    valid = false;
  }

  if (valid) {
    alert("Account created successfully");
    loginUser();
  }
  return false;
}
