// Draws the page from the shop's settings file (shops/<name>.js).
// index.html opens the default shop; index.html?shop=asian-demo opens another.
const DEFAULT_SHOP = 'best-burger';

const $ = (id) => document.getElementById(id);

// Text goes in as text, never as HTML, so customer notes can't break the page.
function el(tag, props = {}, ...children) {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
}

let shop;
let cart = [];
let current; // The dish open in the dialog: { item, selection }
let orderType;
const details = {};
const money = (amount) => Order.money(shop, amount);

function loadShop() {
    const asked = new URLSearchParams(location.search).get('shop') || DEFAULT_SHOP;
    const name = /^[a-z0-9-]+$/.test(asked) ? asked : DEFAULT_SHOP;
    const script = el('script', { src: `shops/${name}.js` });
    script.onload = start;
    script.onerror = () => { $('menu').textContent = 'Sorry, we could not find this shop.'; $('cart').hidden = true; };
    document.head.append(script);
}

function start() {
    shop = window.SHOP;
    document.title = `${shop.name} | Order on WhatsApp`;
    $('shop-name').textContent = shop.name;
    $('shop-tagline').textContent = shop.tagline || '';
    $('shop-notice').textContent = shop.notice || '';
    $('shop-notice').hidden = !shop.notice;
    document.documentElement.style.setProperty('--main', shop.theme.main);
    document.documentElement.style.setProperty('--accent', shop.theme.accent);
    drawMenu();
    drawOrderTypes();
    drawCart();
    Specials.addTo(shop, drawMenu);
}

function drawMenu() {
    $('menu').replaceChildren(...shop.menu.map((section) => el('section', {},
        el('h2', { textContent: section.category }),
        el('div', { className: 'dishes' }, ...section.items.map(drawDish))
    )));
}

function drawDish(item) {
    const from = Order.fromPrice(item);
    const varies = (item.options || []).some((g) => g.choices.some((c) => c.price));
    const picture = item.image
        ? el('img', { src: item.image, alt: '', loading: 'lazy' })
        : el('span', { className: 'icon', textContent: item.icon || '🍽️', ariaHidden: 'true' });
    return el('button', { type: 'button', className: 'dish', onclick: () => openItem(item) },
        picture,
        el('span', { className: 'dish-text' },
            el('strong', { textContent: item.name }),
            el('span', { textContent: item.desc || '' }),
            el('span', { className: 'price', textContent: (varies ? 'From ' : '') + money(from) })
        )
    );
}

function openItem(item) {
    current = { item, selection: Order.defaultSelection(item) };
    $('item-name').textContent = item.name;
    $('item-desc').textContent = item.desc || '';
    $('item-note').value = '';
    $('quantity').value = 1;
    $('item-error').textContent = '';
    drawOptions();
    $('item-dialog').showModal();
}

function drawOptions() {
    const { item, selection } = current;
    $('item-options').replaceChildren(...Order.visibleGroups(item, selection).map((group) => el('fieldset', {},
        el('legend', { textContent: group.label + (group.type === 'many' ? ' (optional)' : '') }),
        ...group.choices.map((choice) => el('label', { className: 'choice' },
            el('input', {
                type: group.type === 'one' ? 'radio' : 'checkbox',
                name: group.id,
                value: choice.id,
                checked: (selection[group.id] || []).includes(choice.id),
                onchange: () => choose(group)
            }),
            el('span', { textContent: choice.name }),
            el('span', { className: 'price', textContent: choice.price ? money(choice.price) : '' })
        ))
    )));
    drawItemPrice();
}

function choose(group) {
    const inputs = [...document.querySelectorAll('#item-options input')].filter((i) => i.name === group.id);
    const before = Order.visibleGroups(current.item, current.selection);
    const next = { ...current.selection, [group.id]: inputs.filter((i) => i.checked).map((i) => i.value) };
    current.selection = Order.cleanSelection(current.item, next);
    $('item-error').textContent = '';
    const after = Order.visibleGroups(current.item, current.selection);
    if (before.length !== after.length || before.some((g, i) => g !== after[i])) {
        const focused = document.activeElement;
        const { name, value } = focused;
        drawOptions();
        const again = [...document.querySelectorAll('#item-options input')].find((i) => i.name === name && i.value === value);
        if (again) again.focus({ preventScroll: true });
    } else {
        drawItemPrice();
    }
}

function drawItemPrice() {
    const quantity = Order.cleanQuantity($('quantity').value);
    $('item-add').textContent = `Add to order: ${money(Order.unitPrice(current.item, current.selection) * quantity)}`;
}

function stepQuantity(change) {
    $('quantity').value = Order.cleanQuantity(Order.cleanQuantity($('quantity').value) + change);
    drawItemPrice();
}

function addItem(event) {
    event.preventDefault();
    const missing = Order.missingGroups(current.item, current.selection);
    if (missing.length) {
        $('item-error').textContent = `Still needed: ${missing.map((g) => g.label).join('; ')}`;
        const input = [...document.querySelectorAll('#item-options input')].find((i) => i.name === missing[0].id);
        input.focus({ preventScroll: true });
        input.closest('fieldset').scrollIntoView({ block: 'start' });
        return;
    }
    cart.push({
        item: current.item,
        selection: current.selection,
        quantity: Order.cleanQuantity($('quantity').value),
        note: $('item-note').value.trim()
    });
    $('item-dialog').close();
    drawCart();
}

function drawOrderTypes() {
    orderType = shop.orderTypes[0];
    shop.orderTypes.forEach((type) => $('order-types').append(el('label', { className: 'choice' },
        el('input', {
            type: 'radio', name: 'order-type', value: type.id, checked: type === orderType,
            onchange: () => { orderType = type; drawFields(); drawCheckout(); }
        }),
        el('span', { textContent: type.name + (type.note ? `: ${type.note}` : '') }),
        el('span', { className: 'price', textContent: type.fee ? `+${money(type.fee)}` : '' })
    )));
    drawFields();
}

function drawFields() {
    $('order-fields').replaceChildren(...Order.fieldsFor(orderType).map((field) => el('label', { className: 'field' },
        field.label + (field.required ? '' : ' (optional)'),
        el('input', {
            type: 'text', id: `field-${field.id}`, maxLength: 300, autocomplete: field.autocomplete || 'off', value: details[field.id] || '',
            oninput: (e) => { details[field.id] = e.target.value; drawCheckout(); }
        })
    )));
}

function drawCart() {
    const count = cart.reduce((sum, line) => sum + line.quantity, 0);
    $('cart-empty').hidden = count > 0;
    $('cart-filled').hidden = count === 0;
    $('cart-bar').hidden = count === 0;
    $('cart-lines').replaceChildren(...cart.map((line) => el('li', {},
        el('div', {},
            el('strong', { textContent: `${line.quantity} x ${line.item.name}` }),
            ...Order.describe(line.item, line.selection).map((text) => el('span', { textContent: text })),
            ...(line.note ? [el('em', { textContent: `Note: ${line.note}` })] : [])
        ),
        el('span', { className: 'price', textContent: money(Order.lineTotal(line)) }),
        el('button', {
            type: 'button', className: 'round', textContent: '×', ariaLabel: `Remove ${line.item.name}`,
            onclick: () => { cart = cart.filter((other) => other !== line); drawCart(); }
        })
    )));
    $('cart-bar').textContent = `View order (${count}): ${money(Order.totals(cart).total)}`;
    drawCheckout();
}

// Runs on every change, so the WhatsApp message always matches the order on screen.
function drawCheckout() {
    const { subtotal, discount, fee, total } = Order.totals(cart, orderType);
    const deals = Order.deals(cart);
    const toAdd = deals.filter((deal) => deal.toAdd);
    $('deal-hint').textContent = toAdd.map((deal) => `Add ${deal.toAdd} more ${deal.name} for free.`).join(' ');
    const row = (label, amount) => el('div', {}, el('dt', { textContent: label }), el('dd', { textContent: money(amount) }));
    $('totals').replaceChildren(
        ...(fee || discount ? [row('Subtotal', subtotal)] : []),
        ...deals.filter((deal) => deal.saving).map((deal) => row(deal.text, -deal.saving)),
        ...(fee ? [row(`${orderType.name} fee`, fee)] : []),
        row('Total', total)
    );
    const message = Order.buildMessage(shop, cart, orderType, details);
    $('message').textContent = message;
    $('send').href = Order.whatsappLink(shop.whatsapp, message);
    $('cart-error').textContent = '';
}

function checkBeforeSend(event) {
    const missing = Order.missingFields(orderType, details);
    if (!missing.length) return;
    event.preventDefault();
    $('cart-error').textContent = `Please fill in: ${missing.map((f) => f.label.toLowerCase()).join(', ')}`;
    $(`field-${missing[0].id}`).focus();
}

$('item-form').addEventListener('submit', addItem);
$('item-close').addEventListener('click', () => $('item-dialog').close());
$('less').addEventListener('click', () => stepQuantity(-1));
$('more').addEventListener('click', () => stepQuantity(1));
$('quantity').addEventListener('input', drawItemPrice);
$('quantity').addEventListener('change', () => stepQuantity(0));
$('send').addEventListener('click', checkBeforeSend);
// The bar is a shortcut to the order, so hide it once the order is on screen.
new IntersectionObserver(([entry]) => $('cart-bar').classList.toggle('away', entry.isIntersecting),
    { rootMargin: '0px 0px -90px 0px' }).observe($('cart'));
loadShop();
