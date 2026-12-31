// Shop details, menu items and prices for the step-by-step page.
// The settings are explained in ../README.md.
(function () {
    const sizes = (choices) => ({ id: 'size', label: 'Choose size', type: 'one', choices });

    const toppings = {
        id: 'toppings', label: 'Select your toppings', type: 'many',
        choices: [
            { id: 'extra_cheese', name: 'Extra Cheese' },
            { id: 'jalapeno_cheese', name: 'Jalapeño & Cheese' },
            { id: 'bacon_cheese', name: 'Bacon & Cheese' },
            { id: 'pineapple_cheese', name: 'Pineapple & Cheese' },
            { id: 'bbq_bacon', name: 'BBQ Bacon' },
            { id: 'bacon_guacamole', name: 'Bacon & Guacamole' },
            { id: 'old_school', name: 'Old School' },
            { id: 'bacon_egg', name: 'Bacon & Egg' }
        ]
    };

    const protein = {
        id: 'protein', label: 'Choose protein', type: 'one', default: 'pure_beef',
        choices: [
            { id: 'pure_beef', name: '100% Pure Beef' },
            { id: 'fried_chicken', name: 'Fried Chicken' },
            { id: 'grilled_chicken', name: 'Grilled Chicken' },
            { id: 'portuguese_chicken', name: 'Portuguese Chicken' },
            { id: 'vegetarian', name: 'Vegetarian' }
        ]
    };

    const individualSides = [
        { id: 'regular_chips', name: 'Regular Chips', price: 20 },
        { id: 'medium_chips', name: 'Medium Chips', price: 30 },
        { id: 'large_chips', name: 'Large Chips', price: 40 },
        { id: 'onion_rings', name: 'Onion Rings', price: 30 },
        { id: 'coleslaw_regular', name: 'Regular Coleslaw', price: 20 },
        { id: 'coleslaw_large', name: 'Large Coleslaw', price: 35 }
    ];

    const side = {
        id: 'side', label: 'Make it a meal, or add a side', type: 'one',
        choices: [
            { id: 'none', name: 'No Side', hideInOrder: true },
            { id: 'meal_45', name: 'Meal: Chips & Onion Strings', price: 45 },
            { id: 'meal_60', name: 'Meal: Chips, Onion Strings + Soda', price: 60 },
            { id: 'meal_80', name: 'Meal: Chips, Onion Strings + Milk Shake', price: 80 },
            { id: 'meal_99', name: 'Meal: Chips, Onion Strings + Fancy Milk Shake', price: 99 },
            ...individualSides
        ]
    };

    const names = (list) => list.map((name) => ({ id: name, name }));
    const drinks = [
        { id: 'soda', label: 'Choose your soda', type: 'one', showIf: { group: 'side', in: ['meal_60'] },
          choices: names(['Coke', 'Coke Zero', 'Fanta', 'Sprite', 'Cream Soda', 'Still Water', 'Sparkling Water']) },
        { id: 'milkshake', label: 'Choose your milk shake', type: 'one', showIf: { group: 'side', in: ['meal_80'] },
          choices: names(['Chocolate', 'Strawberry', 'Vanilla', 'Lime', 'Bubblegum', 'Cookies & Cream', 'Salted Caramel']) },
        { id: 'fancy_shake', label: 'Choose your fancy milk shake', type: 'one', showIf: { group: 'side', in: ['meal_99'] },
          choices: names(['Bar-One', 'Oreo', 'Milo', 'Peanut Butter', 'Fudge', 'Coffee']) }
    ];

    const extraSides = {
        id: 'extra_sides', label: 'Add extra sides', type: 'many',
        showIf: { group: 'side', in: ['meal_45', 'meal_60', 'meal_80', 'meal_99'] },
        choices: individualSides
    };

    const rest = [protein, side, ...drinks, extraSides];
    const regular = (a, b, c) => sizes([
        { id: 'single', name: 'Single', price: a }, { id: 'double', name: 'Double', price: b }, { id: 'triple', name: 'Triple', price: c }
    ]);
    const bigOne = (a, b) => sizes([{ id: 'max', name: 'Max', price: a }, { id: 'ultra', name: 'Ultra', price: b }]);

    window.SHOP = {
        name: 'Burger Builder', // Working name: change it here and the whole page follows.
        tagline: 'Build your burger, step by step',
        notice: 'This is a demo. Orders are not going to a real shop.',
        whatsapp: '', // Empty: WhatsApp asks the customer who to send the order to.
        currency: 'R',
        orderTypes: [
            { id: 'collection', name: 'Collection', note: 'Pick up from store' },
            { id: 'delivery', name: 'Delivery', fee: 30, fields: [
                { id: 'address', label: 'Street address', required: true, autocomplete: 'street-address' },
                { id: 'suburb', label: 'Suburb', required: true, autocomplete: 'address-level2' },
                { id: 'notes', label: 'Unit, gate code or directions', messageLabel: 'Directions' }
            ] }
        ],
        specials: [
            { name: 'Two for Tuesday', description: '2 single Originals', price: '99', days: 'Tue' },
            { name: 'Lunch Combo', description: 'Single Original, regular chips and a soda', price: '89', days: 'Mon to Fri', choices: 'Coke, Coke Zero, Fanta, Sprite' }
        ],
        menu: [
            { category: 'Burgers', items: [
                { id: 'original', name: 'The Original', desc: 'Our signature classic burger', icon: '🍔',
                  options: [regular(60, 85, 110), ...rest] },
                { id: 'loaded', name: 'The Loaded', desc: 'The Original with your favourite toppings', icon: '🍔',
                  options: [regular(75, 99, 125), toppings, ...rest] },
                { id: 'big_one', name: 'The Big One', desc: 'Our premium jumbo burger', icon: '🍔',
                  options: [bigOne(85, 135), ...rest] },
                { id: 'big_one_loaded', name: 'The Big One Loaded', desc: 'The Big One with your favourite toppings', icon: '🍔',
                  options: [bigOne(99, 149), toppings, ...rest] }
            ] }
        ]
    };
})();
