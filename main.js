document.addEventListener("DOMContentLoaded", () => {
  // =========================================================================
  // STATE & STORAGE
  // =========================================================================

  // Attempt to load products from Local Storage
  let products = JSON.parse(localStorage.getItem("products")) || [
    // Default data if local storage is empty
    {
      id: 1,
      name: "Wireless Mouse",
      category: "Electronics",
      price: 540,
      quantity: 150,
      imageUrl: "",
      description: "Ergonomic wireless mouse.",
    },
    {
      id: 2,
      name: "Mechanical Keyboard",
      category: "Electronics",
      price: 649,
      quantity: 75,
      imageUrl: "",
      description: "Keyboard with cherry MX switches.",
    },
    {
      id: 3,
      name: "Cotton T-Shirt",
      category: "Apparel",
      price: 329,
      quantity: 200,
      imageUrl: "",
      description: "100% cotton t-shirt.",
    },
    {
      id: 4,
      name: "Leather Wallet",
      category: "Accessories",
      price: 449,
      quantity: 0,
      imageUrl: "",
      description: "Genuine leather wallet.",
    },
    {
      id: 5,
      name: "Bluetooth Headphones",
      category: "Electronics",
      price: 799,
      quantity: 50,
      imageUrl: "",
      description: "Noise-cancelling headphones.",
    },
  ];

  let currentEditId = null; // To track which product is being edited
  let productChart = null; // To hold the Chart.js instance
  let currentSort = { key: "name", asc: true }; // For table sorting

  // =========================================================================
  // SELECTORS
  // =========================================================================

  // Auth
  const loginPage = document.getElementById("login-page");
  const dashboardPage = document.getElementById("dashboard-page");
  const loginForm = document.getElementById("login-form");
  const loginError = document.getElementById("login-error");
  const logoutBtn = document.getElementById("logout-btn");

  // Layout
  const sidebar = document.getElementById("sidebar");
  const menuBtn = document.getElementById("menu-btn");
  const closeSidebarBtn = document.getElementById("close-sidebar-btn");
  const userGreeting = document.getElementById("user-greeting");
  const realTimeClock = document.getElementById("real-time-clock");

  // Navigation
  const navLinks = document.querySelectorAll(".nav-link");
  const pages = document.querySelectorAll(".page");

  // Home Page (Summary Cards)
  const summaryTotalProducts = document.getElementById(
    "summary-total-products"
  );
  const summaryTotalValue = document.getElementById("summary-total-value");
  const summaryOutOfStock = document.getElementById("summary-out-of-stock");
  const summaryCategories = document.getElementById("summary-categories");

  // Product List Page
  const productTableBody = document.getElementById("product-table-body");
  const searchBar = document.getElementById("search-bar");
  const filterCategory = document.getElementById("filter-category");
  const productTableHeader = document.querySelector("#product-table thead");

  // Product Form Page
  const productForm = document.getElementById("product-form");
  const formTitle = document.getElementById("form-title");
  const saveProductBtn = document.getElementById("save-product-btn");
  const cancelEditBtn = document.getElementById("cancel-edit-btn");
  const productIdInput = document.getElementById("product-id");
  const productNameInput = document.getElementById("product-name");
  const productCategoryInput = document.getElementById("product-category");
  const productPriceInput = document.getElementById("product-price");
  const productQuantityInput = document.getElementById("product-quantity");
  const productImageUrlInput = document.getElementById("product-image-url");
  const productDescriptionInput = document.getElementById(
    "product-description"
  );

  // Analytics Page
  const statsAvgPrice = document.getElementById("stats-avg-price");
  const statsHighestStock = document.getElementById("stats-highest-stock");
  const statsLowestStock = document.getElementById("stats-lowest-stock");
  const chartCanvas = document.getElementById("product-chart").getContext("2d");

  // Advanced Features
  const themeToggleCheckbox = document.getElementById("theme-toggle-checkbox");
  const themeSwitcherIcons = document.querySelectorAll(".theme-switcher span");
  const speechSearchBtn = document.getElementById("speech-search-btn");

  // =========================================================================
  // PART 1: AUTHENTICATION & LAYOUT
  // =========================================================================

  function handleLogin(e) {
    e.preventDefault();
    const username = loginForm.username.value;
    const password = loginForm.password.value;

    if (username === "admin" && password === "admin123") {
      sessionStorage.setItem("loggedIn", "true");
      showDashboard();
    } else {
      loginError.textContent = "Invalid username or password.";
    }
  }

  function handleLogout() {
    sessionStorage.removeItem("loggedIn");
    loginPage.classList.remove("hidden");
    dashboardPage.classList.add("hidden");
    loginForm.reset();
    loginError.textContent = "";
  }

  function checkAuth() {
    if (sessionStorage.getItem("loggedIn") === "true") {
      showDashboard();
    } else {
      loginPage.classList.remove("hidden");
      dashboardPage.classList.add("hidden");
    }
  }

  function showDashboard() {
    loginPage.classList.add("hidden");
    dashboardPage.classList.remove("hidden");
    initDashboard();
  }

  function initDashboard() {
    updateClock();
    setInterval(updateClock, 1000);
    updateGreeting();
    renderAll(); // Initial render of all dynamic content
    loadTheme(); // Load saved theme
  }

  function updateClock() {
    const now = new Date();
    realTimeClock.textContent = now.toLocaleTimeString();
  }

  function updateGreeting() {
    const hour = new Date().getHours();
    let greeting = "Good Morning";
    if (hour >= 12) greeting = "Good Afternoon";
    if (hour >= 18) greeting = "Good Evening";
    userGreeting.textContent = `${greeting}, Admin`;
  }

  // SPA Navigation
  function navigate(e) {
    e.preventDefault();
    const targetPage = e.currentTarget.dataset.page;

    // Update active link
    navLinks.forEach((link) => link.classList.remove("active"));
    e.currentTarget.classList.add("active");

    // Show target page
    pages.forEach((page) => {
      if (page.id === `page-${targetPage}`) {
        page.classList.remove("hidden");
        page.classList.add("active");
      } else {
        page.classList.add("hidden");
        page.classList.remove("active");
      }
    });

    // Specific actions on page navigation
    if (targetPage === "add-product" && !currentEditId) {
      resetProductForm();
    }
    if (targetPage === "analytics") {
      renderAnalytics();
    }

    // Close sidebar on mobile after navigation
    if (window.innerWidth <= 992) {
      sidebar.classList.remove("open");
    }
  }

  // Responsive Sidebar Toggle
  menuBtn.addEventListener("click", () => sidebar.classList.add("open"));
  closeSidebarBtn.addEventListener("click", () =>
    sidebar.classList.remove("open")
  );

  // =========================================================================
  // PART 2: PRODUCT MANAGEMENT (CRUD)
  // =========================================================================

  function saveProducts() {
    localStorage.setItem("products", JSON.stringify(products));
  }

  function renderAll() {
    // This function updates all dynamic parts of the UI
    const filtered = getFilteredProducts();
    renderProductTable(filtered);
    renderSummaryCards();
    populateCategoryFilter();
    // Analytics are rendered only when on that page (see navigate())
  }

  function handleProductSubmit(e) {
    e.preventDefault();

    // Basic Validation
    if (
      !productNameInput.value ||
      !productCategoryInput.value ||
      !productPriceInput.value ||
      !productQuantityInput.value
    ) {
      alert("Please fill in all required fields.");
      return;
    }

    const productData = {
      id: currentEditId ? parseInt(currentEditId) : Date.now(),
      name: productNameInput.value,
      category: productCategoryInput.value,
      price: parseFloat(productPriceInput.value),
      quantity: parseInt(productQuantityInput.value),
      imageUrl: productImageUrlInput.value,
      description: productDescriptionInput.value,
    };

    if (currentEditId) {
      // Update existing product
      const index = products.findIndex((p) => p.id === productData.id);
      products[index] = productData;
    } else {
      // Add new product
      products.push(productData);
    }

    saveProducts();
    resetProductForm();
    renderAll();

    // Navigate back to products list
    document.querySelector('.nav-link[data-page="products"]').click();
  }

  function resetProductForm() {
    productForm.reset();
    currentEditId = null;
    productIdInput.value = "";
    formTitle.textContent = "Add New Product";
    saveProductBtn.textContent = "Save Product";
    cancelEditBtn.style.display = "none";
  }

  function handleTableClick(e) {
    const target = e.target;
    const editBtn = target.closest(".edit-btn");
    const deleteBtn = target.closest(".delete-btn");

    if (editBtn) {
      const id = parseInt(editBtn.dataset.id);
      loadProductIntoForm(id);
    }

    if (deleteBtn) {
      const id = parseInt(deleteBtn.dataset.id);
      if (confirm("Are you sure you want to delete this product?")) {
        deleteProduct(id);
      }
    }
  }

  function loadProductIntoForm(id) {
    const product = products.find((p) => p.id === id);
    if (!product) return;

    currentEditId = id;
    productIdInput.value = product.id;
    productNameInput.value = product.name;
    productCategoryInput.value = product.category;
    productPriceInput.value = product.price;
    productQuantityInput.value = product.quantity;
    productImageUrlInput.value = product.imageUrl;
    productDescriptionInput.value = product.description;

    formTitle.textContent = "Edit Product";
    saveProductBtn.textContent = "Update Product";
    cancelEditBtn.style.display = "inline-block";

    // Navigate to the form page
    document.querySelector('.nav-link[data-page="add-product"]').click();
  }

  function deleteProduct(id) {
    products = products.filter((p) => p.id !== id);
    saveProducts();
    renderAll();
    // If on analytics page, re-render
    if (
      document.getElementById("page-analytics").classList.contains("active")
    ) {
      renderAnalytics();
    }
  }

  // HELPER: Generate Product Placeholder
  function getProductPlaceholder(productName) {
    if (!productName) return { letter: "?", color: "#cccccc" };

    const letter = productName[0].toUpperCase();
    const colors = [
      "#e57373",
      "#f06292",
      "#ba68c8",
      "#9575cd",
      "#7986cb",
      "#64b5f6",
      "#4fc3f7",
      "#4dd0e1",
      "#4db6ac",
      "#81c784",
      "#aed581",
      "#ff8a65",
      "#d4e157",
      "#ffd54f",
      "#ffb74d",
    ];

    let hash = 0;
    for (let i = 0; i < productName.length; i++) {
      hash = productName.charCodeAt(i) + ((hash << 5) - hash);
    }

    const index = Math.abs(hash) % colors.length;

    return { letter, color: colors[index] };
  }

  // Render Product Table
  function renderProductTable(productsToRender) {
    productTableBody.innerHTML = "";

    if (productsToRender.length === 0) {
      // Update colspan to 6
      productTableBody.innerHTML =
        '<tr><td colspan="6">No products found.</td></tr>';
      return;
    }

    productsToRender.forEach((product) => {
      let imageCellHtml = "";

      if (product.imageUrl) {
        // If an image URL exists, use the <img> tag
        imageCellHtml = `<img src="${product.imageUrl}" alt="${product.name}" class="product-image">`;
      } else {
        // If no image URL, generate the placeholder
        const { letter, color } = getProductPlaceholder(product.name);
        imageCellHtml = `<div class="product-placeholder" style="background-color: ${color}">${letter}</div>`;
      }

      const tr = document.createElement("tr");
      tr.innerHTML = `
                <td>
                    ${imageCellHtml}
                </td>
                
                <td>${product.name}</td>
                <td>${product.category}</td>
                <td>&#8377;${product.price.toFixed(2)}</td>
                <td>${product.quantity} ${
        product.quantity === 0
          ? '<span style="color:var(--color-danger);font-weight:600;">(Out of Stock)</span>'
          : ""
      }</td>
                <td class="action-buttons">
                    <button class="btn btn-outline edit-btn" data-id="${
                      product.id
                    }">Edit</button>
                    <button class="btn btn-danger delete-btn" data-id="${
                      product.id
                    }">Delete</button>
                </td>
            `;
      productTableBody.appendChild(tr);
    });
  }

  // Search and Filter
  function getFilteredProducts() {
    const searchTerm = searchBar.value.toLowerCase();
    const category = filterCategory.value;

    return products.filter((product) => {
      const nameMatch = product.name.toLowerCase().includes(searchTerm);
      const categoryMatch =
        category === "all" ||
        product.category.toLowerCase() === category.toLowerCase();
      return nameMatch && categoryMatch;
    });
  }

  function handleSearchAndFilter() {
    const filtered = getFilteredProducts();
    // Re-sort the filtered list based on current sort state
    const sorted = sortProducts(filtered, currentSort.key, currentSort.asc);
    renderProductTable(sorted);
  }

  function populateCategoryFilter() {
    const categories = [...new Set(products.map((p) => p.category))];
    filterCategory.innerHTML = '<option value="all">All Categories</option>'; // Reset
    categories.sort().forEach((category) => {
      const option = document.createElement("option");
      option.value = category;
      option.textContent = category;
      filterCategory.appendChild(option);
    });
  }

  // =========================================================================
  // PART 3: ANALYTICS & VISUALIZATION
  // =========================================================================

  function renderSummaryCards() {
    const totalProducts = products.length;
    const totalValue = products.reduce(
      (sum, p) => sum + p.price * p.quantity,
      0
    );
    const outOfStock = products.filter((p) => p.quantity === 0).length;
    const categoryCount = [...new Set(products.map((p) => p.category))].length;

    summaryTotalProducts.textContent = totalProducts;
    summaryTotalValue.textContent = `₹${totalValue.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
    summaryOutOfStock.textContent = outOfStock;
    summaryCategories.textContent = categoryCount;
  }

  function renderAnalytics() {
    // Stats
    const avgPrice = products.length
      ? products.reduce((sum, p) => sum + p.price, 0) / products.length
      : 0;
    statsAvgPrice.textContent = `₹${avgPrice.toFixed(2)}`;

    const sortedByStock = [...products].sort((a, b) => b.quantity - a.quantity);
    const highestStock = sortedByStock[0];
    const lowestStock = sortedByStock[sortedByStock.length - 1];

    statsHighestStock.textContent = highestStock
      ? `${highestStock.name} (${highestStock.quantity})`
      : "N/A";
    statsLowestStock.textContent = lowestStock
      ? `${lowestStock.name} (${lowestStock.quantity})`
      : "N/A";

    // Chart
    renderCategoryChart();
  }

  function renderCategoryChart() {
    const categoryStock = products.reduce((acc, product) => {
      acc[product.category] = (acc[product.category] || 0) + product.quantity;
      return acc;
    }, {});

    const labels = Object.keys(categoryStock);
    const data = Object.values(categoryStock);

    const chartColors = [
      "#7380ec",
      "#ff7782",
      "#4ade80",
      "#facc15",
      "#111e88",
      "#363949",
    ];

    if (productChart) {
      productChart.destroy(); 
    }

    productChart = new Chart(chartCanvas, {
      type: "pie",
      data: {
        labels: labels,
        datasets: [
          {
            label: "Stock Quantity",
            data: data,
            backgroundColor: chartColors.slice(0, labels.length),
            borderColor: document.body.classList.contains("dark-mode")
              ? "#181a1e"
              : "#f6f6f9",
            borderWidth: 2,
          },
        ],
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            position: "top",
            labels: {
              color: document.body.classList.contains("dark-mode")
                ? "#edeffd"
                : "#363949",
            },
          },
          title: {
            display: false,
            text: "Stock by Category",
          },
        },
      },
    });
  }

  // =========================================================================
  // PART 4: ADVANCED INTERACTIVITY (THEME & SORT)
  // =========================================================================

  // Theme Switcher
  function toggleTheme() {
    document.body.classList.toggle("dark-mode");
    const isDarkMode = document.body.classList.contains("dark-mode");
    localStorage.setItem("theme", isDarkMode ? "dark" : "light");

    // Update checkbox and icon state
    themeToggleCheckbox.checked = isDarkMode;
    updateThemeIcons(isDarkMode);

    // Re-render chart for new theme colors
    if (
      document.getElementById("page-analytics").classList.contains("active")
    ) {
      renderCategoryChart();
    }
  }

  function loadTheme() {
    const savedTheme = localStorage.getItem("theme") || "light";
    const isDarkMode = savedTheme === "dark";

    if (isDarkMode) {
      document.body.classList.add("dark-mode");
    } else {
      document.body.classList.remove("dark-mode");
    }
    themeToggleCheckbox.checked = isDarkMode;
    updateThemeIcons(isDarkMode);
  }

  function updateThemeIcons(isDarkMode) {
    themeSwitcherIcons[0].classList.toggle("active", !isDarkMode); // light_mode
    themeSwitcherIcons[1].classList.toggle("active", isDarkMode); // dark_mode
  }

  themeToggleCheckbox.addEventListener("change", toggleTheme);

  // Sortable Columns
  function handleSort(e) {
    const th = e.target.closest("th.sortable");
    if (!th) return;

    const key = th.dataset.sortKey;
    let asc = true;

    // If clicking the same key, reverse direction
    if (key === currentSort.key) {
      asc = !currentSort.asc;
    }

    currentSort = { key, asc };

    // Update header UI
    productTableHeader.querySelectorAll("th.sortable").forEach((h) => {
      h.classList.remove("sort-asc", "sort-desc");
    });
    th.classList.add(asc ? "sort-asc" : "sort-desc");

    // Re-render table with sorted data
    const filtered = getFilteredProducts();
    const sorted = sortProducts(filtered, key, asc);
    renderProductTable(sorted);
  }

  function sortProducts(productsList, key, asc = true) {
    return productsList.sort((a, b) => {
      let valA = a[key];
      let valB = b[key];

      if (typeof valA === "string") {
        valA = valA.toLowerCase();
        valB = valB.toLowerCase();
      }

      if (valA < valB) return asc ? -1 : 1;
      if (valA > valB) return asc ? 1 : -1;
      return 0;
    });
  }

  // =========================================================================
  // BONUS: SPEECH RECOGNITION SEARCH
  // =========================================================================

  function startSpeechRecognition() {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Sorry, your browser doesn't support Speech Recognition.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.start();

    speechSearchBtn.classList.add("active"); // e.g., make it pulse
    speechSearchBtn.querySelector("span").textContent = "hearing";

    recognition.onresult = (event) => {
      const speechResult = event.results[0][0].transcript;
      searchBar.value = speechResult;
      handleSearchAndFilter(); // Trigger search
    };

    recognition.onspeechend = () => {
      recognition.stop();
    };

    recognition.onend = () => {
      speechSearchBtn.classList.remove("active");
      speechSearchBtn.querySelector("span").textContent = "mic";
    };

    recognition.onerror = (event) => {
      alert(`Error occurred in recognition: ${event.error}`);
    };
  }

  // =========================================================================
  // INITIALIZATION & EVENT LISTENERS
  // =========================================================================

  loginForm.addEventListener("submit", handleLogin);
  logoutBtn.addEventListener("click", handleLogout);

  navLinks.forEach((link) => link.addEventListener("click", navigate));

  productForm.addEventListener("submit", handleProductSubmit);
  cancelEditBtn.addEventListener("click", resetProductForm);

  productTableBody.addEventListener("click", handleTableClick);
  productTableHeader.addEventListener("click", handleSort);

  searchBar.addEventListener("input", handleSearchAndFilter);
  filterCategory.addEventListener("change", handleSearchAndFilter);

  speechSearchBtn.addEventListener("click", startSpeechRecognition);

  // Initial check
  checkAuth();
});
