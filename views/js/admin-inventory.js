const inventoryRows = document.getElementById("inventoryRows");
const inventoryMessage = document.getElementById("inventoryMessage");
const itemForm = document.getElementById("itemForm");
const itemImages = document.getElementById("itemImages");
let editingProductId = null;

async function inventoryRequest(url, options) {
  const response = await fetch(url, options);
  if (response.status === 204) {
    return null;
  }

  const result = await parseApiResponse(response);
  if (!response.ok) {
    const detail = result.errors && result.errors.length
      ? ` ${result.errors.map((error) => error.message).join(" ")}`
      : "";
    throw new Error((result.message || "Request failed.") + detail);
  }
  return result;
}

function createCell(content) {
  const cell = document.createElement("td");
  cell.textContent = content;
  return cell;
}

function renderInventory(products) {
  inventoryRows.replaceChildren();
  document.getElementById("inventoryCount").textContent =
    window.getCurrentLanguage() === "ar"
      ? `${products.length} عنصر في الكتالوج`
      : `${products.length} item${products.length === 1 ? "" : "s"} in the catalog`;

  products.forEach((product) => {
    const row = document.createElement("tr");
    const imageCell = document.createElement("td");
    const image = document.createElement("img");
    image.src = product.images[0];
    image.alt = product.name;
    image.loading = "lazy";
    imageCell.append(image);
    row.append(imageCell);

    const itemCell = document.createElement("td");
    const itemName = document.createElement("strong");
    itemName.textContent = product.name;
    itemCell.append(itemName);
    row.append(itemCell);
    row.append(createCell(product.category));
    row.append(createCell(`${Number(product.price).toLocaleString()} EGP`));
    const quantityCell = createCell(String(product.quantity));
    if (product.quantity < 20) {
      quantityCell.classList.add("low");
    }
    row.append(quantityCell);

    const actions = document.createElement("td");
    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "small-btn";
    editButton.textContent = window.getCurrentLanguage() === "ar" ? "تعديل" : "Edit";
    editButton.addEventListener("click", () => editProduct(product));
    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "small-btn red-text";
    deleteButton.textContent = window.getCurrentLanguage() === "ar" ? "حذف" : "Delete";
    deleteButton.addEventListener("click", () => deleteProduct(product));
    actions.append(editButton, deleteButton);
    row.append(actions);
    inventoryRows.append(row);
  });
}

async function loadInventory() {
  inventoryMessage.textContent = "Loading inventory...";
  try {
    const params = new URLSearchParams();
    const search = document.querySelector(".search-row input[name='q']").value.trim();
    const category = document.querySelector(".search-row select[name='category']").value;
    if (search) params.set("q", search);
    if (category) params.set("category", category);

    const result = await inventoryRequest(`/api/products?${params.toString()}`);
    renderInventory(result.products);
    inventoryMessage.textContent = result.products.length ? "" : "No products match this filter.";
  } catch (error) {
    inventoryMessage.textContent = error.message;
  }
}

function editProduct(product) {
  editingProductId = product._id;
  document.getElementById("itemName").value = product.name;
  document.getElementById("itemCategory").value = product.category;
  document.getElementById("itemPrice").value = product.price;
  document.getElementById("itemQuantity").value = product.quantity;
  document.getElementById("itemDescription").value = product.description || "";
  itemImages.required = false;
  document.getElementById("imageHelp").textContent =
    "Leave pictures empty to keep the current pictures; selecting pictures replaces them.";
  document.getElementById("saveItemButton").textContent = "Update Item";
  inventoryMessage.textContent = "";
  window.location.hash = "item-form";
}

function clearItemForm() {
  itemForm.reset();
  editingProductId = null;
  itemImages.required = false;
  document.getElementById("imageHelp").textContent =
    "Add at least one picture. Selecting pictures while editing replaces the existing pictures.";
  document.getElementById("saveItemButton").textContent = "Save Item";
}

async function deleteProduct(product) {
  const prompt = window.getCurrentLanguage() === "ar"
    ? `هل تريد حذف "${product.name}" من الكتالوج؟`
    : `Delete "${product.name}" from the catalog?`;
  if (!window.confirm(prompt)) {
    return;
  }

  try {
    await inventoryRequest(`/api/products/${product._id}`, { method: "DELETE" });
    inventoryMessage.textContent = "Product deleted.";
    await loadInventory();
  } catch (error) {
    inventoryMessage.textContent = error.message;
  }
}

document.querySelector(".search-row").addEventListener("submit", (event) => {
  event.preventDefault();
  loadInventory();
});

document.getElementById("clearItemButton").addEventListener("click", () => {
  clearItemForm();
  inventoryMessage.textContent = "";
});

itemForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  inventoryMessage.textContent = "";

  if (!itemForm.reportValidity()) {
    return;
  }
  if (!editingProductId && itemImages.files.length === 0) {
    inventoryMessage.textContent = "Add at least one product picture.";
    itemImages.focus();
    return;
  }
  const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
  if (
    itemImages.files.length > 5 ||
    Array.from(itemImages.files).some((file) => file.size > 5 * 1024 * 1024 || !allowedTypes.includes(file.type))
  ) {
    inventoryMessage.textContent = "Choose up to 5 pictures, each no larger than 5 MB.";
    return;
  }

  const formData = new FormData(itemForm);
  const url = editingProductId ? `/api/products/${editingProductId}` : "/api/products";
  const method = editingProductId ? "PUT" : "POST";
  const saveButton = document.getElementById("saveItemButton");
  saveButton.disabled = true;

  try {
    await inventoryRequest(url, { method, body: formData });
    inventoryMessage.textContent = editingProductId ? "Product updated." : "Product added.";
    clearItemForm();
    await loadInventory();
  } catch (error) {
    inventoryMessage.textContent = error.message;
  } finally {
    saveButton.disabled = false;
  }
});

itemImages.addEventListener("change", () => {
  if (itemImages.files.length > 5) {
    inventoryMessage.textContent = "Choose no more than 5 pictures.";
  }
});

document.addEventListener("petshop:languagechange", loadInventory);

loadInventory();
