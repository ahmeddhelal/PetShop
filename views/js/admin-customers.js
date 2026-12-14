const customerRows = document.getElementById("customerRows");
const customerMessage = document.getElementById("customerMessage");
const customerSearch = document.querySelector(".search-row");

async function loadCustomers() {
  const search = customerSearch.querySelector("input[name='q']").value.trim();
  const params = new URLSearchParams();
  if (search) params.set("q", search);
  customerMessage.textContent = "Loading customers...";

  try {
    const response = await fetch(`/api/admin/users?${params.toString()}`);
    const result = await parseApiResponse(response);
    if (!response.ok) {
      throw new Error(result.message || "Could not load customers.");
    }

    customerRows.replaceChildren();
    result.users.forEach((user) => {
      const row = document.createElement("tr");
      [user.name, user.email, user.phone || "—", new Date(user.createdAt).toLocaleDateString(window.getCurrentLanguage())].forEach((value) => {
        const cell = document.createElement("td");
        cell.textContent = value;
        row.append(cell);
      });
      customerRows.append(row);
    });
    customerMessage.textContent = result.users.length ? "" : "No customers found.";
  } catch (error) {
    customerMessage.textContent = error.message;
  }
}

customerSearch.addEventListener("submit", (event) => {
  event.preventDefault();
  loadCustomers();
});

document.addEventListener("petshop:languagechange", loadCustomers);

loadCustomers();
