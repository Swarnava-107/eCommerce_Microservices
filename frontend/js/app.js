
/* =========================================
   1. PRODUCT DATA FROM BACKEND
========================================= */

const API_URL = "https://shopease-product-service-dldn.onrender.com/api/products";

let products = [];

// Fetch products from Spring Boot
async function fetchProducts() {
    const productGrid = document.getElementById("productGrid");

    if (!productGrid) return;

    productGrid.innerHTML = `
        <div class="col-12 text-center">
            <p>Loading products...</p>
        </div>
    `;

    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Failed to fetch products");
        }

        const data = await response.json();

        // Convert backend DTO fields into frontend fields
        products = data.map(product => ({
            id: product.id,
            name: product.productName || "Unnamed Product",
            category: product.productCategory || "General",
            price: Number(product.productPrice) || 0,
            image: product.productImage || "",
            description: product.productDescription || "",
            stock: product.productStockQuantity ?? 0
        }));

        displayProducts();
        console.log("Products loaded from backend:", products);

    } catch (error) {
        console.error("Product API Error:", error);

        productGrid.innerHTML = `
            <div class="col-12 text-center">
                <h4>Unable to load products</h4>
                <p>Please make sure Product Service is running.</p>
            </div>
        `;
    }
}


/* =========================================
   2. CART STORAGE
========================================= */

let cart = JSON.parse(localStorage.getItem("shoppingCart")) || [];

function saveCart() {
    localStorage.setItem("shoppingCart", JSON.stringify(cart));
    updateCartCount();
}

function updateCartCount() {
    const cartCount = document.getElementById("cartCount");

    if (!cartCount) return;

    const totalItems = cart.reduce(
        (total, item) => total + item.quantity,
        0
    );

    cartCount.textContent = totalItems;
}


/* =========================================
   3. FORMAT PRICE
========================================= */

function formatPrice(amount) {
    return "₹" + Number(amount).toLocaleString("en-IN");
}


/* =========================================
   4. DISPLAY PRODUCTS
========================================= */

function displayProducts(productList = products) {

    const productGrid = document.getElementById("productGrid");

    if (!productGrid) return;

    if (productList.length === 0) {
        productGrid.innerHTML = `
            <div class="col-12">
                <div class="no-products">
                    <i class="bi bi-search fs-1"></i>
                    <h4>No products found</h4>
                    <p>No products are currently available.</p>
                </div>
            </div>
        `;
        return;
    }

    productGrid.innerHTML = productList.map(product => `

        <div class="col-12 col-sm-6 col-lg-3">

            <div class="product-card">

                <div class="product-image">
                    <img
                        src="${product.image || 'https://placehold.co/500x400?text=No+Image'}"
                        alt="${product.name}"
                        loading="lazy"
                    >
                </div>

                <div class="product-info">

                    <small class="text-muted">
                        ${product.category}
                    </small>

                    <h5>${product.name}</h5>

                    <p class="text-muted small">
                        ${product.description}
                    </p>

                    <div class="product-price">
                        ${formatPrice(product.price)}
                    </div>

                    <button
                        class="add-cart-btn"
                        data-product-id="${product.id}"
                        ${product.stock <= 0 ? "disabled" : ""}
                    >
                        <i class="bi bi-cart-plus"></i>
                        ${product.stock <= 0 ? "Out of Stock" : "Add to Cart"}
                    </button>

                </div>

            </div>

        </div>

    `).join("");
}


/* =========================================
   5. ADD PRODUCT TO CART
========================================= */


async function addToCart(productId) {

    const product = products.find(
        item => item.id === productId
    );

    if (!product) return;

    const existingItem = cart.find(
        item => item.id === productId
    );

    if (existingItem && existingItem.quantity >= product.stock) {
        showToast("Maximum available stock reached!");
        return;
    }

    try {

        // First, add the product to the backend cart
        const response = await fetch("https://ecommerce-microservices-t50w.onrender.com/api/cart", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "X-USER-ID": "1"
            },
            body: JSON.stringify({
                productId: productId,
                quantity: 1
            })
        });

        if (!response.ok) {
            throw new Error("Unable to add product to backend cart.");
        }

        // Update frontend cart only after backend success
        if (existingItem) {
            existingItem.quantity++;
        } else {
            cart.push({
                id: product.id,
                name: product.name,
                price: product.price,
                image: product.image,
                quantity: 1
            });
        }

        saveCart();

        showToast(product.name + " added to cart!");

    } catch (error) {

        console.error("Add to Cart Error:", error);
        showToast(error.message);

    }
}


/* =========================================
   6. TOAST NOTIFICATION
========================================= */

function showToast(message) {

    let toast = document.getElementById("cartToast");

    if (!toast) {
        toast = document.createElement("div");
        toast.id = "cartToast";
        toast.className = "cart-toast";
        document.body.appendChild(toast);
    }

    toast.innerHTML = `
        <i class="bi bi-check-circle-fill"></i>
        <span>${message}</span>
    `;

    toast.classList.add("show");

    clearTimeout(window.toastTimer);

    window.toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}


/* =========================================
   7. PRODUCT SEARCH
========================================= */

function setupProductSearch() {

    const searchInput = document.getElementById("productSearch");
    const suggestionsBox = document.getElementById("searchSuggestions");
    const clearButton = document.getElementById("clearSearch");

    if (!searchInput || !suggestionsBox || !clearButton) return;

    searchInput.addEventListener("input", function() {

        const searchText = searchInput.value.trim().toLowerCase();

        clearButton.style.display = searchText ? "block" : "none";

        if (!searchText) {
            displayProducts();
            suggestionsBox.classList.remove("show");
            return;
        }

        const matchingProducts = products.filter(product => {

            return product.name.toLowerCase().includes(searchText) ||
                product.category.toLowerCase().includes(searchText);

        });

        displayProducts(matchingProducts);

        if (matchingProducts.length === 0) {

            suggestionsBox.innerHTML = `
                <div class="search-empty">
                    No matching products found.
                </div>
            `;

            suggestionsBox.classList.add("show");
            return;
        }

        const suggestions = matchingProducts.slice(0, 6);

        suggestionsBox.innerHTML = suggestions.map(product => `

            <button
                type="button"
                class="search-suggestion-item"
                data-suggestion-id="${product.id}"
            >
                <i class="bi bi-search"></i>
                <span>${product.name}</span>
            </button>

        `).join("");

        suggestionsBox.classList.add("show");

    });


    // Click a suggestion
    suggestionsBox.addEventListener("click", function(event) {

        const suggestion = event.target.closest("[data-suggestion-id]");

        if (!suggestion) return;

        const productId = Number(suggestion.dataset.suggestionId);

        const selectedProduct = products.find(
            product => product.id === productId
        );

        if (!selectedProduct) return;

        searchInput.value = selectedProduct.name;

        clearButton.style.display = "block";

        displayProducts([selectedProduct]);

        suggestionsBox.classList.remove("show");

    });


    // Clear search
    clearButton.addEventListener("click", function() {

        searchInput.value = "";

        clearButton.style.display = "none";

        suggestionsBox.classList.remove("show");

        displayProducts();

        searchInput.focus();

    });


    // Close suggestions when clicking outside
    document.addEventListener("click", function(event) {

        if (!event.target.closest(".product-search-wrapper")) {
            suggestionsBox.classList.remove("show");
        }

    });

}


/* =========================================
   8. ADD TO CART BUTTON EVENTS
========================================= */

document.addEventListener("click", function(event) {

    const button = event.target.closest(".add-cart-btn");

    if (!button) return;

    const productId = Number(button.dataset.productId);

    addToCart(productId);

});


/* =========================================
   9. INITIALIZE HOMEPAGE
========================================= */

document.addEventListener("DOMContentLoaded", function() {

    updateCartCount();

    setupProductSearch();

    fetchProducts();

    console.log("ShopEase frontend initialized successfully!");

});
