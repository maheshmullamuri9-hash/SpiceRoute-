document.addEventListener('DOMContentLoaded', () => {
    // --- Chat Logic ---
    const chatBtn = document.getElementById('chatBtn');
    const closeChat = document.getElementById('closeChat');
    const chatBox = document.getElementById('chatBox');
    const sendBtn = document.getElementById('sendBtn');
    const chatInput = document.getElementById('chatInput');
    const messagesContainer = document.getElementById('chatMessages');

    function toggleChat() {
        chatBox.classList.toggle('active');
    }

    chatBtn.addEventListener('click', toggleChat);
    closeChat.addEventListener('click', toggleChat);

    async function sendMessage() {
        const message = chatInput.value.trim();
        if (!message) return;

        appendMessage(message, 'user');
        chatInput.value = '';

        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message })
            });
            const data = await response.json();
            appendMessage(data.response, 'bot');
        } catch (error) {
            appendMessage("Sorry, I'm having trouble connecting to the server.", 'bot');
            console.error(error);
        }
    }

    sendBtn.addEventListener('click', sendMessage);
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendMessage();
    });

    function appendMessage(text, sender) {
        const div = document.createElement('div');
        div.classList.add('message');
        div.classList.add(sender + '-message');
        div.textContent = text;
        messagesContainer.appendChild(div);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    // --- Cart Logic ---
    const cart = [];
    const cartBtnWrapper = document.getElementById('cartBtnWrapper');
    const cartModal = document.getElementById('cartModal');
    const closeCart = document.getElementById('closeCart');
    const cartItemsContainer = document.getElementById('cartItems');
    const cartTotalEl = document.getElementById('cartTotal');
    const cartCountEl = document.getElementById('cartCount');
    const checkoutBtn = document.getElementById('checkoutBtn');
    
    // Checkout Modal Elements
    const checkoutModal = document.getElementById('checkoutModal');
    const checkoutForm = document.getElementById('checkoutForm');
    const cancelCheckout = document.getElementById('cancelCheckout');

    // Toggle Cart
    function toggleCart() {
        cartModal.classList.toggle('active');
    }

    cartBtnWrapper.addEventListener('click', toggleCart);
    closeCart.addEventListener('click', toggleCart);

    // Add to Cart (Global function wrapper for HTML onclick)
    window.orderModule = {
        addToCart: function(name, price) {
            cart.push({ name, price });
            updateCartUI();
            
            // Visual feedback
            const prevText = event.target.innerText;
            event.target.innerText = 'Added!';
            setTimeout(() => {
                event.target.innerText = prevText;
            }, 1000);
        }
    };

    function removeFromCart(index) {
        cart.splice(index, 1);
        updateCartUI();
    }

    function updateCartUI() {
        // Update Count
        cartCountEl.innerText = cart.length;

        // Render Items
        cartItemsContainer.innerHTML = '';
        let total = 0;

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<p style="text-align:center; color: #888;">Your cart is empty.</p>';
        } else {
            cart.forEach((item, index) => {
                total += item.price;
                const itemEl = document.createElement('div');
                itemEl.classList.add('cart-item');
                itemEl.innerHTML = `
                    <div>
                        <h4>${item.name}</h4>
                        <small>$${item.price.toFixed(2)}</small>
                    </div>
                    <i class="fa-solid fa-trash" style="cursor: pointer; color: #ff6b6b;" onclick="removeCartItem(${index})"></i>
                `;
                cartItemsContainer.appendChild(itemEl);
            });
        }

        cartTotalEl.innerText = '$' + total.toFixed(2);
    }

    // Bind remove helper to window so onclick works
    window.removeCartItem = removeFromCart;

    // Checkout Flow
    checkoutBtn.addEventListener('click', () => {
        if (cart.length === 0) {
            alert('Your cart is empty!');
            return;
        }
        cartModal.classList.remove('active');
        checkoutModal.classList.add('active');
    });

    cancelCheckout.addEventListener('click', () => {
        checkoutModal.classList.remove('active');
    });

    checkoutForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const custName = document.getElementById('custName').value;
        const custAddress = document.getElementById('custAddress').value;
        const paymentMethod = document.getElementById('paymentMethod').value;

        const orderData = {
            items: cart,
            total: cart.reduce((sum, item) => sum + item.price, 0),
            customer: { name: custName, address: custAddress },
            paymentMethod: paymentMethod
        };

        const submitBtn = checkoutForm.querySelector('button[type="submit"]');
        const originalBtnText = submitBtn.innerText;
        submitBtn.innerText = 'Processing...';
        submitBtn.disabled = true;

        try {
            const response = await fetch('/api/order', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(orderData)
            });
            
            const result = await response.json();
            
            if (result.success) {
                alert(`Order Placed Successfully! Order ID: ${result.orderId}`);
                cart.length = 0; // Clear cart
                updateCartUI();
                checkoutModal.classList.remove('active');
                checkoutForm.reset();
            } else {
                alert('Payment Failed. Please try again.');
            }
        } catch (err) {
            console.error(err);
            alert('Error processing order.');
        } finally {
            submitBtn.innerText = originalBtnText;
            submitBtn.disabled = false;
        }
    });
});
