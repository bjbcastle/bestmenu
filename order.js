// Order rules: what is selected, what it costs, and the WhatsApp message.
// Nothing here touches the page, so tests/order.test.js can run it in Node.
(function (root) {
    const MAX_QUANTITY = 50;
    // Every shop asks for this, whatever the order type.
    const NAME_FIELD = { id: 'name', label: 'Your name', messageLabel: 'Name', required: true, autocomplete: 'name' };

    // A selection maps a group id to the list of chosen choice ids.
    function isVisible(group, selection) {
        if (!group.showIf) return true;
        const chosen = selection[group.showIf.group] || [];
        return group.showIf.in.some((id) => chosen.includes(id));
    }

    function visibleGroups(item, selection) {
        return (item.options || []).filter((group) => isVisible(group, selection));
    }

    function defaultSelection(item) {
        const selection = {};
        (item.options || []).forEach((group) => {
            if (group.default) selection[group.id] = [group.default];
        });
        return selection;
    }

    // Drops choices that no longer apply, such as a soda after the meal changed.
    function cleanSelection(item, selection) {
        const clean = {};
        visibleGroups(item, selection).forEach((group) => {
            const valid = (selection[group.id] || []).filter((id) => group.choices.some((c) => c.id === id));
            if (valid.length) clean[group.id] = valid;
        });
        return clean;
    }

    function chosen(group, selection) {
        const ids = selection[group.id] || [];
        return group.choices.filter((c) => ids.includes(c.id));
    }

    function missingGroups(item, selection) {
        return visibleGroups(item, selection).filter((g) => g.type === 'one' && chosen(g, selection).length !== 1);
    }

    function unitPrice(item, selection) {
        return visibleGroups(item, selection).reduce(
            (sum, group) => sum + chosen(group, selection).reduce((s, c) => s + (c.price || 0), 0),
            item.price || 0
        );
    }

    // The cheapest way to order the item, shown on the menu as "from".
    function fromPrice(item) {
        return (item.options || []).filter((g) => g.type === 'one' && !g.showIf).reduce(
            (sum, group) => sum + Math.min(...group.choices.map((c) => c.price || 0)),
            item.price || 0
        );
    }

    function cleanQuantity(value) {
        const number = Math.floor(Number(value));
        if (!Number.isFinite(number)) return 1;
        return Math.min(MAX_QUANTITY, Math.max(1, number));
    }

    function describe(item, selection) {
        return visibleGroups(item, selection).map((group) => chosen(group, selection)
            .filter((c) => !c.hideInOrder).map((c) => c.name).join(', ')).filter(Boolean);
    }

    function lineTotal(line) {
        return unitPrice(line.item, line.selection) * line.quantity;
    }

    function totals(cart, orderType) {
        const subtotal = cart.reduce((sum, line) => sum + lineTotal(line), 0);
        const fee = (orderType && orderType.fee) || 0;
        return { subtotal, fee, total: subtotal + fee };
    }

    function fieldsFor(orderType) {
        return [NAME_FIELD, ...(orderType.fields || [])];
    }

    function missingFields(orderType, details) {
        return fieldsFor(orderType).filter((f) => f.required && !(details[f.id] || '').trim());
    }

    // R99 stays R99, and R99.5 becomes R99.50.
    function money(shop, amount) {
        const rounded = Math.round(amount * 100) / 100;
        return shop.currency + (Number.isInteger(rounded) ? rounded : rounded.toFixed(2));
    }

    function buildMessage(shop, cart, orderType, details) {
        const rand = (amount) => money(shop, amount);
        const lines = [`*New order: ${shop.name}*`, ''];
        cart.forEach((line, index) => {
            lines.push(`${index + 1}. ${line.quantity} x ${line.item.special ? 'Special: ' : ''}${line.item.name}: ${rand(lineTotal(line))}`);
            describe(line.item, line.selection).forEach((text) => lines.push(`   - ${text}`));
            if (line.note) lines.push(`   Note: ${line.note}`);
        });
        const sum = totals(cart, orderType);
        lines.push('');
        if (sum.fee) {
            lines.push(`Subtotal: ${rand(sum.subtotal)}`, `${orderType.name} fee: ${rand(sum.fee)}`);
        }
        lines.push(`*Total: ${rand(sum.total)}*`, '', `*${orderType.name}*`);
        fieldsFor(orderType).forEach((field) => {
            const value = (details[field.id] || '').trim();
            if (value) lines.push(`${field.messageLabel || field.label}: ${value}`);
        });
        return lines.join('\n');
    }

    function whatsappLink(number, message) {
        return `https://wa.me/${String(number || '').replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;
    }

    const api = {
        MAX_QUANTITY, visibleGroups, defaultSelection, cleanSelection, missingGroups, unitPrice, fromPrice,
        cleanQuantity, describe, lineTotal, totals, fieldsFor, missingFields, money, buildMessage, whatsappLink
    };
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    else root.Order = api;
})(typeof window !== 'undefined' ? window : globalThis);
