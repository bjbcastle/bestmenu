// Run with: node --test
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const Order = require('../order.js');

const folder = path.join(__dirname, '../shops');
const shops = {};
const files = fs.readdirSync(folder).map((file) => path.join(folder, file));
files.push(path.join(__dirname, '../fastfood/menu.js'));
files.forEach((file) => {
    global.window = {};
    require(file);
    shops[path.basename(file, '.js')] = global.window.SHOP;
    delete global.window;
});
const find = (shop, id) => shops[shop].menu.flatMap((s) => s.items).find((i) => i.id === id);

test('every shop file is well formed', () => {
    Object.entries(shops).forEach(([name, shop]) => {
        assert.ok(shop.name && shop.currency && shop.orderTypes.length, name);
        const items = shop.menu.flatMap((s) => s.items);
        assert.equal(new Set(items.map((i) => i.id)).size, items.length, `${name}: item ids repeat`);
        items.forEach((item) => {
            assert.ok(Order.fromPrice(item) > 0, `${name}: ${item.name} has no price`);
            const groups = item.options || [];
            assert.equal(new Set(groups.map((g) => g.id)).size, groups.length, `${item.name}: option ids repeat`);
            groups.forEach((g) => {
                assert.ok(['one', 'many'].includes(g.type), `${item.name}: ${g.id} type`);
                const ids = g.choices.map((c) => c.id);
                assert.equal(new Set(ids).size, ids.length, `${item.name}: ${g.id} choice ids repeat`);
                if (g.default) assert.ok(ids.includes(g.default), `${item.name}: ${g.id} default`);
                if (g.showIf) {
                    const parent = groups.find((other) => other.id === g.showIf.group);
                    g.showIf.in.forEach((id) => assert.ok(parent.choices.some((c) => c.id === id), `${item.name}: ${g.id} showIf`));
                }
            });
        });
    });
});

test('burger with meal, drink and extra side is priced correctly', () => {
    const item = find('best-burger', 'best_topped');
    const selection = { size: ['double'], toppings: ['old_school'], protein: ['pure_beef'], side: ['meal_60'], soda: ['Coke'], extra_sides: ['onion_rings'] };
    assert.deepEqual(Order.missingGroups(item, selection), []);
    assert.equal(Order.unitPrice(item, selection), 99 + 60 + 30);
});

test('a size from another burger is dropped and asked for again', () => {
    const item = find('best-burger', 'makulu_classic');
    const selection = Order.cleanSelection(item, { size: ['single'], protein: ['pure_beef'], side: ['none'] });
    assert.deepEqual(Order.missingGroups(item, selection).map((g) => g.id), ['size']);
});

test('changing the meal drops the old drink and asks for a new one', () => {
    const item = find('best-burger', 'best_classic');
    const selection = Order.cleanSelection(item, { size: ['single'], protein: ['pure_beef'], side: ['meal_99'], soda: ['Coke'] });
    assert.equal(selection.soda, undefined);
    assert.deepEqual(Order.missingGroups(item, selection).map((g) => g.id), ['gourmet']);
});

test('quantity stays a whole number from 1 to 50', () => {
    assert.deepEqual(['-3', '0', '', 'x', '2.7', '9999'].map(Order.cleanQuantity), [1, 1, 1, 1, 2, 50]);
});

test('message shows the fee, total, note and address', () => {
    const shop = shops['best-burger'];
    const cart = [{ item: find('best-burger', 'best_classic'), selection: { size: ['single'], protein: ['pure_beef'], side: ['none'] }, quantity: 2, note: 'no sauce & extra hot' }];
    const delivery = shop.orderTypes.find((t) => t.id === 'delivery');
    assert.deepEqual(Order.missingFields(delivery, { address: '  ' }).map((f) => f.id), ['name', 'address', 'suburb']);
    assert.deepEqual(Order.missingFields(shop.orderTypes[0], {}).map((f) => f.id), ['name']);
    const message = Order.buildMessage(shop, cart, delivery, { name: 'Thandi', address: '1 Main Rd', suburb: 'Strand' });
    ['2 x Classic Best Burger: R120', 'Delivery fee: R30', 'Total: R150', 'no sauce & extra hot', 'Name: Thandi', 'Street address: 1 Main Rd', 'Suburb: Strand']
        .forEach((text) => assert.ok(message.includes(text), text));
    assert.ok(!message.includes('No Side'));
    const link = new URL(Order.whatsappLink(shop.whatsapp, message));
    assert.equal(link.pathname, '/27829434327');
    assert.equal(link.searchParams.get('text'), message);
});
