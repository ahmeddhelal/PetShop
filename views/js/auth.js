const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const passRegex = /^(?=.*[A-Z])(?=.*\d).{8,128}$/;
const phoneRegex = /^[0-9 ()-]{4,20}$/;

function showError(inputId, message) {
  document.getElementById(inputId + "-error").textContent = message;
  document.getElementById(inputId).style.borderColor = "red";
}

function clearError(inputId) {
  document.getElementById(inputId + "-error").textContent = "";
  document.getElementById(inputId).style.borderColor = "";
}

function showAuthMessage(message) {
  document.getElementById("auth-message").textContent = message;
}

async function submitAuthForm(url, payload) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  const result = await parseApiResponse(response);

  if (!response.ok) {
    throw new Error(result.message || "Unable to complete your request.");
  }

  sessionStorage.setItem("petshopLoggedIn", "true");
  if (window.location.search === "?return=cart.html") {
    window.location.href = "cart.html";
  } else {
    window.location.href = "../index.html";
  }
}

document.getElementById("login-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  showAuthMessage("");
  clearError("login-email");
  clearError("login-password");

  const email = document.getElementById("login-email").value.trim();
  const password = document.getElementById("login-password").value;

  if (!emailRegex.test(email)) {
    showError("login-email", "Please enter a valid email.");
    return;
  }
  if (!password || password.length > 128) {
    showError("login-password", "Enter a password of up to 128 characters.");
    return;
  }

  try {
    await submitAuthForm("/api/auth/login", { email, password });
  } catch (error) {
    showAuthMessage(error.message);
  }
});

document.getElementById("register-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  showAuthMessage("");
  ["register-name", "register-email", "register-country", "register-phone", "register-password", "confirm-password"].forEach(clearError);

  const name = document.getElementById("register-name").value.trim();
  const email = document.getElementById("register-email").value.trim();
  const phone = document.getElementById("register-phone").value.trim();
  const phoneCountry = document.getElementById("register-country").value;
  const password = document.getElementById("register-password").value;
  const confirmPassword = document.getElementById("confirm-password").value;
  let valid = true;

  if (name.length < 2 || name.length > 80) {
    showError("register-name", "Name must be 2 to 80 characters.");
    valid = false;
  }
  if (!emailRegex.test(email) || email.length > 254) {
    showError("register-email", "Please enter a valid email.");
    valid = false;
  }
  if (phone && !phoneRegex.test(phone)) {
    showError("register-phone", "Enter a valid phone number using digits and common separators.");
    valid = false;
  }
  if (!passRegex.test(password)) {
    showError("register-password", "Use 8-128 characters with an uppercase letter and a number.");
    valid = false;
  }
  if (confirmPassword !== password) {
    showError("confirm-password", "Passwords do not match.");
    valid = false;
  }
  if (!valid) {
    return;
  }

  try {
    await submitAuthForm("/api/auth/register", { name, email, phone, phoneCountry, password });
  } catch (error) {
    showAuthMessage(error.message);
  }
});

async function loadPhoneCountries() {
  const countrySelect = document.getElementById("register-country");
  const selectedCountry = countrySelect.value || "EG";

  try {
    const response = await fetch("/api/phone-countries");
    const result = await parseApiResponse(response);
    if (!response.ok) {
      throw new Error(result.message || "Could not load country calling codes.");
    }

    const language = window.getCurrentLanguage();
    const displayNames = new Intl.DisplayNames([language], { type: "region" });
    const countries = result.countries.map(({ country, callingCode }) => ({
      country,
      callingCode,
      name: displayNames.of(country) || country
    }));
    countries.sort((left, right) => left.name.localeCompare(right.name, language));

    countrySelect.replaceChildren(...countries.map(({ country, callingCode, name }) => {
      const option = document.createElement("option");
      option.value = country;
      option.textContent = `${name} (+${callingCode})`;
      return option;
    }));
    countrySelect.value = countries.some(({ country }) => country === selectedCountry)
      ? selectedCountry
      : "EG";
    clearError("register-country");
  } catch (error) {
    showError("register-country", error.message);
  }
}

document.addEventListener("petshop:languagechange", loadPhoneCountries);
loadPhoneCountries();
