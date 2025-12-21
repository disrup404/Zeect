document.addEventListener("DOMContentLoaded", function () {
  const categoryButtons = document.querySelectorAll(".filter-btn");
  const products = document.querySelectorAll(".product-card");
  const modal = document.getElementById("productModal");
  const closeBtn = document.querySelector(".close-btn");

  const modalImage = document.getElementById("modalImage");
  const modalName = document.getElementById("modalName");
  const modalCategory = document.getElementById("modalCategory");
  const modalDescription = document.getElementById("modalDescription");
  const modalPrice = document.getElementById("modalPrice");
  const modalOrder = document.getElementById("modalOrder");

  // 🧩 Filter by category
  categoryButtons.forEach(button => {
    button.addEventListener("click", () => {
      const category = button.dataset.category.toLowerCase();
      products.forEach(product => {
        const productCategory = product.dataset.category.toLowerCase();
        product.style.display = (category === "all" || productCategory === category) ? "block" : "none";
      });
    });
  });

  // 🪄 Product click => open modal
  products.forEach(product => {
    product.addEventListener("click", () => {
      modalImage.src = product.querySelector("img").src;
      modalName.textContent = product.querySelector("h3").textContent;
      modalCategory.textContent = "Category: " + product.querySelector(".category").textContent;
      modalDescription.textContent = product.querySelector(".description").textContent;
      modalPrice.textContent = product.querySelector(".price").textContent;
      modalOrder.href = product.querySelector(".order-btn").href;

      modal.style.display = "flex";
    });
  });

  // ❌ Close modal
  closeBtn.addEventListener("click", () => (modal.style.display = "none"));
  window.addEventListener("click", e => {
    if (e.target === modal) modal.style.display = "none";
  });
});