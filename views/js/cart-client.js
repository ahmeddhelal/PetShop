async function addProductToCart(productId, quantity) {
  const response = await fetch("/api/cart/items", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ productId, quantity: quantity || 1 })
  });
  const result = await parseApiResponse(response);

  if (response.status === 401) {
    const authPath = window.location.pathname.includes("/pages/")
      ? "auth.html?return=cart.html"
      : "pages/auth.html?return=cart.html";
    window.location.href = authPath;
    return null;
  }
  if (!response.ok) {
    throw new Error(result.message || "Could not add this product to your cart.");
  }

  window.dispatchEvent(new Event("petshop:cartchange"));
  return result;
}
