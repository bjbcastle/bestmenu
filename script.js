// Global state
let cart = [];
let currentConfig = {
    type: null,
    size: null,
    toppings: [],
    protein: null,
    side: null,
    quantity: 1,
    comment: ''
};

// Pricing data
const prices = {
    best_classic: { single: 60, double: 85, triple: 110 },
    best_topped: { single: 75, double: 99, triple: 125 },
    makulu_classic: { max: 85, ultra: 135 },
    makulu_topped: { max: 99, ultra: 149 }
};

const sidesPricing = {
    none: 0,
    meal_45: 45,
    meal_60: 60,
    meal_80: 80,
    meal_99: 99,
    regular_chips: 20,
    medium_chips: 30,
    large_chips: 40,
    onion_rings: 30,
    coleslaw_regular: 20,
    coleslaw_large: 35
};

const sideNames = {
    none: "No Side",
    meal_45: "Make it a Meal +R45",
    meal_60: "Make it a Meal +R60", 
    meal_80: "Make it a Meal +R80",
    meal_99: "Make it a Meal +R99",
    regular_chips: "Regular Chips",
    medium_chips: "Medium Chips",
    large_chips: "Large Chips",
    onion_rings: "Onion Rings",
    coleslaw_regular: "Regular Coleslaw",
    coleslaw_large: "Large Coleslaw"
};

function selectBurgerType(type) {
    // Clear previous selections
    document.querySelectorAll('.burger-type-card').forEach(card => {
        card.classList.remove('selected');
    });
    
    // Select current type
    event.target.closest('.burger-type-card').classList.add('selected');
    currentConfig.type = type;
    
    // Show size options
    showSizeOptions(type);
    showNextSections();
    updateAddToCartButton();
}

function showSizeOptions(type) {
    const sizeSection = document.getElementById('size-section');
    const sizeOptions = document.getElementById('size-options');
    
    sizeOptions.innerHTML = '';
    const burgerPrices = prices[type];
    
    Object.entries(burgerPrices).forEach(([size, price]) => {
        const button = document.createElement('div');
        button.className = 'option-btn';
        button.onclick = () => selectSize(size);
        button.innerHTML = `${size.charAt(0).toUpperCase() + size.slice(1)}<br><small>R${price}</small>`;
        sizeOptions.appendChild(button);
    });
    
    sizeSection.style.display = 'block';
}

function selectSize(size) {
    document.querySelectorAll('#size-options .option-btn').forEach(btn => {
        btn.classList.remove('selected');
    });
    event.target.classList.add('selected');
    currentConfig.size = size;
    updateAddToCartButton();
}

function showNextSections() {
    // Show toppings section only for topped burgers
    const toppingsSection = document.getElementById('toppings-section');
    if (currentConfig.type && currentConfig.type.includes('topped')) {
        toppingsSection.style.display = 'block';
    } else {
        toppingsSection.style.display = 'none';
        currentConfig.toppings = [];
    }
    
    // Show other sections
    document.getElementById('protein-section').style.display = 'block';
    document.getElementById('side-section').style.display = 'block';
    document.getElementById('quantity-section').style.display = 'block';
    document.getElementById('comment-section').style.display = 'block';
    
    // Set defaults
    if (!currentConfig.protein) {
        selectProtein('pure_beef');
    }
    if (!currentConfig.side) {
        selectSide('none');
    }
}

function selectProtein(protein) {
    document.querySelectorAll('#protein-section .option-btn').forEach(btn => {
        btn.classList.remove('selected');
    });
    event.target.classList.add('selected');
    currentConfig.protein = protein;
    updateAddToCartButton();
}

function selectSide(side) {
    document.querySelectorAll('#side-section .option-btn').forEach(btn => {
        btn.classList.remove('selected');
    });
    event.target.classList.add('selected');
    currentConfig.side = side;
    updateAddToCartButton();
}

function changeQuantity(change) {
    const input = document.getElementById('quantity-input');
    let value = parseInt(input.value) + change;
    if (value < 1) value = 1;
    input.value = value;
    currentConfig.quantity = value;
    updateAddToCartButton();
}

function updateAddToCartButton() {
    const button = document.getElementById('add-to-cart-btn');
    const isComplete = currentConfig.type && currentConfig.size && currentConfig.protein && currentConfig.side !== null;
    
    button.disabled = !isComplete;
    
    if (isComplete) {
        const basePrice = prices[currentConfig.type][currentConfig.size] || 0;
        const sidePrice = sidesPricing[currentConfig.side] || 0;
        const totalPrice = (basePrice + sidePrice) * currentConfig.quantity;
        button.textContent = `Add to Cart - R${totalPrice}`;
    } else {
        button.textContent = 'Add to Cart';
    }
}

function addToCart() {
    // Get selected toppings
    const toppings = [];
    document.querySelectorAll('#toppings-section input[type="checkbox"]:checked').forEach(checkbox => {
        toppings.push(checkbox.value);
    });
    
    // Get comment
    const comment = document.getElementById('comment-input').value.trim();
    
    // Get pricing and ensure it's valid
    const basePrice = prices[currentConfig.type][currentConfig.size] || 0;
    const sidePrice = sidesPricing[currentConfig.side] || 0;
    const totalPrice = (basePrice + sidePrice) * currentConfig.quantity;
    
    // Create cart item
    const cartItem = {
        id: Date.now(),
        type: currentConfig.type,
        size: currentConfig.size,
        toppings: toppings,
        protein: currentConfig.protein,
        side: currentConfig.side,
        quantity: currentConfig.quantity,
        comment: comment,
        basePrice: basePrice,
        sidePrice: sidePrice,
        totalPrice: totalPrice
    };
    
    cart.push(cartItem);
    updateCartDisplay();
    resetForm();
}

function resetForm() {
    // Reset selections
    document.querySelectorAll('.selected').forEach(el => el.classList.remove('selected'));
    document.querySelectorAll('input[type="checkbox"]').forEach(cb => cb.checked = false);
    document.getElementById('comment-input').value = '';
    document.getElementById('quantity-input').value = 1;
    
    // Hide sections
    ['size-section', 'toppings-section', 'protein-section', 'side-section', 'quantity-section', 'comment-section'].forEach(id => {
        document.getElementById(id).style.display = 'none';
    });
    
    // Reset config
    currentConfig = {
        type: null,
        size: null,
        toppings: [],
        protein: null,
        side: null,
        quantity: 1,
        comment: ''
    };
    
    updateAddToCartButton();
}

function removeFromCart(itemId) {
    cart = cart.filter(item => item.id !== itemId);
    updateCartDisplay();
}

function updateCartDisplay() {
    const cartItems = document.getElementById('cart-items');
    const cartTotal = document.getElementById('cart-total');
    const checkoutBtn = document.getElementById('checkout-btn');
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<div class="empty-cart"><p>Your cart is empty</p><p>Start building your burger!</p></div>';
        cartTotal.textContent = 'Total: R0';
        checkoutBtn.disabled = true;
        return;
    }
    
    let html = '';
    let total = 0;
    
    cart.forEach(item => {
        const burgerName = item.type.replace('_', ' ').toUpperCase();
        const sizeName = item.size.charAt(0).toUpperCase() + item.size.slice(1);
        const proteinName = item.protein.replace('_', ' ').toUpperCase();
        const sideName = sideNames[item.side];
        
        html += `
            <div class="cart-item">
                <div class="cart-item-header">
                    <div class="cart-item-name-section">
                        <button class="remove-item-btn" onclick="removeFromCart(${item.id})">×</button>
                        <div class="cart-item-name">${burgerName} - ${sizeName}</div>
                    </div>
                    <div class="cart-item-price">R${item.totalPrice}</div>
                </div>
                <div class="cart-item-details">
                    Protein: ${proteinName}<br>
                    ${item.side !== 'none' ? `Side: ${sideName}<br>` : ''}
                    Quantity: ${item.quantity}
                    ${item.toppings.length > 0 ? `<br>Toppings: ${item.toppings.map(t => t.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())).join(', ')}` : ''}
                </div>
                ${item.comment ? `<div class="cart-item-comment">"${item.comment}"</div>` : ''}
            </div>
        `;
        total += item.totalPrice;
    });
    
    cartItems.innerHTML = html;
    cartTotal.textContent = `Total: R${total}`;
    checkoutBtn.disabled = false;
}

function generateOrder() {
    if (cart.length === 0) {
        alert('Please add items to your cart before generating an order!');
        return;
    }
    
    // Show delivery options section instead of immediately generating WhatsApp message
    document.getElementById('delivery-section').style.display = 'block';
    document.getElementById('whatsapp-section').style.display = 'none';
    
    // Scroll to delivery section
    document.getElementById('delivery-section').scrollIntoView({ 
        behavior: 'smooth', 
        block: 'center' 
    });
}

function toggleDeliveryFields() {
    const deliveryMethod = document.querySelector('input[name="delivery_method"]:checked').value;
    const addressSection = document.getElementById('delivery-address-section');
    
    if (deliveryMethod === 'delivery') {
        addressSection.style.display = 'block';
    } else {
        addressSection.style.display = 'none';
        // Clear address fields when collection is selected
        document.getElementById('delivery-address').value = '';
        document.getElementById('delivery-notes').value = '';
    }
}

function confirmOrder() {
    const deliveryMethod = document.querySelector('input[name="delivery_method"]:checked').value;
    
    // If delivery is selected, validate address
    if (deliveryMethod === 'delivery') {
        const address = document.getElementById('delivery-address').value.trim();
        if (!address) {
            alert('Please enter a delivery address.');
            document.getElementById('delivery-address').focus();
            return;
        }
    }
    
    // Generate the final WhatsApp message
    createWhatsAppMessage();
    
    // Hide delivery section and show WhatsApp section
    document.getElementById('delivery-section').style.display = 'none';
    document.getElementById('whatsapp-section').style.display = 'block';
    
    // Scroll to WhatsApp section
    document.getElementById('whatsapp-section').scrollIntoView({ 
        behavior: 'smooth', 
        block: 'center' 
    });
}

function createWhatsAppMessage() {
    let orderMessage = "🍔 NEW BURGER ORDER 🍔\n\n";
    let total = 0;
    
    cart.forEach((item, index) => {
        const burgerName = item.type.replace(/_/g, ' ').toUpperCase();
        const sizeName = item.size.charAt(0).toUpperCase() + item.size.slice(1);
        const proteinName = item.protein.replace(/_/g, ' ').toUpperCase();
        
        orderMessage += `${index + 1}. ${burgerName} - ${sizeName} x${item.quantity}\n`;
        orderMessage += `   Protein: ${proteinName}\n`;
        
        if (item.toppings.length > 0) {
            orderMessage += `   Toppings: ${item.toppings.map(t => t.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())).join(', ')}\n`;
        }
        
        if (item.side !== 'none') {
            orderMessage += `   Side: ${sideNames[item.side]}\n`;
        }
        
        if (item.comment) {
            orderMessage += `   Special Instructions: ${item.comment}\n`;
        }
        
        orderMessage += `   Subtotal: R${item.totalPrice}\n\n`;
        total += item.totalPrice;
    });
    
    orderMessage += `SUBTOTAL: R${total}\n`;
    
    // Add delivery information
    const deliveryMethod = document.querySelector('input[name="delivery_method"]:checked').value;
    
    if (deliveryMethod === 'delivery') {
        const address = document.getElementById('delivery-address').value.trim();
        const notes = document.getElementById('delivery-notes').value.trim();
        
        orderMessage += "DELIVERY: R30\n";
        orderMessage += `GRAND TOTAL: R${total + 30}\n\n`;
        orderMessage += "📍 DELIVERY ADDRESS:\n";
        orderMessage += `${address}\n`;
        
        if (notes) {
            orderMessage += `\n📝 DELIVERY NOTES:\n${notes}\n`;
        }
    } else {
        orderMessage += "COLLECTION: R0\n";
        orderMessage += `GRAND TOTAL: R${total}\n\n`;
        orderMessage += "🏪 COLLECTION: Pick up from store\n";
    }
    
    // Show WhatsApp section
    document.getElementById('order-message').textContent = orderMessage;
    
    // Create WhatsApp link - REPLACE WITH YOUR ACTUAL SHOP NUMBER
    const phoneNumber = '27829434327'; // Replace this with your shop's WhatsApp number
    const whatsappUrl = 'https://wa.me/' + phoneNumber + '?text=' + encodeURIComponent(orderMessage);
    document.getElementById('whatsapp-link').href = whatsappUrl;
}

// Event listeners
document.addEventListener('DOMContentLoaded', function() {
    // Update quantity when input changes
    document.getElementById('quantity-input').addEventListener('input', function() {
        currentConfig.quantity = parseInt(this.value) || 1;
        updateAddToCartButton();
    });
    
    // Update config when toppings change
    document.addEventListener('change', function(e) {
        if (e.target.type === 'checkbox') {
            updateAddToCartButton();
        }
    });
});
