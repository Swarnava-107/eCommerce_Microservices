
/* =========================================
   1. LOAD CART DATA
========================================= */

let cart = JSON.parse(localStorage.getItem("shoppingCart")) || [];


/* =========================================
   2. SAVE CART DATA
========================================= */

function saveCart() {

    localStorage.setItem("shoppingCart", JSON.stringify(cart));

}


/* =========================================
   3. FORMAT PRICE
========================================= */

function formatPrice(amount) {

    return "₹" + amount.toLocaleString("en-IN");

}


/* =========================================
   4. UPDATE NAVBAR CART COUNT
========================================= */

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
   5. DISPLAY CART ITEMS
========================================= */

function displayCart() {

    const cartContainer = document.getElementById("cartItemsContainer");

    if (!cartContainer) return;


    // Check if cart is empty
    if (cart.length === 0) {

        cartContainer.innerHTML = `

            <div class="empty-cart">

                <i class="bi bi-cart-x"></i>

                <h3>Your cart is empty!</h3>

                <p>You haven't added any products to your cart yet.</p>

                <a href="index.html#products" class="btn btn-primary mt-3">
                    Start Shopping
                </a>

            </div>

        `;

        updateOrderSummary();

        updateCartCount();

        return;

    }


    // Generate cart item cards
    cartContainer.innerHTML = cart.map(item => `

        <div class="cart-item">

            <img
                src="${item.image}"
                alt="${item.name}"
            >


            <div class="cart-item-details">

                <h5>${item.name}</h5>

                <p class="cart-item-price">
                    ${formatPrice(item.price)}
                </p>


                <div class="quantity-control">

                    <button
                        type="button"
                        class="quantity-btn decrease-btn"
                        data-id="${item.id}"
                        aria-label="Decrease quantity"
                    >
                        <i class="bi bi-dash"></i>
                    </button>


                    <span class="quantity-value">
                        ${item.quantity}
                    </span>


                    <button
                        type="button"
                        class="quantity-btn increase-btn"
                        data-id="${item.id}"
                        aria-label="Increase quantity"
                    >
                        <i class="bi bi-plus"></i>
                    </button>

                </div>

            </div>


            <div class="cart-item-actions">

                <strong class="item-total">
                    ${formatPrice(item.price * item.quantity)}
                </strong>


                <button
                    type="button"
                    class="remove-btn"
                    data-id="${item.id}"
                    aria-label="Remove product"
                >

                    <i class="bi bi-trash"></i>

                    Remove

                </button>

            </div>

        </div>

    `).join("");


    updateOrderSummary();

    updateCartCount();

}


/* =========================================
   6. INCREASE QUANTITY
========================================= */


async function increaseQuantity(productId) {

    const item = cart.find(
        product => product.id === productId
    );

    if (!item) return;

    try {

        const newQuantity = item.quantity + 1;

        const response = await fetch(
            `https://ecommerce-microservices-t50w.onrender.com/api/cart/items/${productId}?quantity=${newQuantity}`,
            {
                method: "PUT",
                headers: {
                    "X-USER-ID": "1"
                }
            }
        );

        if (!response.ok) {
            throw new Error("Unable to increase quantity. Check available stock.");
        }

        item.quantity = newQuantity;

        saveCart();
        displayCart();

    } catch (error) {
        console.error("Quantity Update Error:", error);
        alert(error.message);
    }
}




/* =========================================
   7. DECREASE QUANTITY
========================================= */

async function decreaseQuantity(productId) {

    const item = cart.find(
        product => product.id === productId
    );

    if (!item) return;

    // If quantity is 1, remove the product
    if (item.quantity <= 1) {
        await removeItem(productId);
        return;
    }

    try {

        const newQuantity = item.quantity - 1;

        const response = await fetch(
            `https://ecommerce-microservices-t50w.onrender.com/api/cart/items/${productId}?quantity=${newQuantity}`,
            {
                method: "PUT",
                headers: {
                    "X-USER-ID": "1"
                }
            }
        );

        if (!response.ok) {
            throw new Error("Unable to decrease quantity.");
        }

        item.quantity = newQuantity;

        saveCart();
        displayCart();

    } catch (error) {
        console.error("Quantity Update Error:", error);
        alert(error.message);
    }
}




/* =========================================
   8. REMOVE PRODUCT
========================================= */


async function removeItem(productId) {

    try {

        const response = await fetch(
            `https://ecommerce-microservices-t50w.onrender.com/api/cart/items/${productId}`,
            {
                method: "DELETE",
                headers: {
                    "X-USER-ID": "1"
                }
            }
        );

        if (!response.ok) {
            throw new Error("Unable to remove product from cart.");
        }

        cart = cart.filter(
            item => item.id !== productId
        );

        saveCart();
        displayCart();

    } catch (error) {
        console.error("Remove Cart Error:", error);
        alert(error.message);
    }
}



/* =========================================
   9. UPDATE ORDER SUMMARY
========================================= */

function updateOrderSummary() {

    const subtotalElement = document.getElementById("cartSubtotal");

    const shippingElement = document.getElementById("shippingCharge");

    const totalElement = document.getElementById("cartTotal");


    const subtotal = cart.reduce(
        (total, item) => total + (item.price * item.quantity),
        0
    );


    // Free shipping for this demo project
    const shipping = 0;

    const total = subtotal + shipping;


    if (subtotalElement) {

        subtotalElement.textContent = formatPrice(subtotal);

    }


    if (shippingElement) {

        shippingElement.textContent = shipping === 0
            ? "FREE"
            : formatPrice(shipping);

    }


    if (totalElement) {

        totalElement.textContent = formatPrice(total);

    }

}


/* =========================================
   10. HANDLE CART BUTTON CLICKS
========================================= */

document.addEventListener("click", function(event) {


    // Increase quantity
    const increaseButton = event.target.closest(".increase-btn");

    if (increaseButton) {

        const productId = Number(increaseButton.dataset.id);

        increaseQuantity(productId);

        return;

    }


    // Decrease quantity
    const decreaseButton = event.target.closest(".decrease-btn");

    if (decreaseButton) {

        const productId = Number(decreaseButton.dataset.id);

        decreaseQuantity(productId);

        return;

    }


    // Remove product
    const removeButton = event.target.closest(".remove-btn");

    if (removeButton) {

        const productId = Number(removeButton.dataset.id);

        removeItem(productId);

    }

});


/* =========================================
   11. CHECKOUT BUTTON
========================================= */

document.addEventListener("DOMContentLoaded", function() {

    const checkoutButton = document.getElementById("checkoutBtn");

    if (checkoutButton) {

        checkoutButton.addEventListener("click", async function() {

            if (cart.length === 0) {
                alert("Your cart is empty. Please add products first.");
                return;
            }

            try {

                checkoutButton.disabled = true;
                checkoutButton.textContent = "Processing...";

                const response = await fetch(
                    "https://ecommerce-microservices-t50w.onrender.com/api/orders",
                    {
                        method: "POST",
                        headers: {
                            "X-USER-ID": "1"
                        }
                    }
                );

                if (!response.ok) {
                    throw new Error("Order placement failed. Please check your backend cart.");
                }

                const order = await response.json();

                // Clear frontend cart after successful order
                cart = [];
                saveCart();
                displayCart();
                updateCartCount();

                alert(
                    `Order placed successfully!\nOrder ID: ${order.id}\nTotal: ₹${order.totalAmount}`
                );

                console.log("Order placed:", order);

            } catch (error) {

                console.error("Checkout Error:", error);
                alert(error.message);

            } finally {

                checkoutButton.disabled = false;
                checkoutButton.textContent = "Proceed to Checkout";

            }

        });

    }

});


async function loadCartFromBackend() {

    try {

        // Fetch the backend cart
        const cartResponse = await fetch(
            "https://ecommerce-microservices-t50w.onrender.com/api/cart",
            {
                headers: {
                    "X-USER-ID": "1"
                }
            }
        );

        if (!cartResponse.ok) {
            throw new Error("Unable to load backend cart.");
        }

        const backendCart = await cartResponse.json();

        // Fetch product details
        const productResponse = await fetch(
            "https://shopease-product-service-dldn.onrender.com/api/products"
        );

        if (!productResponse.ok) {
            throw new Error("Unable to load product details.");
        }

        const products = await productResponse.json();

        // Combine cart quantities with product details
        cart = backendCart.map(item => {

            const product = products.find(
                p => Number(p.id) === Number(item.productId)
            );

            return {
                id: item.productId,
                name: product?.productName || "Product",
                price: Number(item.price),
                image: product?.productImage || "",
                quantity: item.quantity
            };

        });

        saveCart();
        displayCart();

        console.log("Cart loaded from backend:", cart);

    } catch (error) {

        console.error("Backend Cart Error:", error);
        alert(error.message);

    }
}


/* =========================================
   12. INITIALIZE CART PAGE
========================================= */


document.addEventListener("DOMContentLoaded", async function() {

    await loadCartFromBackend();

    updateCartCount();

    console.log("ShopEase cart initialized successfully!");

});

