// Step-by-step ordering. The menu comes from menu.js, and the prices, required
// choices and WhatsApp message come from ../order.js, shared with the main page.
const shop = window.SHOP;
const $ = (id) => document.getElementById(id);
const money = (amount) => Order.money(shop, amount);

// Text goes in as text, never as HTML, so customer notes can't break the page.
function el(tag, props = {}, ...children) {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
}

let item = null;
let selection = {};
let cart = [];
let orderType = shop.orderTypes[0];
const details = {};

// Steps open one at a time: everything up to the first unanswered question.
function openGroups() {
    if (!item) return [];
    const groups = Order.visibleGroups(item, selection);
    const missing = Order.missingGroups(item, selection)[0];
    return missing ? groups.slice(0, groups.indexOf(missing) + 1) : groups;
}

const isComplete = () => Boolean(item) && Order.missingGroups(item, selection).length === 0;

function step(id, number, title, done, content) {
    return el('section', { id: `step-${id}`, className: `config-section ${done ? 'completed' : 'active'}` },
        el('h3', { className: 'config-title' },
            el('span', { className: `step-number ${done ? 'completed' : ''}`, textContent: number }), title),
        content);
}

function choiceButton(key, className, selected, onclick, ...children) {
    const button = el('button', { type: 'button', className: `${className} ${selected ? 'selected' : ''}`, onclick }, ...children);
    button.dataset.key = key;
    button.setAttribute('aria-pressed', selected);
    return button;
}

function drawItemStep() {
    return step('item', 1, 'Choose Your Burger', Boolean(item), el('div', { className: 'burger-types' },
        ...shop.menu.flatMap((section) => section.items).map((it) => choiceButton(`item/${it.id}`, 'burger-type-card', it === item, () => chooseItem(it),
            el('span', { className: 'burger-image' }, it.image ? el('img', { src: it.image, alt: '' }) : it.icon || '🍔'),
            el('span', { className: 'burger-type-name', textContent: it.name }),
            el('span', { className: 'burger-description', textContent: it.desc || '' }),
            el('span', { className: 'burger-pricing', textContent: `${it.special ? 'Special' : 'From'} ${money(Order.fromPrice(it))}` })
        ))));
}

function drawGroupStep(group, number) {
    const picked = selection[group.id] || [];
    if (group.type === 'many') {
        return step(group.id, number, `${group.label} (optional)`, picked.length > 0, el('div', { className: 'toppings-grid' },
            ...group.choices.map((choice) => {
                const input = el('input', { type: 'checkbox', checked: picked.includes(choice.id), onchange: () => toggle(group, choice) });
                input.dataset.key = `${group.id}/${choice.id}`;
                return el('label', { className: 'topping-option' }, input,
                    el('span', { textContent: choice.name + (choice.price ? ` (+${money(choice.price)})` : '') }));
            })));
    }
    return step(group.id, number, group.label, picked.length > 0, el('div', { className: 'size-options' },
        ...group.choices.map((choice) => choiceButton(`${group.id}/${choice.id}`, 'option-btn', picked.includes(choice.id),
            () => pick(group, choice),
            el('span', { textContent: choice.name }),
            ...(choice.price ? [el('small', { textContent: money(choice.price) })] : [])))));
}

function draw() {
    const focused = document.activeElement && document.activeElement.dataset.key;
    const groups = openGroups();
    $('steps').replaceChildren(drawItemStep(), ...groups.map((group, i) => drawGroupStep(group, i + 2)));
    if (focused) {
        const again = [...document.querySelectorAll('[data-key]')].find((node) => node.dataset.key === focused);
        if (again) again.focus({ preventScroll: true });
    }
    $('finish').hidden = !isComplete();
    $('quantity-step').textContent = groups.length + 2;
    drawAddButton();
}

function drawAddButton() {
    const complete = isComplete();
    const needed = item ? Order.visibleGroups(item, selection).filter((g) => g.type === 'one').length : 4;
    const left = item ? Order.missingGroups(item, selection).length : needed;
    $('progress-fill').style.height = `${item ? ((needed - left + 1) / (needed + 1)) * 100 : 0}%`;
    $('progress').classList.toggle('complete', complete);
    $('add').classList.toggle('show', complete);
    $('add').tabIndex = complete ? 0 : -1;
    if (complete) {
        const total = Order.unitPrice(item, selection) * Order.cleanQuantity($('quantity').value);
        $('add').textContent = `Add to Cart - ${money(total)}`;
    }
}

function scrollToNode(node) {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (node) node.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
}

// Only a first answer moves the page on. Changing an answer leaves it in place,
// unless that opened a new question.
function moveOn(fromId, wasMissing) {
    const missing = item && Order.missingGroups(item, selection)[0];
    if (!wasMissing && !missing) return;
    const next = $(`step-${fromId}`).nextElementSibling;
    scrollToNode(wasMissing ? next || $('finish') : $(`step-${missing.id}`));
}

function chooseItem(next) {
    const first = !item;
    // Keep answers that still fit. A size the new burger doesn't have is dropped.
    selection = Order.cleanSelection(next, first ? Order.defaultSelection(next) : selection);
    item = next;
    draw();
    moveOn('item', first);
}

function pick(group, choice) {
    const wasMissing = !(selection[group.id] || []).length;
    selection = Order.cleanSelection(item, { ...selection, [group.id]: [choice.id] });
    draw();
    moveOn(group.id, wasMissing);
}

function toggle(group, choice) {
    const picked = selection[group.id] || [];
    const next = picked.includes(choice.id) ? picked.filter((id) => id !== choice.id) : [...picked, choice.id];
    selection = Order.cleanSelection(item, { ...selection, [group.id]: next });
    draw();
}

function stepQuantity(change) {
    $('quantity').value = Order.cleanQuantity(Order.cleanQuantity($('quantity').value) + change);
    drawAddButton();
}

function addToCart() {
    if (!isComplete()) return;
    cart.push({ item, selection, quantity: Order.cleanQuantity($('quantity').value), note: $('note').value.trim() });
    item = null;
    selection = {};
    $('quantity').value = 1;
    $('note').value = '';
    draw();
    drawCart();
    scrollToNode($('cart'));
}

function drawCart() {
    $('cart-empty').hidden = cart.length > 0;
    $('cart-filled').hidden = cart.length === 0;
    $('cart-items').replaceChildren(...cart.map((line) => el('div', { className: 'cart-item' },
        el('div', { className: 'cart-item-header' },
            el('div', { className: 'cart-item-name-section' },
                el('button', {
                    type: 'button', className: 'remove-item-btn', textContent: '×', ariaLabel: `Remove ${line.item.name}`,
                    onclick: () => { cart = cart.filter((other) => other !== line); drawCart(); }
                }),
                el('div', { className: 'cart-item-name', textContent: `${line.quantity} x ${line.item.name}` })),
            el('div', { className: 'cart-item-price', textContent: money(Order.lineTotal(line)) })),
        ...Order.describe(line.item, line.selection).map((text) => el('div', { className: 'cart-item-details', textContent: text })),
        ...(line.note ? [el('div', { className: 'cart-item-comment', textContent: `"${line.note}"` })] : [])
    )));
    drawCheckout();
}

function drawOrderTypes() {
    $('order-types').replaceChildren(...shop.orderTypes.map((type) => el('label', { className: 'delivery-option' },
        el('input', {
            type: 'radio', name: 'order-type', checked: type === orderType,
            onchange: () => { orderType = type; drawFields(); drawCheckout(); }
        }),
        el('span', { className: 'delivery-label', textContent: type.name }),
        el('span', { className: 'delivery-description', textContent: type.fee ? `${money(type.fee)} fee` : type.note || '' })
    )));
    drawFields();
}

function drawFields() {
    $('order-fields').replaceChildren(...Order.fieldsFor(orderType).map((field) => el('label', { className: 'address-label' },
        field.label + (field.required ? '' : ' (optional)'),
        el('input', {
            type: 'text', id: `field-${field.id}`, className: 'address-input', maxLength: 300,
            autocomplete: field.autocomplete || 'off', value: details[field.id] || '',
            oninput: (e) => { details[field.id] = e.target.value; drawCheckout(); }
        })
    )));
}

// Runs on every change, so the WhatsApp message always matches the order on screen.
function drawCheckout() {
    const { discount, fee, total } = Order.totals(cart, orderType);
    $('deal-hint').textContent = Order.deals(cart).filter((deal) => deal.toAdd)
        .map((deal) => `Add ${deal.toAdd} more ${deal.name} for free.`).join(' ');
    const notes = [fee && `with ${money(fee)} delivery`, discount && `you save ${money(discount)}`].filter(Boolean);
    $('cart-total').textContent = `Total: ${money(total)}${notes.length ? ` (${notes.join(', ')})` : ''}`;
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

document.title = `${shop.name} | Order on WhatsApp`;
$('shop-name').textContent = shop.name;
$('shop-tagline').textContent = shop.tagline || '';
$('shop-notice').textContent = shop.notice || '';
$('shop-notice').hidden = !shop.notice;
$('less').addEventListener('click', () => stepQuantity(-1));
$('more').addEventListener('click', () => stepQuantity(1));
$('quantity').addEventListener('input', drawAddButton);
$('quantity').addEventListener('change', () => stepQuantity(0));
$('add').addEventListener('click', addToCart);
$('send').addEventListener('click', checkBeforeSend);
draw();
drawOrderTypes();
drawCart();
Specials.addTo(shop, draw);
