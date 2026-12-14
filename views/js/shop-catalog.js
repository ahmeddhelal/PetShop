const productGrid = document.getElementById("productGrid");
const catalogMessage = document.getElementById("catalogMessage");
const catalogFilters = document.getElementById("catalogFilters");
const catalogSearch = document.getElementById("catalogSearch");

function createProductCard(product) {
  const article = document.createElement("article");
  article.className = "card";

  const image = document.createElement("img");
  image.className = "card-img";
  image.src = product.images[0];
  image.alt = product.name;
  image.loading = "lazy";

  const body = document.createElement("div");
  body.className = "card-body";
  const badge = document.createElement("span");
  badge.className = "badge";
  badge.textContent = product.category;
  const title = document.createElement("h3");
  title.textContent = product.name;
  const description = document.createElement("p");
  description.textContent = product.description || "Available now at PetShop.";
  const footer = document.createElement("div");
  footer.className = "card-footer";
  const price = document.createElement("span");
  price.className = "price";
  price.textContent = `${Number(product.price).toLocaleString()} EGP`;
  const quantity = document.createElement("span");
  quantity.textContent = product.quantity > 0
    ? window.getCurrentLanguage() === "ar" ? `متوفر في المخزون: ${product.quantity}` : `${product.quantity} in stock`
    : window.getCurrentLanguage() === "ar" ? "نفد المخزون" : "Out of stock";
  const addButton = document.createElement("button");
  addButton.type = "button";
  addButton.className = "btn-primary cart-add-button";
  addButton.textContent = product.quantity > 0 ? "Add to Cart" : "Out of stock";
  addButton.disabled = product.quantity < 1;
  addButton.addEventListener("click", async () => {
    addButton.disabled = true;
    try {
      const cart = await addProductToCart(product._id);
      if (cart) {
        addButton.textContent = window.getCurrentLanguage() === "ar" ? "تمت الإضافة" : "Added to Cart";
      }
    } catch (error) {
      catalogMessage.textContent = error.message;
    } finally {
      if (product.quantity > 0) addButton.disabled = false;
    }
  });
  footer.append(price, quantity, addButton);
  body.append(badge, title, description, footer);
  article.append(image, body);
  return article;
}

async function loadCatalog() {
  const params = new URLSearchParams();
  const search = catalogSearch.querySelector("input[name='q']").value.trim();
  if (search) params.set("q", search);

  const selectedCategories = catalogFilters.querySelectorAll("input[name='cat']:checked");
  if (selectedCategories.length === 0) {
    productGrid.replaceChildren();
    catalogMessage.textContent = "Select at least one category to view products.";
    return;
  }
  selectedCategories.forEach((input) => {
    params.append("category", input.value);
  });
  if (catalogFilters.querySelector("input[name='avail']:checked").value === "instock") {
    params.set("instock", "true");
  }
  params.set("max_price", catalogFilters.querySelector("input[name='max_price']").value);

  catalogMessage.textContent = "Loading products...";
  try {
    const response = await fetch(`/api/products?${params.toString()}`);
    const result = await parseApiResponse(response);
    if (!response.ok) {
      throw new Error(result.message || "Could not load products.");
    }

    productGrid.replaceChildren(...result.products.map(createProductCard));
    catalogMessage.textContent = result.products.length ? "" : "No products match these filters.";
  } catch (error) {
    catalogMessage.textContent = error.message;
  }
}

catalogFilters.addEventListener("submit", (event) => {
  event.preventDefault();
  loadCatalog();
});
catalogSearch.addEventListener("submit", (event) => {
  event.preventDefault();
  loadCatalog();
});

loadCatalog();
