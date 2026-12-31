// Global state
let cart = [];
let currentConfig = {
    type: null,
    size: null,
    toppings: [],
    protein: null,
    side: null,
    drink: null,
    additionalSides: [],
    quantity: 1,
    comment: ''
};

// Current step tracking
let currentStep = 1;
const totalSteps = 6;

// Pricing data
const prices = {
    best_classic: { single: 60, double: 85, triple: 110 },
    best_topped: { single: 75, double: 99, triple: 125 },
    makulu_classic: { max: 85, ultra: 135 },
    makulu_topped: { max: 99, ultra: 149 }
};

const sidesPricing = {
    none: 0,
    meal_45: 45, meal_60: 60, meal_80: 80, meal_99: 99,
    regular_chips: 20, medium_chips: 30, large_chips: 40,
    onion_rings: 30, coleslaw_regular: 20, coleslaw_large: 35
};

const sideNames = {
    none: "No Side",
    meal_45: "Chips & Onion Strings", meal_60: "Chips, Onion Strings + Soda",
    meal_80: "Chips, Onion Strings + Milkshake", meal_99: "Chips, Onion Strings + Gourmet Shake",
    regular_chips: "Regular Chips", medium_chips: "Medium Chips", large_chips: "Large Chips",
    onion_rings: "Onion Rings", coleslaw_regular: "Regular Coleslaw", coleslaw_large: "Large Coleslaw"
};

const drinkOptions = {
    soda: ['Coke', 'Coke Zero', 'Fanta', 'Sprite', 'Cream Soda', 'Still Water', 'Sparkling Water'],
    milkshake: ['Chocolate', 'Strawberry', 'Vanilla', 'Lime', 'Bubblegum', 'Cookies & Cream', 'Salted Caramel'],
    gourmet: ['Bar-One', 'Oreo', 'Milo', 'Peanut Butter', 'Fudge', 'Coffee']
};

// Progress tracking functions
function updateVerticalProgress() {
    const verticalProgressFill = document.getElementById('vertical-progress-fill');
    const verticalProgressContainer = document.getElementById('vertical-progress');
    const bottomAddToCartBtn = document.getElementById('bottom-add-to-cart');
    
    const percentage = (currentStep / totalSteps) * 100;
    verticalProgressFill.style.height = percentage + '%';
    
    // Check if order is complete
    const needsDrink = ['meal_60', 'meal_80', 'meal_99'].includes(currentConfig.side);
    const isComplete = currentConfig.type && 
                      currentConfig.size && 
                      currentConfig.protein && 
                      currentConfig.side !== null && 
                      (!needsDrink || currentConfig.drink);
    
    if (isComplete && currentStep === totalSteps) {
        // Calculate total price for button text
        const basePrice = prices[currentConfig.type][currentConfig.size] || 0;
        const sidePrice = sidesPricing[currentConfig.side] || 0;
        let additionalSidesPrice = 0;
        currentConfig.additionalSides.forEach(additionalSide => {
            additionalSidesPrice += sidesPricing[additionalSide] || 0;
        });
        const totalPrice = (basePrice + sidePrice + additionalSidesPrice) * currentConfig.quantity;
        
        // Hide vertical progress and show bottom button
        verticalProgressContainer.classList.add('complete');
        bottomAddToCartBtn.textContent = `Add to Cart - R${totalPrice}`;
        bottomAddToCartBtn.classList.add('show');
    } else {
        // Show vertical progress and hide bottom button
        verticalProgressContainer.classList.remove('complete');
        bottomAddToCartBtn.classList.remove('show');
    }
}

function handleAddToCart() {
    // Add to cart
    addToCart();
    
    // Scroll to top after adding
    setTimeout(() => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
        
        // Hide the button after adding to cart
        const bottomAddToCartBtn = document.getElementById('bottom-add-to-cart');
        bottomAddToCartBtn.classList.remove('show');
    }, 500);
}

function activateStep(stepNumber) {
    currentStep = stepNumber;
    updateVerticalProgress();
    
    // Update section states (keeping existing logic but removing old progress bar updates)
    document.querySelectorAll('.config-section').forEach((section, index) => {
        section.classList.remove('active', 'completed');
        const stepNum = index + 1;
        
        if (stepNum < currentStep) {
            section.classList.add('completed');
            const stepNumber = section.querySelector('.step-number');
            if (stepNumber) stepNumber.classList.add('completed');
        } else if (stepNum === currentStep) {
            section.classList.add('active');
        }
    });
}

function scrollToActiveSection() {
    const activeSection = document.querySelector('.config-section.active');
    if (activeSection) {
        activeSection.scrollIntoView({ 
            behavior: 'smooth', 
            block: 'center' 
        });
    }
}

function selectBurgerType(type, element) {
    document.querySelectorAll('.burger-type-card').forEach(card => {
        card.classList.remove('selected');
    });
    
    element.classList.add('selected');
    currentConfig.type = type;
    
    showSizeOptions(type);
    activateStep(2);
    setTimeout(scrollToActiveSection, 300);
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
        button.onclick = () => selectSize(size, button);
        button.innerHTML = `${size.charAt(0).toUpperCase() + size.slice(1)}<br><small>R${price}</small>`;
        sizeOptions.appendChild(button);
    });
    
    sizeSection.style.display = 'block';
}

function selectSize(size, element) {
    document.querySelectorAll('#size-options .option-btn').forEach(btn => {
        btn.classList.remove('selected');
    });
    element.classList.add('selected');
    currentConfig.size = size;
    
    showNextSections();
    updateAddToCartButton();
}

function showNextSections() {
    // Show toppings section only for topped burgers
    const toppingsSection = document.getElementById('toppings-section');
    if (currentConfig.type && currentConfig.type.includes('topped')) {
        toppingsSection.style.display = 'block';
        activateStep(3);
    } else {
        toppingsSection.style.display = 'none';
        currentConfig.toppings = [];
        activateStep(4);
        // Don't auto-select protein anymore - let users see the step
    }
    
    // Show other sections
    document.getElementById('protein-section').style.display = 'block';
    document.getElementById('side-section').style.display = 'block';
    document.getElementById('quantity-section').style.display = 'block';
    document.getElementById('comment-section').style.display = 'block';
    
    setTimeout(scrollToActiveSection, 300);
}

// Remove the selectDefaultProtein function since we're not auto-selecting anymore

function selectProtein(protein, element) {
    document.querySelectorAll('#protein-section .option-btn').forEach(btn => {
        btn.classList.remove('selected');
    });
    element.classList.add('selected');
    currentConfig.protein = protein;
    
    activateStep(5);
    setTimeout(scrollToActiveSection, 300);
    updateVerticalProgress(); // Update the vertical progress
}

function selectSide(side, element) {
    document.querySelectorAll('.side-option-btn').forEach(btn => {
        btn.classList.remove('selected');
    });
    element.classList.add('selected');
    currentConfig.side = side;
    
    // Show/hide individual sides based on meal selection
    const individualSides = document.getElementById('individual-sides');
    const mealDeals = document.getElementById('meal-deals');
    
    if (side.startsWith('meal_')) {
        individualSides.classList.add('hidden');
        mealDeals.classList.add('active');
    } else {
        individualSides.classList.remove('hidden');
        mealDeals.classList.remove('active');
    }
    
    // Show drink selection if needed
    const drinkSection = document.getElementById('drink-selection');
    const drinkTitle = document.getElementById('drink-title');
    
    if (side === 'meal_60') {
        drinkTitle.textContent = 'Choose Your Soda';
        showDrinkOptions('soda');
        drinkSection.style.display = 'block';
    } else if (side === 'meal_80') {
        drinkTitle.textContent = 'Choose Your Milkshake';
        showDrinkOptions('milkshake');
        drinkSection.style.display = 'block';
    } else if (side === 'meal_99') {
        drinkTitle.textContent = 'Choose Your Gourmet Shake';
        showDrinkOptions('gourmet');
        drinkSection.style.display = 'block';
    } else {
        drinkSection.style.display = 'none';
        currentConfig.drink = null;
        activateStep(6);
        setTimeout(scrollToActiveSection, 300);
    }

    // Show additional sides section if a meal is selected
    const additionalSidesSection = document.getElementById('additional-sides-section');
    if (side.startsWith('meal_')) {
        additionalSidesSection.style.display = 'block';
    } else {
        additionalSidesSection.style.display = 'none';
        currentConfig.additionalSides = [];
        document.querySelectorAll('.additional-side-checkbox').forEach(cb => cb.checked = false);
    }
    
    updateVerticalProgress(); // Update the vertical progress
}

function showDrinkOptions(drinkType) {
    const drinkOptionsContainer = document.getElementById('drink-options');
    const drinks = drinkOptions[drinkType];
    
    drinkOptionsContainer.innerHTML = '';
    drinks.forEach(drink => {
        const button = document.createElement('div');
        button.className = 'drink-option-btn';
        button.onclick = () => selectDrink(drink, button);
        button.textContent = drink;
        drinkOptionsContainer.appendChild(button);
    });
}

function selectDrink(drink, element) {
    document.querySelectorAll('.drink-option-btn').forEach(btn => {
        btn.classList.remove('selected');
    });
    element.classList.add('selected');
    currentConfig.drink = drink;
    
    activateStep(6);
    setTimeout(scrollToActiveSection, 300);
    updateVerticalProgress(); // Update the vertical progress
}

function changeQuantity(change) {
    const input = document.getElementById('quantity-input');
    let value = parseInt(input.value) + change;
    if (value < 1) value = 1;
    input.value = value;
    currentConfig.quantity = value;
    updateVerticalProgress(); // Update the vertical progress instead of old button
}

// Remove the old updateAddToCartButton function since we're using vertical progress now

function addToCart() {
    const button = document.getElementById('add-to-cart-btn');
    const originalText = button.textContent;
    button.textContent = 'Adding...';
    button.disabled = true;
    
    setTimeout(() => {
        try {
            const errors = validateOrder();
            if (errors.length > 0) {
                alert('Please complete your order:\n' + errors.join('\n'));
                button.textContent = originalText;
                button.disabled = false;
                return;
            }

            // Get selected toppings
            const toppings = [];
            document.querySelectorAll('#toppings-section input[type="checkbox"]:checked').forEach(checkbox => {
                toppings.push(checkbox.value);
            });

            // Get selected additional sides
            const additionalSides = [];
            document.querySelectorAll('.additional-side-checkbox:checked').forEach(checkbox => {
                additionalSides.push(checkbox.value);
            });
            
            const comment = document.getElementById('comment-input').value.trim();
            
            const basePrice = prices[currentConfig.type][currentConfig.size] || 0;
            const sidePrice = sidesPricing[currentConfig.side] || 0;
            
            let additionalSidesPrice = 0;
            additionalSides.forEach(additionalSide => {
                additionalSidesPrice += sidesPricing[additionalSide] || 0;
            });
            
            const totalPrice = (basePrice + sidePrice + additionalSidesPrice) * currentConfig.quantity;
            
            const cartItem = {
                id: Date.now(),
                type: currentConfig.type,
                size: currentConfig.size,
                toppings: toppings,
                protein: currentConfig.protein,
                side: currentConfig.side,
                drink: currentConfig.drink,
                additionalSides: additionalSides,
                quantity: currentConfig.quantity,
                comment: comment,
                basePrice: basePrice,
                sidePrice: sidePrice,
                additionalSidesPrice: additionalSidesPrice,
                totalPrice: totalPrice
            };
            
            cart.push(cartItem);
            updateCartDisplay();
            resetForm();
            
        } catch (error) {
            console.error('Error adding to cart:', error);
            alert('There was an error adding your item to the cart. Please try again.');
            button.textContent = originalText;
            button.disabled = false;
        }
    }, 300);
}

function validateOrder() {
    const errors = [];
    
    if (!currentConfig.type) errors.push('Please select a burger type');
    if (!currentConfig.size) errors.push('Please select a size');
    if (!currentConfig.protein) errors.push('Please select a protein');
    if (currentConfig.side === null) errors.push('Please select a side option');
    
    const needsDrink = ['meal_60', 'meal_80', 'meal_99'].includes(currentConfig.side);
    if (needsDrink && !currentConfig.drink) {
        errors.push('Please select a drink for your meal');
    }
    
    return errors;
}

function resetForm() {
    // Reset selections
    document.querySelectorAll('.selected').forEach(el => el.classList.remove('selected'));
    document.querySelectorAll('input[type="checkbox"]').forEach(cb => cb.checked = false);
    document.getElementById('comment-input').value = '';
    document.getElementById('quantity-input').value = 1;
    
    // Hide sections
    ['size-section', 'toppings-section', 'protein-section', 'side-section', 'drink-selection', 'additional-sides-section', 'quantity-section', 'comment-section'].forEach(id => {
        const element = document.getElementById(id);
        if (element) element.style.display = 'none';
    });
    
    // Show individual sides again
    const individualSides = document.getElementById('individual-sides');
    const mealDeals = document.getElementById('meal-deals');
    individualSides.classList.remove('hidden');
    mealDeals.classList.remove('active');
    
    // Reset config
    currentConfig = {
        type: null,
        size: null,
        toppings: [],
        protein: 'pure_beef', // Pre-select beef again
        side: null,
        drink: null,
        additionalSides: [],
        quantity: 1,
        comment: ''
    };
    
    // Reset progress
    currentStep = 1;
    updateVerticalProgress();
    activateStep(1);
    
    // Pre-select beef button again
    setTimeout(() => {
        const beefButton = document.querySelector('[onclick*="pure_beef"]');
        if (beefButton) {
            beefButton.classList.add('selected');
        }
    }, 100);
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
        const burgerName = item.type.replace(/_/g, ' ').toUpperCase();
        const sizeName = item.size.charAt(0).toUpperCase() + item.size.slice(1);
        const proteinName = item.protein.replace(/_/g, ' ').toUpperCase();
        const sideName = sideNames[item.side];
        
        html += `
            <div class="cart-item">
                <div class="cart-item-header">
                    <div class="cart-item-name-section">
                        <button class="remove-item-btn" onclick="removeFromCart(${item.id})" aria-label="Remove item">×</button>
                        <div class="cart-item-name">${burgerName} - ${sizeName}</div>
                    </div>
                    <div class="cart-item-price">R${item.totalPrice}</div>
                </div>
                <div class="cart-item-details">
                    Protein: ${proteinName}<br>
                    ${item.side !== 'none' ? `Side: ${sideName}<br>` : ''}
                    ${item.drink ? `Drink: ${item.drink}<br>` : ''}
                    ${item.additionalSides && item.additionalSides.length > 0 ? `Additional Sides: ${item.additionalSides.map(s => sideNames[s]).join(', ')}<br>` : ''}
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
    
    document.getElementById('delivery-section').style.display = 'block';
    document.getElementById('whatsapp-section').style.display = 'none';
    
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
        document.getElementById('delivery-address').value = '';
        document.getElementById('delivery-notes').value = '';
    }
}

function confirmOrder() {
    const deliveryMethod = document.querySelector('input[name="delivery_method"]:checked').value;
    
    if (deliveryMethod === 'delivery') {
        const address = document.getElementById('delivery-address').value.trim();
        if (!address) {
            alert('Please enter a delivery address.');
            document.getElementById('delivery-address').focus();
            return;
        }
    }
    
    createWhatsAppMessage();
    
    document.getElementById('delivery-section').style.display = 'none';
    document.getElementById('whatsapp-section').style.display = 'block';
    
    document.getElementById('whatsapp-section').scrollIntoView({ 
        behavior: 'smooth', 
        block: 'center' 
    });
}

function createWhatsAppMessage() {
    try {
        if (cart.length === 0) {
            throw new Error('Cart is empty');
        }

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
                if (item.drink) {
                    orderMessage += `   Drink: ${item.drink}\n`;
                }
            }

            if (item.additionalSides && item.additionalSides.length > 0) {
                orderMessage += `   Additional Sides: ${item.additionalSides.map(s => sideNames[s]).join(', ')}\n`;
            }
            
            if (item.comment) {
                orderMessage += `   Special Instructions: ${item.comment}\n`;
            }
            
            orderMessage += `   Subtotal: R${item.totalPrice}\n\n`;
            total += item.totalPrice;
        });
        
        orderMessage += `SUBTOTAL: R${total}\n`;
        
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
        
        document.getElementById('order-message').textContent = orderMessage;
        
        // Replace with your actual shop's WhatsApp number
        const phoneNumber = '27829434327';
        const whatsappUrl = 'https://wa.me/' + phoneNumber + '?text=' + encodeURIComponent(orderMessage);
        document.getElementById('whatsapp-link').href = whatsappUrl;
        
    } catch (error) {
        console.error('Error creating WhatsApp message:', error);
        alert('There was an error creating your order. Please try again.');
        return;
    }
}

// Event listeners
document.addEventListener('DOMContentLoaded', function() {
    // Initialize progress
    updateVerticalProgress();
    
    // Pre-select 100% Pure Beef but don't auto-advance
    currentConfig.protein = 'pure_beef';
    const beefButton = document.querySelector('[onclick*="pure_beef"]');
    if (beefButton) {
        beefButton.classList.add('selected');
    }
    
    document.getElementById('quantity-input').addEventListener('input', function() {
        currentConfig.quantity = parseInt(this.value) || 1;
        updateVerticalProgress();
    });
    
    // Handle toppings changes
    document.addEventListener('change', function(e) {
        if (e.target.type === 'checkbox') {
            if (e.target.classList.contains('additional-side-checkbox')) {
                const additionalSides = [];
                document.querySelectorAll('.additional-side-checkbox:checked').forEach(cb => {
                    additionalSides.push(cb.value);
                });
                currentConfig.additionalSides = additionalSides;
            } else if (e.target.closest('#toppings-section')) {
                // Auto-advance when toppings are selected/deselected
                setTimeout(() => {
                    if (currentStep === 3) {
                        activateStep(4);
                        setTimeout(scrollToActiveSection, 300);
                    }
                }, 500);
            }
            updateVerticalProgress();
        }
    });
});
