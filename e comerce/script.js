
const defaultProducts = [
    {
        id: "p1",
        name: "Premium Headphones",
        price: 999,
        category: "Electronics",
        description: "Enjoy clear sound and comfortable listening.",
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600"
    },
    {
        id: "p2",
        name: "Smart Watch",
        price: 1499,
        category: "Electronics",
        description: "A stylish smartwatch for your everyday activities.",
        image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600"
    },
    {
        id: "p3",
        name: "Travel Backpack",
        price: 799,
        category: "Fashion",
        description: "A practical backpack for travel and everyday use.",
        image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600"
    }
];

let products = JSON.parse(localStorage.getItem("products")) || defaultProducts;
let cart = JSON.parse(localStorage.getItem("cart")) || [];
let wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];
let orders = JSON.parse(localStorage.getItem("orders")) || [];
let currentUser = localStorage.getItem("currentUser") || "";
let activeCategory = "All";

function saveData() {
    localStorage.setItem("products", JSON.stringify(products));
    localStorage.setItem("cart", JSON.stringify(cart));
    localStorage.setItem("wishlist", JSON.stringify(wishlist));
    localStorage.setItem("orders", JSON.stringify(orders));
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function getProduct(id) {
    return products.find(product => product.id === id);
}

function renderProducts() {
    const list = document.getElementById("product-list");
    const search = document.getElementById("search-input").value.toLowerCase();

    const filtered = products.filter(product => {
        const matchesSearch =
            product.name.toLowerCase().includes(search) ||
            product.description.toLowerCase().includes(search);

        const matchesCategory =
            activeCategory === "All" ||
            product.category === activeCategory;

        return matchesSearch && matchesCategory;
    });

    list.innerHTML = "";

    if (filtered.length === 0) {
        list.innerHTML = "<p>No products found.</p>";
        return;
    }

    filtered.forEach(product => {
        const wished = wishlist.includes(product.id);

        const card = document.createElement("div");
        card.className = "product-card";

        card.innerHTML = `
            <img src="${escapeHTML(product.image)}"
                 alt="${escapeHTML(product.name)}"
                 onerror="this.src='https://placehold.co/500x350?text=Product'">

            <div class="product-info">
                <span class="category">${escapeHTML(product.category)}</span>
                <h3>${escapeHTML(product.name)}</h3>
                <p>${escapeHTML(product.description)}</p>
                <h3 class="price">₹${Number(product.price).toLocaleString("en-IN")}</h3>

                <div class="product-actions">
                    <button class="primary-btn" onclick="addToCart('${product.id}')">
                        Add to Cart
                    </button>
                    <button class="heart-btn" onclick="toggleWishlist('${product.id}')">
                        ${wished ? "❤️" : "🤍"}
                    </button>
                </div>

                <button class="details-btn" onclick="showProductDetails('${product.id}')">
                    View Details
                </button>
            </div>
        `;

        list.appendChild(card);
    });
}

function filterProducts(category) {
    activeCategory = category;
    renderProducts();
}

function updateCartCount() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById("cart-count").textContent = count;
}

function addToCart(id) {
    const product = getProduct(id);
    if (!product) return;

    const existing = cart.find(item => item.id === id);

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: Number(product.price),
            quantity: 1
        });
    }

    saveData();
    updateCartCount();
    alert("Product added to cart!");
}

function showCart() {
    let total = 0;

    let html = `<h2>🛒 Your Shopping Cart</h2>`;

    if (cart.length === 0) {
        html += "<p>Your cart is empty.</p>";
    }

    cart.forEach(item => {
        const subtotal = item.price * item.quantity;
        total += subtotal;

        html += `
            <div class="cart-item">
                <div>
                    <b>${escapeHTML(item.name)}</b>
                    <p>₹${item.price} × ${item.quantity}</p>
                </div>
                <button onclick="removeFromCart('${item.id}')">Remove</button>
            </div>
        `;
    });

    html += `<h3>Total: ₹${total.toLocaleString("en-IN")}</h3>`;

    if (cart.length > 0) {
        html += `<button class="primary-btn full-btn" onclick="placeOrder()">Place Order</button>`;
    }

    openModal(html);
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    saveData();
    updateCartCount();
    showCart();
}

function placeOrder() {
    if (!cart.length) return;

    const order = {
        id: "SE" + Date.now(),
        items: cart.map(item => ({ ...item })),
        total: cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
        status: "Order Placed",
        date: new Date().toLocaleString()
    };

    orders.unshift(order);
    cart = [];

    saveData();
    updateCartCount();
    closeModal();
    renderOrders();

    alert("Your order has been placed successfully!");
}

function toggleWishlist(id) {
    if (wishlist.includes(id)) {
        wishlist = wishlist.filter(item => item !== id);
    } else {
        wishlist.push(id);
    }

    saveData();
    renderProducts();
}

function showWishlist() {
    let html = "<h2>❤️ My Wishlist</h2>";

    const items = wishlist.map(id => getProduct(id)).filter(Boolean);

    if (!items.length) {
        html += "<p>Your wishlist is empty.</p>";
    }

    items.forEach(product => {
        html += `
            <div class="cart-item">
                <span>${escapeHTML(product.name)} - ₹${product.price}</span>
                <button onclick="addToCart('${product.id}')">Add to Cart</button>
            </div>
        `;
    });

    openModal(html);
}

function showProductDetails(id) {
    const product = getProduct(id);
    if (!product) return;

    openModal(`
        <h2>${escapeHTML(product.name)}</h2>
        <img class="detail-image" src="${escapeHTML(product.image)}" alt="${escapeHTML(product.name)}">
        <p>${escapeHTML(product.description)}</p>
        <h3>Price: ₹${product.price}</h3>
        <p>Category: ${escapeHTML(product.category)}</p>
        <button class="primary-btn full-btn" onclick="addToCart('${product.id}')">
            Add to Cart
        </button>
    `);
}

function renderOrders() {
    const container = document.getElementById("orders-list");
    container.innerHTML = "";

    if (!orders.length) {
        container.innerHTML = "<p>No orders placed yet.</p>";
        return;
    }

    orders.forEach(order => {
        const itemNames = order.items
            .map(item => `${escapeHTML(item.name)} × ${item.quantity}`)
            .join(", ");

        const card = document.createElement("div");
        card.className = "order-card";

        card.innerHTML = `
            <h3>Order #${escapeHTML(order.id)}</h3>
            <p>${escapeHTML(order.date)}</p>
            <p>${itemNames}</p>
            <h3>Total: ₹${order.total}</h3>
            <p>Status: <b>${escapeHTML(order.status)}</b></p>

            <div class="order-actions">
                <button class="track-btn" onclick="trackOrder('${order.id}')">
                    🚚 Track Order
                </button>
                ${
                    order.status === "Order Placed"
                    ? `<button class="cancel-btn" onclick="cancelOrder('${order.id}')">Cancel Order</button>`
                    : ""
                }
            </div>
        `;

        container.appendChild(card);
    });
}

function cancelOrder(id) {
    const order = orders.find(item => item.id === id);
    if (!order || order.status !== "Order Placed") return;

    if (confirm("Are you sure you want to cancel this order?")) {
        order.status = "Cancelled";
        saveData();
        renderOrders();
        alert("Order cancelled.");
    }
}

function trackOrder(id) {
    const order = orders.find(item => item.id === id);
    if (!order) return;

    if (order.status === "Cancelled") {
        openModal(`<h2>Order Cancelled</h2><p>This order has been cancelled.</p>`);
        return;
    }

    openModal(`
        <h2>🚚 Track Your Order</h2>
        <div class="tracking-vehicle">🚚</div>
        <h3>Order #${escapeHTML(order.id)}</h3>
        <p><b>Demo delivery status:</b> ${escapeHTML(order.status)}</p>

        <div class="tracking-map">
            <div class="map-pin">📍</div>
            <h3>Delivery Route</h3>
            <p>Warehouse → Delivery Centre → Your Location</p>
            <p>📍 Destination: Your delivery address</p>
        </div>

        <div class="timeline">
            <p>🟢 Order placed</p>
            <p>🟡 Preparing for dispatch</p>
            <p>⚪ Out for delivery</p>
            <p>⚪ Delivered</p>
        </div>

        <p class="note">This is a sample tracking display. Live GPS tracking is not connected.</p>
    `);
}

function showLogin() {
    if (currentUser) {
        openModal(`
            <h2>Welcome, ${escapeHTML(currentUser)}!</h2>
            <p>You are logged in.</p>
            <button class="cancel-btn full-btn" onclick="logout()">Logout</button>
        `);
        return;
    }

    openModal(`
        <h2>👋 Login / Register</h2>
        <form id="login-form" class="login-form">
            <input type="text" id="username" placeholder="Username" required>
            <input type="password" id="password" placeholder="Password" required minlength="4">
            <button type="submit" class="primary-btn full-btn">Login / Register</button>
        </form>
        <p class="note">Demo account only. Do not use a real password.</p>
    `);

    document.getElementById("login-form").addEventListener("submit", function(event) {
        event.preventDefault();

        const username = document.getElementById("username").value.trim();
        const password = document.getElementById("password").value;

        if (!username || !password) return;

        let users = JSON.parse(localStorage.getItem("users")) || {};
        users[username] = password;

        localStorage.setItem("users", JSON.stringify(users));
        currentUser = username;
        localStorage.setItem("currentUser", currentUser);

        document.getElementById("account-button").textContent = "My Account";
        closeModal();
        alert("Login successful!");
    });
}

function logout() {
    currentUser = "";
    localStorage.removeItem("currentUser");
    document.getElementById("account-button").textContent = "Login";
    closeModal();
    alert("Logged out.");
}

document.getElementById("product-form").addEventListener("submit", function(event) {
    event.preventDefault();

    if (!currentUser) {
        alert("Please login before posting a product.");
        showLogin();
        return;
    }

    const file = document.getElementById("product-image").files[0];

    if (!file) {
        alert("Please select a product image.");
        return;
    }

    if (!file.type.startsWith("image/")) {
        alert("Please upload an image file.");
        return;
    }

    if (file.size > 1024 * 1024) {
        alert("Please choose an image smaller than 1 MB.");
        return;
    }

    const reader = new FileReader();

    reader.onload = function() {
        const product = {
            id: "custom-" + Date.now(),
            name: document.getElementById("product-name").value.trim(),
            price: Number(document.getElementById("product-price").value),
            category: document.getElementById("product-category").value,
            description: document.getElementById("product-description").value.trim(),
            image: reader.result
        };

        products.push(product);

        try {
            saveData();
        } catch (error) {
            products.pop();
            alert("Storage is full. Try a smaller image.");
            return;
        }

        renderProducts();
        document.getElementById("product-form").reset();
        alert("Your product has been posted!");
    };

    reader.readAsDataURL(file);
});

function openModal(content) {
    document.getElementById("modal-body").innerHTML = content;
    document.getElementById("main-modal").style.display = "flex";
}

function closeModal() {
    document.getElementById("main-modal").style.display = "none";
}

document.getElementById("main-modal").addEventListener("click", function(event) {
    if (event.target === this) closeModal();
});

// Initial page setup
document.getElementById("account-button").textContent =
    currentUser ? "My Account" : "Login";

renderProducts();
renderOrders();
updateCartCount();
