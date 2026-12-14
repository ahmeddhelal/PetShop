const featuredProducts = document.getElementById("featuredProducts");
const featuredMessage = document.getElementById("featuredMessage");

async function loadFeaturedProducts() {
  try {
    const response = await fetch("/api/products");
    const result = await parseApiResponse(response);
    if (!response.ok) {
      throw new Error(result.message || "Could not load products.");
    }

    const cards = result.products.slice(0, 4).map((product) => {
      const article = document.createElement("article");
      article.className = "card";
      const image = document.createElement("img");
      image.className = "card-img";
      image.src = product.images[0];
      image.alt = product.name;
      image.loading = "lazy";

      const body = document.createElement("div");
      body.className = "card-body";
      const category = document.createElement("span");
      category.className = "badge";
      category.textContent = product.category;
      const name = document.createElement("h3");
      name.textContent = product.name;
      const description = document.createElement("p");
      description.textContent = product.description || "Available now at PetShop.";
      const footer = document.createElement("div");
      footer.className = "card-footer";
      const price = document.createElement("span");
      price.className = "price";
      price.textContent = `${Number(product.price).toLocaleString()} EGP`;
      const link = document.createElement("a");
      link.className = "btn-secondary";
      link.href = "pages/shop.html";
      link.textContent = "Shop";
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
          featuredMessage.textContent = error.message;
        } finally {
          if (product.quantity > 0) addButton.disabled = false;
        }
      });
      footer.append(price, link, addButton);
      body.append(category, name, description, footer);
      article.append(image, body);
      return article;
    });

    featuredProducts.replaceChildren(...cards);
    featuredMessage.textContent = cards.length ? "" : "Products will appear here once added by the admin.";
  } catch (error) {
    featuredMessage.textContent = error.message;
  }
}

loadFeaturedProducts();
