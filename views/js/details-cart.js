const detailsCartMessage = document.getElementById("detailsCartMessage");
const detailProducts = new WeakMap();

function setDetailCartButton(button, product) {
  const isArabic = window.getCurrentLanguage() === "ar";
  button.textContent = !product
    ? isArabic ? "غير متوفر في المتجر" : "Not in the store"
    : product.quantity < 1
      ? isArabic ? "نفد المخزون" : "Out of stock"
      : isArabic ? "أضف إلى السلة" : "Add to Shopping Cart";
  button.disabled = !product || product.quantity < 1;
}

function showUploadedProductImages(article, product) {
  const [mainImageUrl, ...thumbnailUrls] = product.images || [];
  if (!mainImageUrl) return;

  const mainImage = article.querySelector(".details-image");
  const thumbnailRow = article.querySelector(".thumb-row");
  mainImage.src = mainImageUrl;
  mainImage.alt = product.name;

  if (!thumbnailRow) return;
  thumbnailRow.replaceChildren(...thumbnailUrls.map((imageUrl, index) => {
    const thumbnail = document.createElement("img");
    thumbnail.src = imageUrl;
    thumbnail.alt = `${product.name} image ${index + 2}`;
    thumbnail.className = "thumb-img";
    thumbnail.loading = "lazy";
    thumbnail.addEventListener("click", () => {
      mainImage.src = imageUrl;
      mainImage.alt = thumbnail.alt;
      thumbnailRow.querySelectorAll(".thumb-img").forEach((image) => {
        image.classList.toggle("active", image === thumbnail);
      });
    });
    return thumbnail;
  }));
  thumbnailRow.hidden = thumbnailUrls.length === 0;
}

async function connectDetailForms() {
  try {
    const response = await fetch("/api/products");
    const result = await parseApiResponse(response);
    if (!response.ok) {
      throw new Error(result.message || "Could not load products.");
    }

    const productsByName = new Map(
      result.products.map((product) => [product.name.trim().toLocaleLowerCase(), product])
    );

    document.querySelectorAll(".item-detail").forEach((article) => {
      const name = article.querySelector("h1").textContent.trim();
      const product = productsByName.get(name.toLocaleLowerCase());
      const form = article.querySelector(".purchase-form");
      const quantityInput = form.querySelector("input[name='quantity']");
      const addButton = form.querySelector("button[type='submit']");

      detailProducts.set(article, product || null);
      if (product) {
        showUploadedProductImages(article, product);
      }
      setDetailCartButton(addButton, product);
      if (product) {
        quantityInput.max = String(Math.max(1, product.quantity));
      }

      form.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (!product || !quantityInput.reportValidity()) return;

        addButton.disabled = true;
        addButton.dataset.pending = "true";
        try {
          const cart = await addProductToCart(product._id, Number(quantityInput.value));
          if (cart) {
            detailsCartMessage.textContent = window.getCurrentLanguage() === "ar"
              ? "تمت إضافة المنتج إلى سلة التسوق."
              : "Product added to your cart.";
          }
        } catch (error) {
          detailsCartMessage.textContent = error.message;
        } finally {
          delete addButton.dataset.pending;
          setDetailCartButton(addButton, product);
        }
      });
    });
  } catch (error) {
    detailsCartMessage.textContent = error.message;
  }
}

document.addEventListener("petshop:languagechange", () => {
  document.querySelectorAll(".item-detail").forEach((article) => {
    const button = article.querySelector(".purchase-form button[type='submit']");
    if (button.dataset.pending !== "true") {
      setDetailCartButton(button, detailProducts.get(article));
    }
  });
});

connectDetailForms();
