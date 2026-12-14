const cartRows = document.getElementById("cartRows");
const cartMessage = document.getElementById("cartMessage");
const cartLoginPrompt = document.getElementById("cartLoginPrompt");
const clearCartButton = document.getElementById("clearCartButton");
const checkoutButton = document.getElementById("checkoutButton");
let currentCart = null;

async function cartRequest(url, options) {
  const response = await fetch(url, options);
  const result = await parseApiResponse(response);
  if (!response.ok) {
    const error = new Error(result.message || "Could not update your cart.");
    error.status = response.status;
    throw error;
  }
  return result;
}

function formatCartPrice(amount) {
  return new Intl.NumberFormat(window.getCurrentLanguage(), {
    style: "currency",
    currency: "EGP",
    maximumFractionDigits: 2
  }).format(amount);
}

function createCartRow(item) {
  const { product } = item;
  const row = document.createElement("tr");

  const productCell = document.createElement("td");
  const productInfo = document.createElement("div");
  productInfo.className = "cart-product";
  const image = document.createElement("img");
  image.src = product.images[0];
  image.alt = product.name;
  image.loading = "lazy";
  const name = document.createElement("span");
  name.textContent = product.name;
  productInfo.append(image, name);
  productCell.append(productInfo);
  row.append(productCell);

  const unitPrice = document.createElement("td");
  unitPrice.className = "money";
  unitPrice.textContent = formatCartPrice(product.price);
  row.append(unitPrice);

  const quantityCell = document.createElement("td");
  const quantityLabel = document.createElement("label");
  quantityLabel.className = "visually-hidden";
  quantityLabel.textContent = window.getCurrentLanguage() === "ar"
    ? `الكمية لـ ${product.name}`
    : `Quantity for ${product.name}`;
  const quantityInput = document.createElement("input");
  quantityInput.className = "quantity-input";
  quantityInput.type = "number";
  quantityInput.min = "1";
  quantityInput.max = String(Math.max(1, product.quantity));
  quantityInput.value = String(item.quantity);
  quantityInput.setAttribute("aria-label", quantityLabel.textContent);
  quantityInput.addEventListener("change", async () => {
    if (!quantityInput.reportValidity()) return;
    quantityInput.disabled = true;
    try {
      currentCart = await cartRequest(`/api/cart/items/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity: Number(quantityInput.value) })
      });
      renderCart(currentCart);
      cartMessage.textContent = "";
      window.dispatchEvent(new Event("petshop:cartchange"));
    } catch (error) {
      cartMessage.textContent = error.message;
      await loadCart();
    }
  });
  quantityCell.append(quantityLabel, quantityInput);
  row.append(quantityCell);

  const subtotal = document.createElement("td");
  subtotal.className = "money";
  subtotal.textContent = formatCartPrice(item.subtotal);
  row.append(subtotal);

  const removeCell = document.createElement("td");
  const removeButton = document.createElement("button");
  removeButton.className = "remove-button";
  removeButton.type = "button";
  removeButton.textContent = "×";
  removeButton.setAttribute(
    "aria-label",
    window.getCurrentLanguage() === "ar"
      ? `إزالة ${product.name} من السلة`
      : `Remove ${product.name} from cart`
  );
  removeButton.addEventListener("click", async () => {
    removeButton.disabled = true;
    try {
      currentCart = await cartRequest(`/api/cart/items/${product.id}`, { method: "DELETE" });
      renderCart(currentCart);
      cartMessage.textContent = "";
      window.dispatchEvent(new Event("petshop:cartchange"));
    } catch (error) {
      cartMessage.textContent = error.message;
      removeButton.disabled = false;
    }
  });
  removeCell.append(removeButton);
  row.append(removeCell);
  return row;
}

function renderCart(cart) {
  cartRows.replaceChildren(...cart.items.map(createCartRow));
  document.getElementById("cartSubtotal").textContent = formatCartPrice(cart.subtotal);
  document.getElementById("cartDelivery").textContent = formatCartPrice(cart.deliveryFee);
  document.getElementById("cartTotal").textContent = formatCartPrice(cart.total);

  const hasItems = cart.items.length > 0;
  clearCartButton.hidden = !hasItems;
  checkoutButton.setAttribute("aria-disabled", String(!hasItems));
  checkoutButton.tabIndex = hasItems ? 0 : -1;
  if (hasItems) {
    cartMessage.textContent = "";
  } else {
    cartMessage.textContent = window.getCurrentLanguage() === "ar"
      ? "سلة التسوق فارغة."
      : "Your cart is empty.";
  }
}

async function loadCart() {
  cartMessage.textContent = window.getCurrentLanguage() === "ar" ? "جارٍ تحميل السلة..." : "Loading your cart...";
  cartLoginPrompt.hidden = true;
  try {
    currentCart = await cartRequest("/api/cart");
    renderCart(currentCart);
    window.dispatchEvent(new Event("petshop:cartchange"));
  } catch (error) {
    if (error.status === 401) {
      cartRows.replaceChildren();
      cartMessage.textContent = "";
      cartLoginPrompt.hidden = false;
      document.getElementById("cartSubtotal").textContent = formatCartPrice(0);
      document.getElementById("cartDelivery").textContent = formatCartPrice(0);
      document.getElementById("cartTotal").textContent = formatCartPrice(0);
      checkoutButton.setAttribute("aria-disabled", "true");
      checkoutButton.tabIndex = -1;
      return;
    }
    cartMessage.textContent = error.message;
  }
}

clearCartButton.addEventListener("click", async () => {
  const confirmMessage = window.getCurrentLanguage() === "ar"
    ? "هل تريد إزالة جميع المنتجات من سلة التسوق؟"
    : "Remove everything from your cart?";
  if (!window.confirm(confirmMessage)) return;

  clearCartButton.disabled = true;
  try {
    currentCart = await cartRequest("/api/cart", { method: "DELETE" });
    renderCart(currentCart);
    window.dispatchEvent(new Event("petshop:cartchange"));
  } catch (error) {
    cartMessage.textContent = error.message;
  } finally {
    clearCartButton.disabled = false;
  }
});

document.addEventListener("petshop:languagechange", () => {
  if (currentCart) {
    renderCart(currentCart);
  }
});

loadCart();
