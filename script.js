// Burger Order System JavaScript Functions

function changeQuantity(type, change) {
    var input = document.getElementById(type + '_quantity');
    var value = parseInt(input.value) + change;
    if (value < 0) value = 0;
    input.value = value;
    updateTotal();
}

function updateTotal() {
    var total = 0;
    var orderDetails = '';
    
    // Calculate BEST Plain burger total
    var bestPlainQuantity = parseInt(document.getElementById('best_plain_quantity').value) || 0;
    var bestPlainSize = document.querySelector('input[name="best_plain_size"]:checked');
    if (bestPlainSize && bestPlainQuantity > 0) {
        var price = parseInt(bestPlainSize.dataset.price);
        var subtotal = price * bestPlainQuantity;
        total += subtotal;
        orderDetails += 'BEST Plain ' + bestPlainSize.value.toUpperCase() + ' x' + bestPlainQuantity + ' = R' + subtotal + '<br>';
    }
    
    // Calculate BEST Topped burger total
    var bestToppedQuantity = parseInt(document.getElementById('best_topped_quantity').value) || 0;
    var bestToppedSize = document.querySelector('input[name="best_topped_size"]:checked');
    if (bestToppedSize && bestToppedQuantity > 0) {
        var price = parseInt(bestToppedSize.dataset.price);
        var subtotal = price * bestToppedQuantity;
        total += subtotal;
        orderDetails += 'BEST With Toppings ' + bestToppedSize.value.toUpperCase() + ' x' + bestToppedQuantity + ' = R' + subtotal + '<br>';
        
        // Show selected toppings
        var bestToppings = document.querySelectorAll('input[name="best_toppings"]:checked');
        if (bestToppings.length > 0) {
            orderDetails += '&nbsp;&nbsp;&nbsp;&nbsp;Toppings: ';
            var toppingNames = [];
            for (var i = 0; i < bestToppings.length; i++) {
                toppingNames.push(bestToppings[i].value.replace('_', ' '));
            }
            orderDetails += toppingNames.join(', ') + '<br>';
        }
    }
    
    // Calculate MAKULU Plain burger total
    var makuluPlainQuantity = parseInt(document.getElementById('makulu_plain_quantity').value) || 0;
    var makuluPlainSize = document.querySelector('input[name="makulu_plain_size"]:checked');
    if (makuluPlainSize && makuluPlainQuantity > 0) {
        var price = parseInt(makuluPlainSize.dataset.price);
        var subtotal = price * makuluPlainQuantity;
        total += subtotal;
        orderDetails += 'MAKULU Plain ' + makuluPlainSize.value.toUpperCase() + ' x' + makuluPlainQuantity + ' = R' + subtotal + '<br>';
    }
    
    // Calculate MAKULU Topped burger total
    var makuluToppedQuantity = parseInt(document.getElementById('makulu_topped_quantity').value) || 0;
    var makuluToppedSize = document.querySelector('input[name="makulu_topped_size"]:checked');
    if (makuluToppedSize && makuluToppedQuantity > 0) {
        var price = parseInt(makuluToppedSize.dataset.price);
        var subtotal = price * makuluToppedQuantity;
        total += subtotal;
        orderDetails += 'MAKULU With Toppings ' + makuluToppedSize.value.toUpperCase() + ' x' + makuluToppedQuantity + ' = R' + subtotal + '<br>';
        
        // Show selected toppings
        var makuluToppings = document.querySelectorAll('input[name="makulu_toppings"]:checked');
        if (makuluToppings.length > 0) {
            orderDetails += '&nbsp;&nbsp;&nbsp;&nbsp;Toppings: ';
            var toppingNames = [];
            for (var i = 0; i < makuluToppings.length; i++) {
                toppingNames.push(makuluToppings[i].value.replace('_', ' '));
            }
            orderDetails += toppingNames.join(', ') + '<br>';
        }
    }
    
    // Add meal cost
    var meal = document.querySelector('input[name="meal"]:checked');
    if (meal && meal.dataset.price) {
        var totalBurgers = bestPlainQuantity + bestToppedQuantity + makuluPlainQuantity + makuluToppedQuantity;
        if (totalBurgers > 0) {
            var mealPrice = parseInt(meal.dataset.price) * totalBurgers;
            total += mealPrice;
            orderDetails += 'Meal upgrade x' + totalBurgers + ' = R' + mealPrice + '<br>';
        }
    }
    
    // Update display
    document.getElementById('total').textContent = 'Total: R' + total;
    document.getElementById('order-details').innerHTML = orderDetails || 'Your order will appear here...';
}

function generateOrder() {
    var orderMessage = "🍔 NEW BURGER ORDER 🍔\n\n";
    var hasItems = false;
    
    // BEST Plain burger
    var bestPlainQuantity = parseInt(document.getElementById('best_plain_quantity').value) || 0;
    var bestPlainSize = document.querySelector('input[name="best_plain_size"]:checked');
    if (bestPlainSize && bestPlainQuantity > 0) {
        var price = parseInt(bestPlainSize.dataset.price);
        orderMessage += 'BEST Burger (Plain) - ' + bestPlainSize.value.toUpperCase() + ' x' + bestPlainQuantity + ' = R' + (price * bestPlainQuantity) + '\n';
        hasItems = true;
    }
    
    // BEST Topped burger
    var bestToppedQuantity = parseInt(document.getElementById('best_topped_quantity').value) || 0;
    var bestToppedSize = document.querySelector('input[name="best_topped_size"]:checked');
    if (bestToppedSize && bestToppedQuantity > 0) {
        var price = parseInt(bestToppedSize.dataset.price);
        orderMessage += 'BEST Burger (With Toppings) - ' + bestToppedSize.value.toUpperCase() + ' x' + bestToppedQuantity + ' = R' + (price * bestToppedQuantity) + '\n';
        
        var bestToppings = document.querySelectorAll('input[name="best_toppings"]:checked');
        if (bestToppings.length > 0) {
            orderMessage += "   Toppings: ";
            var toppingNames = [];
            for (var i = 0; i < bestToppings.length; i++) {
                toppingNames.push(bestToppings[i].value.replace('_', ' ').toUpperCase());
            }
            orderMessage += toppingNames.join(', ') + '\n';
        }
        hasItems = true;
    }
    
    // MAKULU Plain burger
    var makuluPlainQuantity = parseInt(document.getElementById('makulu_plain_quantity').value) || 0;
    var makuluPlainSize = document.querySelector('input[name="makulu_plain_size"]:checked');
    if (makuluPlainSize && makuluPlainQuantity > 0) {
        var price = parseInt(makuluPlainSize.dataset.price);
        orderMessage += 'MAKULU Burger (Plain) - ' + makuluPlainSize.value.toUpperCase() + ' x' + makuluPlainQuantity + ' = R' + (price * makuluPlainQuantity) + '\n';
        hasItems = true;
    }
    
    // MAKULU Topped burger
    var makuluToppedQuantity = parseInt(document.getElementById('makulu_topped_quantity').value) || 0;
    var makuluToppedSize = document.querySelector('input[name="makulu_topped_size"]:checked');
    if (makuluToppedSize && makuluToppedQuantity > 0) {
        var price = parseInt(makuluToppedSize.dataset.price);
        orderMessage += 'MAKULU Burger (With Toppings) - ' + makuluToppedSize.value.toUpperCase() + ' x' + makuluToppedQuantity + ' = R' + (price * makuluToppedQuantity) + '\n';
        
        var makuluToppings = document.querySelectorAll('input[name="makulu_toppings"]:checked');
        if (makuluToppings.length > 0) {
            orderMessage += "   Toppings: ";
            var toppingNames = [];
            for (var i = 0; i < makuluToppings.length; i++) {
                toppingNames.push(makuluToppings[i].value.replace('_', ' ').toUpperCase());
            }
            orderMessage += toppingNames.join(', ') + '\n';
        }
        hasItems = true;
    }
    
    if (!hasItems) {
        alert('Please select at least one burger to order!');
        return;
    }
    
    // Add protein choice
    var protein = document.querySelector('input[name="protein"]:checked');
    if (protein) {
        orderMessage += '\nProtein: ' + protein.value.replace('_', ' ').toUpperCase() + '\n';
    }
    
    // Add meal
    var meal = document.querySelector('input[name="meal"]:checked');
    if (meal && meal.value !== 'none') {
        var totalBurgers = bestPlainQuantity + bestToppedQuantity + makuluPlainQuantity + makuluToppedQuantity;
        if (totalBurgers > 0) {
            var mealPrice = parseInt(meal.dataset.price) * totalBurgers;
            orderMessage += '\nMeal: ' + meal.value.replace(/_/g, ' ').toUpperCase() + ' = R' + mealPrice + '\n';
        }
    }
    
    // Add total
    var total = document.getElementById('total').textContent;
    orderMessage += '\n' + total + '\n';
    orderMessage += "\nDelivery: R30\n";
    orderMessage += 'GRAND TOTAL: R' + (parseInt(total.split('R')[1]) + 30);
    
    // Show WhatsApp section
    document.getElementById('order-message').textContent = orderMessage;
    document.getElementById('whatsapp-section').style.display = 'block';
    
    // Create WhatsApp link - REPLACE WITH YOUR ACTUAL SHOP NUMBER
    var phoneNumber = '27123456789'; // Replace this with your shop's WhatsApp number
    var whatsappUrl = 'https://wa.me/' + phoneNumber + '?text=' + encodeURIComponent(orderMessage);
    document.getElementById('whatsapp-link').href = whatsappUrl;
}

// Add event listeners when page loads
document.addEventListener('DOMContentLoaded', function() {
    // Add event listeners to update total when selections change
    document.addEventListener('change', updateTotal);
    document.addEventListener('input', updateTotal);
    
    // Initialize total on page load
    updateTotal();
});