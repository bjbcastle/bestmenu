const test = require('node:test');
const assert = require('node:assert');
const Specials = require('../specials.js');
const Order = require('../order.js');

const wednesday = { date: '2027-01-06', day: 3 };
const row = (extra) => ({ name: 'Soup', price: '50', ...extra });
const reason = (extra) => Specials.build([row(extra)], wednesday).report[0].reason;

test('reads a sheet with quotes, commas and line breaks', () => {
    const rows = Specials.parseCsv('Show,Name,Description,Price\r\nTRUE,"Rice, ""big""","two\nlines",R99\r\n,,,\r\n');
    assert.deepEqual(rows, [{ show: 'TRUE', name: 'Rice, "big"', description: 'two\nlines', price: 'R99' }]);
});

test('reads prices the way people type them', () => {
    assert.deepEqual(['R99', '99.50', '99,50', 'R 1 200', '1,200', 'free', '', '-5', '0'].map(Specials.parsePrice),
        [99, 99.5, 99.5, 1200, 1200, null, null, null, null]);
});

test('reads dates day first and rejects impossible ones', () => {
    assert.deepEqual(['2027-01-31', '2027/1/5', '05/01/2027', '5 January 2027', '31/02/2027', 'soon'].map(Specials.parseDate),
        ['2027-01-31', '2027-01-05', '2027-01-05', '2027-01-05', null, null]);
});

test('reads days, lists and ranges', () => {
    const days = (text) => { const d = Specials.parseDays(text); return d && d.sort().join(''); };
    assert.deepEqual(['', 'Tue', 'Tuesdays', 'Wednesday', 'Thurs & Sat', 'Mon to Fri', 'Fri-Mon', 'Weekends', 'Someday', 'Monkey'].map(days),
        ['0123456', '2', '2', '3', '46', '12345', '0156', '06', null, null]);
});

test('shows a special only on its days and dates, and says why not', () => {
    assert.equal(reason({}), '');
    assert.equal(reason({ days: 'Wed', starts: '2027-01-06', ends: '06/01/2027', show: 'TRUE' }), '');
    assert.match(reason({ show: 'FALSE' }), /switched off/);
    assert.match(reason({ days: 'Tue' }), /Not on today/);
    assert.match(reason({ ends: '5 Jan 2027' }), /Ended/);
    assert.match(reason({ starts: '7 Jan 2027' }), /Starts/);
    assert.match(reason({ price: 'ask' }), /Price/);
    assert.match(reason({ ends: 'soon' }), /not understood/);
});

test('uses the South African date', () => {
    assert.deepEqual(Specials.today(new Date('2027-01-05T22:30:00Z')), wednesday);
});

test('a special can be ordered, with its choice and cents', () => {
    const [item] = Specials.build([row({ price: '49.50', choices: 'Rice, Noodles, Rice' })], wednesday).items;
    assert.equal(Order.missingGroups(item, {}).length, 1);
    const shop = { name: 'Shop', currency: 'R' };
    const message = Order.buildMessage(shop, [{ item, selection: { choice_0: ['Rice'] }, quantity: 3 }], { name: 'Collection' }, { name: 'Thandi' });
    assert.match(message, /3 x Special: Soup: R148\.50\n {3}- Rice/);
});

test('handles two choices and choices that cost more', () => {
    const [item] = Specials.build([row({ price: '35', choices: 'Veg, Prawn +20; Rice, Noodles' })], wednesday).items;
    assert.deepEqual(item.options.map((g) => g.label), ['Choose Veg or Prawn', 'Choose Rice or Noodles']);
    assert.equal(Order.fromPrice(item), 35);
    assert.equal(Order.unitPrice(item, { choice_0: ['Prawn'], choice_1: ['Rice'] }), 55);
    assert.match(reason({ choices: 'Veg, Prawn + lots' }), /Choices not understood/);
});

test('buy 5 get 1 free counts mixed choices and hints when one is due', () => {
    assert.match(reason({ deal: 'half price' }), /Deal not understood/);
    const [item] = Specials.build([row({ price: '99', choices: 'Chicken, Pork', deal: 'Buy 5 get 1 free' })], wednesday).items;
    const check = (chicken, pork) => {
        const cart = [['Chicken', chicken], ['Pork', pork]].filter(([, n]) => n)
            .map(([name, quantity]) => ({ item, selection: { choice_0: [name] }, quantity }));
        return [Order.totals(cart).total / 99, Order.deals(cart)[0].toAdd];
    };
    assert.deepEqual([check(4, 0), check(5, 0), check(3, 3), check(7, 0), check(11, 0), check(6, 6)],
        [[4, 0], [5, 1], [5, 0], [6, 0], [10, 1], [10, 0]]);
});
