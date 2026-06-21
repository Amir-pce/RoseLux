const products = [
  {
    id: 1,
    name: "پیراهن کلاسیک",
    category: "men",
    price: 2450000,
    img: "../image/cat-2.jpg",
  },
  {
    id: 2,
    name: "ست نوزاد",
    category: "baby",
    price: 1250000,
    img: "assets/product2.jpg",
  },
  {
    id: 3,
    name: "مانتو شیک",
    category: "women",
    price: 1850000,
    img: "assets/product3.jpg",
  },
  {
    id: 4,
    name: "پیراهن مردانه",
    category: "men",
    price: 2750000,
    img: "assets/product4.jpg",
  },
  // بیشتر محصولات اضافه کن
];

let currentPage = 1;
const productsPerPage = 6;

function displayProducts(page = 1) {
  const grid = document.getElementById("collection-grid");
  grid.innerHTML = "";
  const start = (page - 1) * productsPerPage;
  const end = start + productsPerPage;
  const pageProducts = filteredProducts().slice(start, end);

  pageProducts.forEach((p) => {
    const card = document.createElement("div");
    card.className = "product-card";
    card.innerHTML = `
      <div class="product-img">
        <img src="${p.img}" alt="${p.name}">
      </div>
      <h3 class="product-name">${p.name}</h3>
      <p class="product-price">${p.price.toLocaleString()} تومان</p>
      <button class="btn-buy">خرید</button>
    `;
    grid.appendChild(card);
  });

  setupPagination();
}

function filteredProducts() {
  const cat = document.getElementById("filter-category").value;
  const price = document.getElementById("filter-price").value;

  return products.filter((p) => {
    let ok = true;
    if (cat !== "all") ok = ok && p.category === cat;
    if (price === "low") ok = ok && p.price < 1000000;
    if (price === "medium") ok = ok && p.price >= 1000000 && p.price <= 3000000;
    if (price === "high") ok = ok && p.price > 3000000;
    return ok;
  });
}

function setupPagination() {
  const pagDiv = document.getElementById("pagination");
  pagDiv.innerHTML = "";
  const totalPages = Math.ceil(filteredProducts().length / productsPerPage);
  for (let i = 1; i <= totalPages; i++) {
    const btn = document.createElement("button");
    btn.textContent = i;
    btn.className = i === currentPage ? "active" : "";
    btn.addEventListener("click", () => {
      currentPage = i;
      displayProducts(currentPage);
    });
    pagDiv.appendChild(btn);
  }
}

// Filter event
document
  .getElementById("filter-category")
  .addEventListener("change", () => displayProducts());
document
  .getElementById("filter-price")
  .addEventListener("change", () => displayProducts());

// Init
displayProducts();
const toggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".lux-nav");

toggle.addEventListener("click", () => {
  nav.classList.toggle("show");
});

document
  .querySelectorAll(".has-dropdown > a, .has-mega > a")
  .forEach((link) => {
    link.addEventListener("click", (e) => {
      if (window.innerWidth <= 992) {
        e.preventDefault();
        link.parentElement.classList.toggle("active");
      }
    });
  });
/* Dark / Light */
const toggleSwitch = document.querySelector(".theme-toggle");
toggleSwitch.onclick = () => {
  document.body.classList.toggle("light");
  toggleSwitche.textContent = document.body.classList.contains("light") ? "☀️" : "🌙";
};

/* Real-time Search (نمایشی) */
document.getElementById("navSearch").addEventListener("input", (e) => {
  console.log("Search:", e.target.value);
});
