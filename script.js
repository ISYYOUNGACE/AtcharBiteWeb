/*document.addEventListener('DOMContentLoaded', function() {
    // Current user state
    let currentUser = null;
    let cart = [];
    let orders = [];
    
    // DOM Elements
    const loginModal = document.getElementById('login-modal');
    const registerModal = document.getElementById('register-modal');
    const cartModal = document.getElementById('cart-modal');
    const adminModal = document.getElementById('admin-modal');
    const customerModal = document.getElementById('customer-modal');
    const trackingModal = document.getElementById('tracking-modal');
    const loginBtn = document.getElementById('login-btn');
    const registerBtn = document.getElementById('register-btn');
    const cartBtn = document.getElementById('cart-btn');
    const switchToRegister = document.getElementById('switch-to-register');
    const switchToLogin = document.getElementById('switch-to-login');
    const closeButtons = document.querySelectorAll('.close-modal');
    const addToCartButtons = document.querySelectorAll('.add-to-cart');
    const checkoutBtn = document.getElementById('checkout-btn');
    const authButtons = document.querySelector('.auth-buttons');
    const sendNotificationBtn = document.getElementById('send-notification-btn');
    
    // Check if user is logged in on page load
    checkLoginStatus();
    
    // Initialize orders from localStorage
    const savedOrders = localStorage.getItem('orders');
    if (savedOrders) {
        orders = JSON.parse(savedOrders);
        updateOrdersTable();
    }
    
    // Open login modal
    loginBtn.addEventListener('click', function() {
        loginModal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    });
    
    // Open register modal
    registerBtn.addEventListener('click', function() {
        registerModal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    });
    
    // Open cart modal
    cartBtn.addEventListener('click', function() {
        if (!currentUser) {
            alert('Please login first to view your cart');
            loginModal.style.display = 'block';
            return;
        }
        
        if (currentUser.isAdmin) {
            alert('Admins cannot place orders. Please use a customer account.');
            return;
        }
        
        cartModal.style.display = 'block';
        document.body.style.overflow = 'hidden';
        updateCartDisplay();
    });
    
    // Switch to register form
    switchToRegister.addEventListener('click', function() {
        loginModal.style.display = 'none';
        registerModal.style.display = 'block';
    });
    
    // Switch to login form
    switchToLogin.addEventListener('click', function() {
        registerModal.style.display = 'none';
        loginModal.style.display = 'block';
    });
    
    // Close modals
    closeButtons.forEach(button => {
        button.addEventListener('click', function() {
            loginModal.style.display = 'none';
            registerModal.style.display = 'none';
            cartModal.style.display = 'none';
            adminModal.style.display = 'none';
            customerModal.style.display = 'none';
            trackingModal.style.display = 'none';
            document.body.style.overflow = 'auto';
        });
    });
    
    // Close modal when clicking outside
    window.addEventListener('click', function(event) {
        if (event.target === loginModal) {
            loginModal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
        if (event.target === registerModal) {
            registerModal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
        if (event.target === cartModal) {
            cartModal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
        if (event.target === adminModal) {
            adminModal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
        if (event.target === customerModal) {
            customerModal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
        if (event.target === trackingModal) {
            trackingModal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    });
    
    // Google Sign-In function
    function onGoogleSignIn(googleUser) {
        const profile = googleUser.getBasicProfile();
        const email = profile.getEmail();
        const name = profile.getName();
        
        // Check if user already exists
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        let user = users.find(u => u.email === email);
        
        if (!user) {
            // Create new user with Google data
            user = {
                username: name,
                email: email,
                phone: '', // Google doesn't provide phone number
                isAdmin: false,
                isGoogleUser: true
            };
            
            users.push(user);
            localStorage.setItem('users', JSON.stringify(users));
        }
        
        // Set as current user
        currentUser = user;
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        updateUIForLoggedInUser();
        
        alert('Google authentication successful!');
        loginModal.style.display = 'none';
        registerModal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
    
    // Size selection functionality
    document.querySelectorAll('.size-option').forEach(option => {
        option.addEventListener('click', function() {
            const parent = this.closest('.size-selector');
            parent.querySelectorAll('.size-option').forEach(opt => opt.classList.remove('selected'));
            this.classList.add('selected');
            
            // Update price display
            const priceElement = this.closest('.product-info').querySelector('.product-price');
            const price = this.getAttribute('data-price');
            priceElement.textContent = `R${price}.00`;
        });
    });
    
    // Password strength indicator
    const passwordInput = document.getElementById('password');
    const strengthBar = document.getElementById('password-strength-bar');
    
    if (passwordInput) {
        passwordInput.addEventListener('input', function() {
            const password = passwordInput.value;
            let strength = 0;
            
            // Check password strength
            if (password.length >= 8) strength++;
            if (/[A-Z]/.test(password)) strength++;
            if (/[a-z]/.test(password)) strength++;
            if (/[0-9]/.test(password)) strength++;
            if (/[^A-Za-z0-9]/.test(password)) strength++;
            
            // Update strength bar
            strengthBar.className = 'password-strength-bar';
            if (strength > 0) {
                if (strength <= 2) {
                    strengthBar.classList.add('password-strength-weak');
                } else if (strength <= 4) {
                    strengthBar.classList.add('password-strength-medium');
                } else {
                    strengthBar.classList.add('password-strength-strong');
                }
            }
        });
    }
    
    // User type selection
    const userTypes = document.querySelectorAll('.user-type');
    userTypes.forEach(type => {
        type.addEventListener('click', function() {
            const parentModal = this.closest('.modal-body');
            parentModal.querySelectorAll('.user-type').forEach(t => t.classList.remove('selected'));
            this.classList.add('selected');
        });
    });
    
    // Add to cart functionality
    addToCartButtons.forEach(button => {
        button.addEventListener('click', function() {
            if (!currentUser) {
                alert('Please login first to add products to your cart');
                loginModal.style.display = 'block';
                return;
            }
            
            if (currentUser.isAdmin) {
                alert('Admins cannot add products to cart. Please use a customer account.');
                return;
            }
            
            const productId = this.getAttribute('data-id');
            const productName = this.getAttribute('data-name');
            const sizeOption = this.closest('.product-info').querySelector('.size-option.selected');
            const size = sizeOption.getAttribute('data-size');
            const price = parseFloat(sizeOption.getAttribute('data-price'));
            
            // Check if product already in cart
            const existingItem = cart.find(item => item.id === productId && item.size === size);
            
            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                cart.push({
                    id: productId,
                    name: productName,
                    size: size,
                    price: price,
                    quantity: 1
                });
            }
            
            updateCartCount();
            alert(`${productName} (${size}) added to cart!`);
        });
    });
    
    // Checkout functionality
    checkoutBtn.addEventListener('click', function() {
        if (cart.length === 0) {
            alert('Your cart is empty!');
            return;
        }
        
        // Create order
        const order = {
            id: Date.now(),
            customer: currentUser.username,
            email: currentUser.email,
            phone: currentUser.phone,
            items: [...cart],
            date: new Date().toLocaleDateString(),
            status: 'pending',
            progress: 'ordered'
        };
        
        // Add to orders
        orders.push(order);
        localStorage.setItem('orders', JSON.stringify(orders));
        
        // Update admin view
        updateOrdersTable();
        
        // Clear cart
        cart = [];
        updateCartCount();
        
        alert('Order placed successfully! You will receive a confirmation message shortly.');
        cartModal.style.display = 'none';
        
        // Show order tracking
        showOrderTracking(order.id);
    });
    
    // Send notification functionality
    sendNotificationBtn.addEventListener('click', function() {
        const customerSelect = document.getElementById('customer-select');
        const message = document.getElementById('notification-message').value;
        const notifySMS = document.getElementById('notify-sms').checked;
        const notifyEmail = document.getElementById('notify-email').checked;
        
        if (!customerSelect.value || !message) {
            alert('Please select a customer and enter a message');
            return;
        }
        
        // Find the customer
        const orderId = parseInt(customerSelect.value);
        const order = orders.find(order => order.id === orderId);
        
        if (order) {
            let notificationMethods = [];
            if (notifySMS) notificationMethods.push('SMS');
            if (notifyEmail) notificationMethods.push('Email');
            
            alert(`Notification sent to ${order.customer} via ${notificationMethods.join(' and ')}`);
            document.getElementById('notification-message').value = '';
        }
    });
    
    // Form submission - Registration
    document.getElementById('register-form').addEventListener('submit', function(e) {
        e.preventDefault();
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirm-password').value;
        const phone = document.getElementById('phone').value;
        
        // Validate password match
        if (password !== confirmPassword) {
            alert('Passwords do not match!');
            return;
        }
        
        // Validate password strength
        if (password.length < 8 || 
            !/[A-Z]/.test(password) || 
            !/[a-z]/.test(password) || 
            !/[0-9]/.test(password) || 
            !/[^A-Za-z0-9]/.test(password)) {
            alert('Password must be at least 8 characters with uppercase, lowercase, number and special character');
            return;
        }
        
        // Validate phone number
        if (!isValidPhoneNumber(phone) || phone.length < 10) {
            alert('Please enter a valid phone number with at least 10 digits');
            return;
        }
        
        // Get form data
        const formData = {
            username: document.getElementById('username').value,
            email: document.getElementById('email').value,
            phone: phone,
            password: password,
            terms: document.getElementById('terms').checked,
            isAdmin: false
        };
        
        // In a real application, you would send this data to your server
        console.log('Registration data:', formData);
        
        // Store user data in localStorage
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        users.push(formData);
        localStorage.setItem('users', JSON.stringify(users));
        
        // Set as current user
        currentUser = formData;
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        updateUIForLoggedInUser();
        
        // Simulate successful registration
        alert('Registration successful! You can now shop with us.');
        registerModal.style.display = 'none';
        document.body.style.overflow = 'auto';
    });
    
    // Form submission - Login
    document.getElementById('login-form').addEventListener('submit', function(e) {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        
        // Get selected user type
        const userType = document.querySelector('#login-form .user-type.selected').getAttribute('data-type');
        
        // Simple validation
        if (!email || !password) {
            alert('Please fill in all fields');
            return;
        }
        
        // Check for admin login
        if (email === 'isyyoungace@gmail.com' && password === 'Thebabyboii@03') {
            currentUser = {
                username: 'Admin',
                email: email,
                isAdmin: true
            };
            
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            updateUIForLoggedInUser();
            
            alert('Admin login successful!');
            loginModal.style.display = 'none';
            adminModal.style.display = 'block';
            updateOrdersTable();
            updateCustomerSelect();
            return;
        }
        
        // Check user credentials (simulated with localStorage)
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const user = users.find(u => u.email === email && u.password === password);
        
        if (user) {
            currentUser = user;
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            updateUIForLoggedInUser();
            
            alert('Login successful!');
            loginModal.style.display = 'none';
            document.body.style.overflow = 'auto';
            
            // Show customer dashboard if customer
            if (!user.isAdmin) {
                customerModal.style.display = 'block';
                loadCustomerOrders();
            }
        } else {
            alert('Invalid email or password');
        }
    });
    
    // Helper functions
    function isValidPhoneNumber(phone) {
        // Simple phone validation
        const phoneRegex = /^[+]?[0-9]{10,15}$/;
        return phoneRegex.test(phone);
    }
    
    function updateCartCount() {
        const cartCount = document.querySelector('.cart-count');
        const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
        cartCount.textContent = totalItems;
    }
    
    function updateCartDisplay() {
        const cartEmpty = document.getElementById('cart-empty');
        const cartItems = document.getElementById('cart-items');
        const cartItemsContainer = document.getElementById('cart-items-container');
        const cartTotalAmount = document.getElementById('cart-total-amount');
        
        if (cart.length === 0) {
            cartEmpty.style.display = 'block';
            cartItems.style.display = 'none';
            return;
        }
        
        cartEmpty.style.display = 'none';
        cartItems.style.display = 'block';
        
        // Clear existing items
        cartItemsContainer.innerHTML = '';
        
        // Add items to cart
        let total = 0;
        
        cart.forEach(item => {
            const itemTotal = item.price * item.quantity;
            total += itemTotal;
            
            const cartItem = document.createElement('div');
            cartItem.className = 'cart-item';
            cartItem.innerHTML = `
                <div class="cart-item-info">
                    <div class="cart-item-title">${item.name}</div>
                    <div class="cart-item-size">Size: ${item.size}</div>
                    <div class="cart-item-price">R${item.price.toFixed(2)}</div>
                </div>
                <div class="cart-item-quantity">
                    <button class="quantity-btn" data-id="${item.id}" data-size="${item.size}" data-action="decrease">-</button>
                    <span>${item.quantity}</span>
                    <button class="quantity-btn" data-id="${item.id}" data-size="${item.size}" data-action="increase">+</button>
                </div>
            `;
            
            cartItemsContainer.appendChild(cartItem);
        });
        
        // Update total
        cartTotalAmount.textContent = `R${total.toFixed(2)}`;
        
        // Add event listeners to quantity buttons
        document.querySelectorAll('.quantity-btn').forEach(button => {
            button.addEventListener('click', function() {
                const productId = this.getAttribute('data-id');
                const size = this.getAttribute('data-size');
                const action = this.getAttribute('data-action');
                const cartItem = cart.find(item => item.id === productId && item.size === size);
                
                if (action === 'increase') {
                    cartItem.quantity += 1;
                } else if (action === 'decrease') {
                    cartItem.quantity -= 1;
                    if (cartItem.quantity === 0) {
                        cart = cart.filter(item => item.id !== productId || item.size !== size);
                    }
                }
                
                updateCartDisplay();
                updateCartCount();
            });
        });
    }
    
    function updateOrdersTable() {
        const ordersTableBody = document.getElementById('orders-table-body');
        ordersTableBody.innerHTML = '';
        
        if (orders.length === 0) {
            ordersTableBody.innerHTML = '<tr><td colspan="9" style="text-align: center;">No orders yet</td></tr>';
            return;
        }
        
        orders.forEach(order => {
            order.items.forEach(item => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>#${order.id}</td>
                    <td>${order.customer}</td>
                    <td>${item.name}</td>
                    <td>${item.size}</td>
                    <td>${item.quantity}</td>
                    <td>${order.phone}</td>
                    <td>${order.date}</td>
                    <td><span class="order-status status-${order.status}">${order.status}</span></td>
                    <td>
                        <button class="btn-action btn-accept" data-order="${order.id}">Accept</button>
                        <button class="btn-action btn-reject" data-order="${order.id}">Reject</button>
                    </td>
                `;
                ordersTableBody.appendChild(row);
            });
        });
        
        // Add event listeners to order action buttons
        document.querySelectorAll('.btn-accept').forEach(button => {
            button.addEventListener('click', function() {
                const orderId = this.getAttribute('data-order');
                const order = orders.find(o => o.id === parseInt(orderId));
                if (order) {
                    order.status = 'accepted';
                    order.progress = 'confirmed';
                    localStorage.setItem('orders', JSON.stringify(orders));
                    updateOrdersTable();
                    alert(`Order #${orderId} accepted! Notification sent to customer.`);
                }
            });
        });
        
        document.querySelectorAll('.btn-reject').forEach(button => {
            button.addEventListener('click', function() {
                const orderId = this.getAttribute('data-order');
                const order = orders.find(o => o.id === parseInt(orderId));
                if (order) {
                    order.status = 'rejected';
                    localStorage.setItem('orders', JSON.stringify(orders));
                    updateOrdersTable();
                    alert(`Order #${orderId} rejected! Notification sent to customer.`);
                }
            });
        });
    }
    
    function updateCustomerSelect() {
        const customerSelect = document.getElementById('customer-select');
        customerSelect.innerHTML = '<option value="">-- Select a customer --</option>';
        
        // Get unique customers from orders
        const customers = {};
        orders.forEach(order => {
            if (!customers[order.id]) {
                customers[order.id] = order;
                const option = document.createElement('option');
                option.value = order.id;
                option.textContent = `${order.customer} (${order.phone})`;
                customerSelect.appendChild(option);
            }
        });
    }
    
    function loadCustomerOrders() {
        const customerOrdersContainer = document.getElementById('customer-orders');
        customerOrdersContainer.innerHTML = '';
        
        if (!currentUser || currentUser.isAdmin) return;
        
        const userOrders = orders.filter(order => order.email === currentUser.email);
        
        if (userOrders.length === 0) {
            customerOrdersContainer.innerHTML = '<p>You have no orders yet.</p>';
            return;
        }
        
        userOrders.forEach(order => {
            const orderCard = document.createElement('div');
            orderCard.className = 'order-card';
            
            let orderTotal = 0;
            order.items.forEach(item => {
                orderTotal += item.price * item.quantity;
            });
            
            orderCard.innerHTML = `
                <div class="order-header">
                    <h4>Order #${order.id}</h4>
                    <span class="order-status status-${order.status}">${order.status}</span>
                </div>
                <p><strong>Date:</strong> ${order.date}</p>
                <p><strong>Total:</strong> R${orderTotal.toFixed(2)}</p>
                <div class="order-details">
                    <div>
                        <h5>Items</h5>
                        ${order.items.map(item => `
                            <div class="order-item">
                                <span>${item.name} (${item.size})</span>
                                <span>${item.quantity} x R${item.price.toFixed(2)}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
                <button class="btn-primary track-order" data-order="${order.id}" style="margin-top: 15px;">
                    Track Order
                </button>
            `;
            
            customerOrdersContainer.appendChild(orderCard);
        });
        
        // Add event listeners to track order buttons
        document.querySelectorAll('.track-order').forEach(button => {
            button.addEventListener('click', function() {
                const orderId = this.getAttribute('data-order');
                showOrderTracking(parseInt(orderId));
            });
        });
    }
    
    function showOrderTracking(orderId) {
        const order = orders.find(o => o.id === orderId);
        if (!order) return;
        
        // Update tracking modal
        document.getElementById('tracking-order-id').textContent = orderId;
        document.getElementById('tracking-status').textContent = order.status;
        document.getElementById('tracking-status').className = `order-status status-${order.status}`;
        
        let orderTotal = 0;
        order.items.forEach(item => {
            orderTotal += item.price * item.quantity;
        });
        
        document.getElementById('tracking-total').textContent = orderTotal.toFixed(2);
        document.getElementById('tracking-phone').textContent = order.phone;
        
        // Update tracking items
        const trackingItems = document.getElementById('tracking-items');
        trackingItems.innerHTML = order.items.map(item => `
            <div class="order-item">
                <span>${item.name} (${item.size})</span>
                <span>${item.quantity} x R${item.price.toFixed(2)}</span>
            </div>
        `).join('');
        
        // Update progress bar
        updateProgressBar(order.progress);
        
        // Show tracking modal
        trackingModal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }
    
    function updateProgressBar(progress) {
        // Reset all steps
        document.querySelectorAll('.progress-step').forEach(step => {
            step.classList.remove('completed', 'active');
        });
        
        // Update based on current progress
        const steps = ['ordered', 'confirmed', 'processing', 'delivered'];
        const currentIndex = steps.indexOf(progress);
        
        if (currentIndex >= 0) {
            for (let i = 0; i <= currentIndex; i++) {
                document.getElementById(`step-${steps[i]}`).classList.add('completed');
            }
            
            if (currentIndex < steps.length - 1) {
                document.getElementById(`step-${steps[currentIndex + 1]}`).classList.add('active');
            }
            
            // Update progress bar width
            const progressBar = document.getElementById('progress-bar');
            progressBar.style.width = `${(currentIndex / (steps.length - 1)) * 100}%`;
        }
    }
    
    function checkLoginStatus() {
        // In a real application, you would check for a valid session/token
        const userData = localStorage.getItem('currentUser');
        if (userData) {
            currentUser = JSON.parse(userData);
            updateUIForLoggedInUser();
        }
    }
    
    function updateUIForLoggedInUser() {
        // Update auth buttons
        if (currentUser) {
            if (currentUser.isAdmin) {
                authButtons.innerHTML = `
                    <div class="auth-link login" id="logout-btn">Logout</div>
                    <div class="user-welcome">Admin Panel</div>
                `;
            } else {
                authButtons.innerHTML = `
                    <div class="auth-link login" id="logout-btn">Logout</div>
                    <div class="user-welcome">Hi, ${currentUser.username}</div>
                    <div class="auth-link" id="customer-dashboard-btn">My Account</div>
                `;
                
                // Add event listener for customer dashboard
                document.getElementById('customer-dashboard-btn').addEventListener('click', function() {
                    customerModal.style.display = 'block';
                    loadCustomerOrders();
                });
            }
            
            // Add logout functionality
            document.getElementById('logout-btn').addEventListener('click', function() {
                // Sign out from Google if Google user
                if (currentUser.isGoogleUser) {
                    const auth2 = gapi.auth2.getAuthInstance();
                    if (auth2) {
                        auth2.signOut().then(function () {
                            console.log('User signed out.');
                        });
                    }
                }
                
                currentUser = null;
                localStorage.removeItem('currentUser');
                authButtons.innerHTML = `
                    <div class="auth-link login" id="login-btn">Login</div>
                    <div class="auth-link register" id="register-btn">Register</div>
                `;
                
                // Reattach event listeners
                document.getElementById('login-btn').addEventListener('click', function() {
                    loginModal.style.display = 'block';
                    document.body.style.overflow = 'hidden';
                });
                
                document.getElementById('register-btn').addEventListener('click', function() {
                    registerModal.style.display = 'block';
                    document.body.style.overflow = 'hidden';
                });
                
                alert('Logged out successfully');
            });
        }
    }
});*/






document.addEventListener('DOMContentLoaded', function() {
    // Current user state
    let currentUser = null;
    let cart = [];
    let orders = [];
    
    // DOM Elements
    const loginModal = document.getElementById('login-modal');
    const registerModal = document.getElementById('register-modal');
    const cartModal = document.getElementById('cart-modal');
    const adminModal = document.getElementById('admin-modal');
    const customerModal = document.getElementById('customer-modal');
    const trackingModal = document.getElementById('tracking-modal');
    const loginBtn = document.getElementById('login-btn');
    const registerBtn = document.getElementById('register-btn');
    const cartBtn = document.getElementById('cart-btn');
    const switchToRegister = document.getElementById('switch-to-register');
    const switchToLogin = document.getElementById('switch-to-login');
    const closeButtons = document.querySelectorAll('.close-modal');
    const addToCartButtons = document.querySelectorAll('.add-to-cart');
    const checkoutBtn = document.getElementById('checkout-btn');
    const authButtons = document.querySelector('.auth-buttons');
    const sendNotificationBtn = document.getElementById('send-notification-btn');
    
    // API Base URL
    const API_BASE = 'api.php';
    
    // Check if user is logged in on page load
    checkLoginStatus();
    
    // Load orders from database
    loadOrdersFromDB();
    
    // Open login modal
    loginBtn.addEventListener('click', function() {
        loginModal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    });
    
    // Open register modal
    registerBtn.addEventListener('click', function() {
        registerModal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    });
    
    // Open cart modal
    cartBtn.addEventListener('click', function() {
        if (!currentUser) {
            alert('Please login first to view your cart');
            loginModal.style.display = 'block';
            return;
        }
        
        if (currentUser.isAdmin) {
            alert('Admins cannot place orders. Please use a customer account.');
            return;
        }
        
        cartModal.style.display = 'block';
        document.body.style.overflow = 'hidden';
        updateCartDisplay();
    });
    
    // Switch to register form
    switchToRegister.addEventListener('click', function() {
        loginModal.style.display = 'none';
        registerModal.style.display = 'block';
    });
    
    // Switch to login form
    switchToLogin.addEventListener('click', function() {
        registerModal.style.display = 'none';
        loginModal.style.display = 'block';
    });
    
    // Close modals
    closeButtons.forEach(button => {
        button.addEventListener('click', function() {
            loginModal.style.display = 'none';
            registerModal.style.display = 'none';
            cartModal.style.display = 'none';
            adminModal.style.display = 'none';
            customerModal.style.display = 'none';
            trackingModal.style.display = 'none';
            document.body.style.overflow = 'auto';
        });
    });
    
    // Close modal when clicking outside
    window.addEventListener('click', function(event) {
        if (event.target === loginModal) {
            loginModal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
        if (event.target === registerModal) {
            registerModal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
        if (event.target === cartModal) {
            cartModal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
        if (event.target === adminModal) {
            adminModal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
        if (event.target === customerModal) {
            customerModal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
        if (event.target === trackingModal) {
            trackingModal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    });
    
    // Google Sign-In function
    function onGoogleSignIn(googleUser) {
        const profile = googleUser.getBasicProfile();
        const email = profile.getEmail();
        const name = profile.getName();
        
        // For Google users, we'll handle them through localStorage for now
        // In a real application, you'd send this to your backend
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        let user = users.find(u => u.email === email);
        
        if (!user) {
            // Create new user with Google data
            user = {
                username: name,
                email: email,
                phone: '',
                isAdmin: false,
                isGoogleUser: true
            };
            
            users.push(user);
            localStorage.setItem('users', JSON.stringify(users));
        }
        
        // Set as current user
        currentUser = user;
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        updateUIForLoggedInUser();
        
        alert('Google authentication successful!');
        loginModal.style.display = 'none';
        registerModal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
    
    // Size selection functionality
    document.querySelectorAll('.size-option').forEach(option => {
        option.addEventListener('click', function() {
            const parent = this.closest('.size-selector');
            parent.querySelectorAll('.size-option').forEach(opt => opt.classList.remove('selected'));
            this.classList.add('selected');
            
            // Update price display
            const priceElement = this.closest('.product-info').querySelector('.product-price');
            const price = this.getAttribute('data-price');
            priceElement.textContent = `R${price}.00`;
        });
    });
    
    // Password strength indicator
    const passwordInput = document.getElementById('password');
    const strengthBar = document.getElementById('password-strength-bar');
    
    if (passwordInput) {
        passwordInput.addEventListener('input', function() {
            const password = passwordInput.value;
            let strength = 0;
            
            // Check password strength
            if (password.length >= 8) strength++;
            if (/[A-Z]/.test(password)) strength++;
            if (/[a-z]/.test(password)) strength++;
            if (/[0-9]/.test(password)) strength++;
            if (/[^A-Za-z0-9]/.test(password)) strength++;
            
            // Update strength bar
            strengthBar.className = 'password-strength-bar';
            if (strength > 0) {
                if (strength <= 2) {
                    strengthBar.classList.add('password-strength-weak');
                } else if (strength <= 4) {
                    strengthBar.classList.add('password-strength-medium');
                } else {
                    strengthBar.classList.add('password-strength-strong');
                }
            }
        });
    }
    
    // User type selection
    const userTypes = document.querySelectorAll('.user-type');
    userTypes.forEach(type => {
        type.addEventListener('click', function() {
            const parentModal = this.closest('.modal-body');
            parentModal.querySelectorAll('.user-type').forEach(t => t.classList.remove('selected'));
            this.classList.add('selected');
        });
    });
    
    // Add to cart functionality
    addToCartButtons.forEach(button => {
        button.addEventListener('click', function() {
            if (!currentUser) {
                alert('Please login first to add products to your cart');
                loginModal.style.display = 'block';
                return;
            }
            
            if (currentUser.isAdmin) {
                alert('Admins cannot add products to cart. Please use a customer account.');
                return;
            }
            
            const productId = this.getAttribute('data-id');
            const productName = this.getAttribute('data-name');
            const sizeOption = this.closest('.product-info').querySelector('.size-option.selected');
            const size = sizeOption.getAttribute('data-size');
            const price = parseFloat(sizeOption.getAttribute('data-price'));
            
            // Check if product already in cart
            const existingItem = cart.find(item => item.id === productId && item.size === size);
            
            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                cart.push({
                    id: productId,
                    name: productName,
                    size: size,
                    price: price,
                    quantity: 1
                });
            }
            
            updateCartCount();
            alert(`${productName} (${size}) added to cart!`);
        });
    });
    
    // Checkout functionality - UPDATED FOR DATABASE
    checkoutBtn.addEventListener('click', async function() {
        if (cart.length === 0) {
            alert('Your cart is empty!');
            return;
        }
        
        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        
        const orderData = {
            customer_id: currentUser.id || null,
            customer_name: currentUser.username,
            customer_email: currentUser.email,
            customer_phone: currentUser.phone,
            total_amount: total,
            items: cart
        };
        
        try {
            const response = await fetch(`${API_BASE}?action=place_order`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(orderData)
            });
            
            const result = await response.json();
            
            if (result.success) {
                // Clear cart
                cart = [];
                updateCartCount();
                
                alert('Order placed successfully! Order ID: #' + result.order_id);
                cartModal.style.display = 'none';
                
                // Reload orders from database
                loadOrdersFromDB();
                
                // Show order tracking
                showOrderTracking(result.order_id);
            } else {
                alert('Order failed: ' + result.message);
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Order failed. Please try again.');
        }
    });
    
    // Send notification functionality
    sendNotificationBtn.addEventListener('click', function() {
        const customerSelect = document.getElementById('customer-select');
        const message = document.getElementById('notification-message').value;
        const notifySMS = document.getElementById('notify-sms').checked;
        const notifyEmail = document.getElementById('notify-email').checked;
        
        if (!customerSelect.value || !message) {
            alert('Please select a customer and enter a message');
            return;
        }
        
        // Find the customer
        const orderId = parseInt(customerSelect.value);
        const order = orders.find(order => order.id === orderId);
        
        if (order) {
            let notificationMethods = [];
            if (notifySMS) notificationMethods.push('SMS');
            if (notifyEmail) notificationMethods.push('Email');
            
            alert(`Notification sent to ${order.customer_name} via ${notificationMethods.join(' and ')}`);
            document.getElementById('notification-message').value = '';
        }
    });
    
    // Form submission - Registration - UPDATED FOR DATABASE
    document.getElementById('register-form').addEventListener('submit', async function(e) {
        e.preventDefault();
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirm-password').value;
        const phone = document.getElementById('phone').value;
        
        // Validate password match
        if (password !== confirmPassword) {
            alert('Passwords do not match!');
            return;
        }
        
        // Validate password strength
        if (password.length < 8 || 
            !/[A-Z]/.test(password) || 
            !/[a-z]/.test(password) || 
            !/[0-9]/.test(password) || 
            !/[^A-Za-z0-9]/.test(password)) {
            alert('Password must be at least 8 characters with uppercase, lowercase, number and special character');
            return;
        }
        
        // Validate phone number
        if (!isValidPhoneNumber(phone) || phone.length < 10) {
            alert('Please enter a valid phone number with at least 10 digits');
            return;
        }
        
        // Get form data
        const formData = {
            username: document.getElementById('username').value,
            email: document.getElementById('email').value,
            phone: phone,
            password: password,
            isAdmin: false
        };
        
        try {
            const response = await fetch(`${API_BASE}?action=register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData)
            });
            
            const result = await response.json();
            
            if (result.success) {
                // Set as current user
                currentUser = result.user;
                localStorage.setItem('currentUser', JSON.stringify(currentUser));
                updateUIForLoggedInUser();
                
                alert('Registration successful! You can now shop with us.');
                registerModal.style.display = 'none';
                document.body.style.overflow = 'auto';
            } else {
                alert('Registration failed: ' + result.message);
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Registration failed. Please try again.');
        }
    });
    
    // Form submission - Login - UPDATED FOR DATABASE
    document.getElementById('login-form').addEventListener('submit', async function(e) {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        
        // Get selected user type
        const userType = document.querySelector('#login-form .user-type.selected').getAttribute('data-type');
        
        // Simple validation
        if (!email || !password) {
            alert('Please fill in all fields');
            return;
        }
        
        try {
            const response = await fetch(`${API_BASE}?action=login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, password })
            });
            
            const result = await response.json();
            
            if (result.success) {
                currentUser = result.user;
                localStorage.setItem('currentUser', JSON.stringify(currentUser));
                updateUIForLoggedInUser();
                
                alert('Login successful!');
                loginModal.style.display = 'none';
                document.body.style.overflow = 'auto';
                
                if (currentUser.isAdmin) {
                    adminModal.style.display = 'block';
                    loadOrdersFromDB();
                } else {
                    customerModal.style.display = 'block';
                    loadCustomerOrdersFromDB();
                }
            } else {
                alert('Login failed: ' + result.message);
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Login failed. Please try again.');
        }
    });
    
    // Helper functions
    function isValidPhoneNumber(phone) {
        const phoneRegex = /^[+]?[0-9]{10,15}$/;
        return phoneRegex.test(phone);
    }
    
    function updateCartCount() {
        const cartCount = document.querySelector('.cart-count');
        const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
        cartCount.textContent = totalItems;
    }
    
    function updateCartDisplay() {
        const cartEmpty = document.getElementById('cart-empty');
        const cartItems = document.getElementById('cart-items');
        const cartItemsContainer = document.getElementById('cart-items-container');
        const cartTotalAmount = document.getElementById('cart-total-amount');
        
        if (cart.length === 0) {
            cartEmpty.style.display = 'block';
            cartItems.style.display = 'none';
            return;
        }
        
        cartEmpty.style.display = 'none';
        cartItems.style.display = 'block';
        
        // Clear existing items
        cartItemsContainer.innerHTML = '';
        
        // Add items to cart
        let total = 0;
        
        cart.forEach(item => {
            const itemTotal = item.price * item.quantity;
            total += itemTotal;
            
            const cartItem = document.createElement('div');
            cartItem.className = 'cart-item';
            cartItem.innerHTML = `
                <div class="cart-item-info">
                    <div class="cart-item-title">${item.name}</div>
                    <div class="cart-item-size">Size: ${item.size}</div>
                    <div class="cart-item-price">R${item.price.toFixed(2)}</div>
                </div>
                <div class="cart-item-quantity">
                    <button class="quantity-btn" data-id="${item.id}" data-size="${item.size}" data-action="decrease">-</button>
                    <span>${item.quantity}</span>
                    <button class="quantity-btn" data-id="${item.id}" data-size="${item.size}" data-action="increase">+</button>
                </div>
            `;
            
            cartItemsContainer.appendChild(cartItem);
        });
        
        // Update total
        cartTotalAmount.textContent = `R${total.toFixed(2)}`;
        
        // Add event listeners to quantity buttons
        document.querySelectorAll('.quantity-btn').forEach(button => {
            button.addEventListener('click', function() {
                const productId = this.getAttribute('data-id');
                const size = this.getAttribute('data-size');
                const action = this.getAttribute('data-action');
                const cartItem = cart.find(item => item.id === productId && item.size === size);
                
                if (action === 'increase') {
                    cartItem.quantity += 1;
                } else if (action === 'decrease') {
                    cartItem.quantity -= 1;
                    if (cartItem.quantity === 0) {
                        cart = cart.filter(item => item.id !== productId || item.size !== size);
                    }
                }
                
                updateCartDisplay();
                updateCartCount();
            });
        });
    }
    
    async function loadOrdersFromDB() {
        try {
            const response = await fetch(`${API_BASE}?action=get_orders`);
            const result = await response.json();
            
            if (result.success) {
                orders = result.orders;
                updateOrdersTable();
                updateCustomerSelect();
            }
        } catch (error) {
            console.error('Error loading orders:', error);
        }
    }
    
    async function loadCustomerOrdersFromDB() {
        try {
            const response = await fetch(`${API_BASE}?action=get_customer_orders`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email: currentUser.email })
            });
            
            const result = await response.json();
            
            if (result.success) {
                displayCustomerOrders(result.orders);
            }
        } catch (error) {
            console.error('Error loading customer orders:', error);
        }
    }
    
    function updateOrdersTable() {
        const ordersTableBody = document.getElementById('orders-table-body');
        ordersTableBody.innerHTML = '';
        
        if (orders.length === 0) {
            ordersTableBody.innerHTML = '<tr><td colspan="9" style="text-align: center;">No orders yet</td></tr>';
            return;
        }
        
        orders.forEach(order => {
            order.items.forEach(item => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>#${order.id}</td>
                    <td>${order.customer_name}</td>
                    <td>${item.product_name}</td>
                    <td>${item.size}</td>
                    <td>${item.quantity}</td>
                    <td>${order.customer_phone}</td>
                    <td>${new Date(order.order_date).toLocaleDateString()}</td>
                    <td><span class="order-status status-${order.status}">${order.status}</span></td>
                    <td>
                        <button class="btn-action btn-accept" data-order="${order.id}">Accept</button>
                        <button class="btn-action btn-reject" data-order="${order.id}">Reject</button>
                    </td>
                `;
                ordersTableBody.appendChild(row);
            });
        });
        
        // Add event listeners to order action buttons
        document.querySelectorAll('.btn-accept').forEach(button => {
            button.addEventListener('click', async function() {
                const orderId = this.getAttribute('data-order');
                
                try {
                    const response = await fetch(`${API_BASE}?action=update_order_status`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({
                            order_id: orderId,
                            status: 'accepted',
                            progress: 'confirmed'
                        })
                    });
                    
                    const result = await response.json();
                    
                    if (result.success) {
                        alert(`Order #${orderId} accepted! Notification sent to customer.`);
                        loadOrdersFromDB(); // Reload orders
                    } else {
                        alert('Failed to update order: ' + result.message);
                    }
                } catch (error) {
                    console.error('Error:', error);
                    alert('Failed to update order. Please try again.');
                }
            });
        });
        
        document.querySelectorAll('.btn-reject').forEach(button => {
            button.addEventListener('click', async function() {
                const orderId = this.getAttribute('data-order');
                
                try {
                    const response = await fetch(`${API_BASE}?action=update_order_status`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({
                            order_id: orderId,
                            status: 'rejected',
                            progress: 'ordered'
                        })
                    });
                    
                    const result = await response.json();
                    
                    if (result.success) {
                        alert(`Order #${orderId} rejected! Notification sent to customer.`);
                        loadOrdersFromDB(); // Reload orders
                    } else {
                        alert('Failed to update order: ' + result.message);
                    }
                } catch (error) {
                    console.error('Error:', error);
                    alert('Failed to update order. Please try again.');
                }
            });
        });
    }
    
    function updateCustomerSelect() {
        const customerSelect = document.getElementById('customer-select');
        customerSelect.innerHTML = '<option value="">-- Select a customer --</option>';
        
        // Get unique customers from orders
        const customers = {};
        orders.forEach(order => {
            if (!customers[order.id]) {
                customers[order.id] = order;
                const option = document.createElement('option');
                option.value = order.id;
                option.textContent = `${order.customer_name} (${order.customer_phone})`;
                customerSelect.appendChild(option);
            }
        });
    }
    
    function displayCustomerOrders(userOrders) {
        const customerOrdersContainer = document.getElementById('customer-orders');
        customerOrdersContainer.innerHTML = '';
        
        if (userOrders.length === 0) {
            customerOrdersContainer.innerHTML = '<p>You have no orders yet.</p>';
            return;
        }
        
        userOrders.forEach(order => {
            const orderCard = document.createElement('div');
            orderCard.className = 'order-card';
            
            let orderTotal = 0;
            order.items.forEach(item => {
                orderTotal += item.price * item.quantity;
            });
            
            orderCard.innerHTML = `
                <div class="order-header">
                    <h4>Order #${order.id}</h4>
                    <span class="order-status status-${order.status}">${order.status}</span>
                </div>
                <p><strong>Date:</strong> ${new Date(order.order_date).toLocaleDateString()}</p>
                <p><strong>Total:</strong> R${parseFloat(order.total_amount).toFixed(2)}</p>
                <div class="order-details">
                    <div>
                        <h5>Items</h5>
                        ${order.items.map(item => `
                            <div class="order-item">
                                <span>${item.product_name} (${item.size})</span>
                                <span>${item.quantity} x R${parseFloat(item.price).toFixed(2)}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
                <button class="btn-primary track-order" data-order="${order.id}" style="margin-top: 15px;">
                    Track Order
                </button>
            `;
            
            customerOrdersContainer.appendChild(orderCard);
        });
        
        // Add event listeners to track order buttons
        document.querySelectorAll('.track-order').forEach(button => {
            button.addEventListener('click', function() {
                const orderId = this.getAttribute('data-order');
                showOrderTracking(parseInt(orderId));
            });
        });
    }
    
    function showOrderTracking(orderId) {
        const order = orders.find(o => o.id === orderId);
        if (!order) return;
        
        // Update tracking modal
        document.getElementById('tracking-order-id').textContent = orderId;
        document.getElementById('tracking-status').textContent = order.status;
        document.getElementById('tracking-status').className = `order-status status-${order.status}`;
        
        document.getElementById('tracking-total').textContent = parseFloat(order.total_amount).toFixed(2);
        document.getElementById('tracking-phone').textContent = order.customer_phone;
        
        // Update tracking items
        const trackingItems = document.getElementById('tracking-items');
        trackingItems.innerHTML = order.items.map(item => `
            <div class="order-item">
                <span>${item.product_name} (${item.size})</span>
                <span>${item.quantity} x R${parseFloat(item.price).toFixed(2)}</span>
            </div>
        `).join('');
        
        // Update progress bar
        updateProgressBar(order.progress);
        
        // Show tracking modal
        trackingModal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }
    
    function updateProgressBar(progress) {
        // Reset all steps
        document.querySelectorAll('.progress-step').forEach(step => {
            step.classList.remove('completed', 'active');
        });
        
        // Update based on current progress
        const steps = ['ordered', 'confirmed', 'processing', 'delivered'];
        const currentIndex = steps.indexOf(progress);
        
        if (currentIndex >= 0) {
            for (let i = 0; i <= currentIndex; i++) {
                document.getElementById(`step-${steps[i]}`).classList.add('completed');
            }
            
            if (currentIndex < steps.length - 1) {
                document.getElementById(`step-${steps[currentIndex + 1]}`).classList.add('active');
            }
            
            // Update progress bar width
            const progressBar = document.getElementById('progress-bar');
            progressBar.style.width = `${(currentIndex / (steps.length - 1)) * 100}%`;
        }
    }
    
    function checkLoginStatus() {
        const userData = localStorage.getItem('currentUser');
        if (userData) {
            currentUser = JSON.parse(userData);
            updateUIForLoggedInUser();
        }
    }
    
    function updateUIForLoggedInUser() {
        // Update auth buttons
        if (currentUser) {
            if (currentUser.isAdmin) {
                authButtons.innerHTML = `
                    <div class="auth-link login" id="logout-btn">Logout</div>
                    <div class="user-welcome">Admin Panel</div>
                `;
            } else {
                authButtons.innerHTML = `
                    <div class="auth-link login" id="logout-btn">Logout</div>
                    <div class="user-welcome">Hi, ${currentUser.username}</div>
                    <div class="auth-link" id="customer-dashboard-btn">My Account</div>
                `;
                
                // Add event listener for customer dashboard
                document.getElementById('customer-dashboard-btn').addEventListener('click', function() {
                    customerModal.style.display = 'block';
                    loadCustomerOrdersFromDB();
                });
            }
            
            // Add logout functionality
            document.getElementById('logout-btn').addEventListener('click', function() {
                // Sign out from Google if Google user
                if (currentUser.isGoogleUser) {
                    const auth2 = gapi.auth2.getAuthInstance();
                    if (auth2) {
                        auth2.signOut().then(function () {
                            console.log('User signed out.');
                        });
                    }
                }
                
                currentUser = null;
                localStorage.removeItem('currentUser');
                authButtons.innerHTML = `
                    <div class="auth-link login" id="login-btn">Login</div>
                    <div class="auth-link register" id="register-btn">Register</div>
                `;
                
                // Reattach event listeners
                document.getElementById('login-btn').addEventListener('click', function() {
                    loginModal.style.display = 'block';
                    document.body.style.overflow = 'hidden';
                });
                
                document.getElementById('register-btn').addEventListener('click', function() {
                    registerModal.style.display = 'block';
                    document.body.style.overflow = 'hidden';
                });
                
                alert('Logged out successfully');
            });
        }
    }
});