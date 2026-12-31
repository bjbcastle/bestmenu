// Sample Asian restaurant. The shop, dishes and prices are made up for the demo.
(function () {
    const base = { id: 'base', label: 'Rice or noodles', type: 'one', choices: [
        { id: 'rice', name: 'Rice' }, { id: 'noodles', name: 'Noodles' }
    ] };
    const spice = { id: 'spice', label: 'How spicy?', type: 'one', default: 'medium', choices: [
        { id: 'mild', name: 'Mild' }, { id: 'medium', name: 'Medium' }, { id: 'hot', name: 'Hot' }
    ] };
    const extras = { id: 'extras', label: 'Extras', type: 'many', choices: [
        { id: 'egg', name: 'Fried Egg', price: 12 },
        { id: 'veg', name: 'Extra Vegetables', price: 18 },
        { id: 'chilli_oil', name: 'Crispy Chilli Oil', price: 10 }
    ] };
    const pieces = (three, six) => ({ id: 'pieces', label: 'How many pieces?', type: 'one', choices: [
        { id: '3', name: '3 pieces', price: three }, { id: '6', name: '6 pieces', price: six }
    ] });

    window.SHOP = {
        name: 'Demo Asian Kitchen',
        tagline: 'Dim sum, noodles and rice bowls',
        notice: 'This is a demo. The shop, dishes and prices are made up.',
        whatsapp: '', // Empty: WhatsApp asks the customer who to send the order to.
        currency: 'R',
        theme: { main: '#0f5c4d', accent: '#f2b84b' },
        orderTypes: [
            { id: 'eat_in', name: 'Eat in', note: 'Enjoy it here with us' },
            { id: 'collection', name: 'Collection', note: 'Pick up from us' },
            { id: 'delivery', name: 'Delivery', fee: 35, fields: [
                { id: 'address', label: 'Street address', required: true, autocomplete: 'street-address' },
                { id: 'suburb', label: 'Suburb', required: true, autocomplete: 'address-level2' },
                { id: 'notes', label: 'Unit, gate code or directions', messageLabel: 'Directions' }
            ] }
        ],
        // Used until the shop has its own sheet. See "Specials" in README.md.
        specials: [
            { name: 'Crispy Spring Rolls', description: '3 pieces', price: '35', choices: 'Vegetable, Chicken +5, Prawn +15' },
            { name: 'Sweet & Sour Special', description: 'Pork or chicken, with rice or noodles', price: '89', days: 'Mon to Fri', choices: 'Pork, Chicken; Rice, Noodles' },
            { name: 'Stir-Fry Weekend', description: 'With rice', price: '89', days: 'Weekends', choices: 'Chicken, Pork', deal: 'Buy 5 get 1 free' }
        ],
        menu: [
            { category: 'Dim sum', items: [
                { id: 'chicken_dumplings', name: 'Chicken Dumplings', desc: 'Steamed, with soy and ginger', icon: '🥟', options: [pieces(45, 80)] },
                { id: 'veg_spring_rolls', name: 'Vegetable Spring Rolls', desc: 'Crisp, with sweet chilli', icon: '🥢', options: [pieces(35, 60)] }
            ] },
            { category: 'Rice and noodles', items: [
                { id: 'kung_pao', name: 'Kung Pao Chicken', desc: 'Peanuts, peppers and chilli', icon: '🍛', price: 110, options: [base, spice, extras] },
                { id: 'sweet_sour', name: 'Sweet & Sour Pork', desc: 'Pineapple and peppers', icon: '🍚', price: 115, options: [base, extras] },
                { id: 'beef_noodle_soup', name: 'Beef Noodle Soup', desc: 'Slow-cooked beef in broth', icon: '🍜', price: 120, options: [extras] }
            ] },
            { category: 'Drinks', items: [
                { id: 'iced_tea', name: 'Lemon Iced Tea', icon: '🧋', price: 30 },
                { id: 'green_tea', name: 'Pot of Green Tea', icon: '🍵', price: 25 }
            ] }
        ]
    };
})();
