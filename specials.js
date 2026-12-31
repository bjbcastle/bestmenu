// Specials: turns rows (from a published Google Sheet, or the shop's settings
// file) into dishes that show only on the right days and dates.
(function (root) {
    const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
    const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

    function parseCsv(text) {
        const rows = [[]];
        let cell = '';
        let quoted = false;
        const endCell = () => { rows[rows.length - 1].push(cell); cell = ''; };
        for (let i = 0; i < text.length; i++) {
            const c = text[i];
            if (quoted) {
                if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') quoted = false;
                else cell += c;
            } else if (c === '"') quoted = true;
            else if (c === ',') endCell();
            else if (c === '\n') { endCell(); rows.push([]); } else if (c !== '\r') cell += c;
        }
        endCell();
        const [head, ...body] = rows;
        const keys = head.map((name) => name.trim().toLowerCase());
        return body.filter((row) => row.some((v) => v.trim()))
            .map((row) => Object.fromEntries(keys.map((key, i) => [key, (row[i] || '').trim()])));
    }

    // "R99", "99.50", "99,50" and "1 200" all work. Anything else gives null.
    function parsePrice(text) {
        const clean = String(text).replace(/^\s*R/i, '').replace(/\s/g, '').replace(/,(\d{1,2})$/, '.$1').replace(/,/g, '');
        return /^\d+(\.\d{1,2})?$/.test(clean) && Number(clean) > 0 ? Number(clean) : null;
    }

    // Gives YYYY-MM-DD, or null. Reads 2027-01-31, 31/01/2027 (day first) and 31 Jan 2027.
    function parseDate(text) {
        let y, m, d, match;
        if ((match = text.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/))) [, y, m, d] = match;
        else if ((match = text.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/))) [, d, m, y] = match;
        else if ((match = text.match(/^(\d{1,2})[ -]([a-z]{3})[a-z]*[ -](\d{4})$/i))) {
            [, d, m, y] = match;
            m = MONTHS.indexOf(m.toLowerCase()) + 1;
        } else return null;
        const date = new Date(Date.UTC(y, m - 1, d));
        const valid = date.getUTCMonth() === m - 1 && date.getUTCDate() === Number(d);
        return valid ? date.toISOString().slice(0, 10) : null;
    }

    // Gives a list of day numbers (0 is Sunday), or null if a day can't be read.
    function parseDays(text) {
        const clean = text.toLowerCase().trim();
        if (!clean || /^(daily|every ?day|all)$/.test(clean)) return [0, 1, 2, 3, 4, 5, 6];
        const day = (word) => (/^(sun|mon|tue|wed|thu|fri|sat)(day|s|sday|nesday|r|rs|rsday|urday)?s?$/.test(word) ? DAYS.indexOf(word.slice(0, 3)) : -1);
        const found = new Set();
        for (const part of clean.split(/\s*(?:,|&|\/|\band\b)\s*/).filter(Boolean)) {
            if (/^weekends?$/.test(part)) { found.add(6).add(0); continue; }
            if (/^weekdays?$/.test(part)) { [1, 2, 3, 4, 5].forEach((n) => found.add(n)); continue; }
            const ends = part.split(/\s*(?:-|–|\bto\b)\s*/).map(day);
            if (ends.length > 2 || ends.includes(-1)) return null;
            for (let n = ends[0]; ; n = (n + 1) % 7) {
                found.add(n);
                if (n === ends[ends.length - 1]) break;
            }
        }
        return [...found];
    }

    // "Pork, Chicken; Rice, Noodles" is two choices. "Prawn +20" costs R20 more.
    // Gives null if an extra price can't be read.
    function parseChoices(text) {
        const groups = text.split(';').map((part) => part.split(',').map((c) => c.trim()).filter(Boolean)).filter((g) => g.length);
        const options = groups.map((names, i) => {
            const choices = new Map();
            names.forEach((name) => {
                const [label, extra] = name.split('+').map((s) => s.trim());
                choices.set(label, { id: label, name: label, price: extra === undefined ? 0 : parsePrice(extra) });
            });
            return { id: `choice_${i}`, label: `Choose ${[...choices.keys()].join(' or ')}`, type: 'one', choices: [...choices.values()] };
        });
        return options.some((g) => g.choices.some((c) => !c.name || c.price === null)) ? null : options;
    }

    // Reads "Buy 5 get 1 free". Gives undefined when empty and null if it can't be read.
    function parseDeal(text) {
        if (!text) return undefined;
        const match = text.match(/^buy (\d{1,2}),? (?:and )?get (\d{1,2})(?: free)?$/i);
        return match && Number(match[1]) && Number(match[2]) ? { buy: Number(match[1]), free: Number(match[2]) } : null;
    }

    // Today in South Africa, wherever the customer's phone thinks it is.
    function today(now = new Date()) {
        const date = new Intl.DateTimeFormat('en-CA', {
            timeZone: 'Africa/Johannesburg', year: 'numeric', month: '2-digit', day: '2-digit'
        }).format(now);
        return { date, day: new Date(`${date}T00:00:00Z`).getUTCDay() };
    }

    // Why a row is not on the page right now, or '' if it is.
    function hiddenReason(row, on) {
        if (/^(no|false|off|0)$/i.test(row.show || '')) return 'Show is switched off';
        if (!row.name) return 'Name is empty';
        if (parsePrice(row.price || '') === null) return 'Price is not a number';
        if (!parseChoices(row.choices || '')) return `Choices not understood: ${row.choices}`;
        if (parseDeal(row.deal) === null) return `Deal not understood: ${row.deal}. Type it like: Buy 5 get 1 free`;
        const days = parseDays(row.days || '');
        if (!days) return `Days not understood: ${row.days}`;
        const starts = row.starts ? parseDate(row.starts) : '';
        const ends = row.ends ? parseDate(row.ends) : '';
        if (starts === null) return `Start date not understood: ${row.starts}`;
        if (ends === null) return `End date not understood: ${row.ends}`;
        if (starts && on.date < starts) return `Starts on ${row.starts}`;
        if (ends && on.date > ends) return `Ended on ${row.ends}`;
        if (!days.includes(on.day)) return `Not on today. Days: ${row.days}`;
        return '';
    }

    function toItem(row, index) {
        return {
            id: `special_${index}`,
            special: true,
            name: row.name,
            desc: [row.description, row.deal].filter(Boolean).join('. '),
            deal: parseDeal(row.deal),
            icon: '⭐',
            image: /^https:\/\//.test(row.picture || '') ? row.picture : '',
            price: parsePrice(row.price),
            options: parseChoices(row.choices || '') || []
        };
    }

    function build(rows, on = today()) {
        const report = rows.map((row, i) => ({ name: row.name || `Row ${i + 2}`, reason: hiddenReason(row, on) }));
        return { items: rows.map(toItem).filter((_, i) => !report[i].reason), report };
    }

    async function load(shop) {
        if (!shop.specialsSheet) return build(shop.specials || []);
        const stop = new AbortController();
        const timer = setTimeout(() => stop.abort(), 10000);
        try {
            const reply = await fetch(shop.specialsSheet, { signal: stop.signal });
            if (!reply.ok) throw new Error(`Sheet replied ${reply.status}`);
            const text = await reply.text();
            const rows = parseCsv(text);
            if (/^\s*</.test(text)) throw new Error('The link is not a published CSV');
            return build(rows);
        } catch (error) {
            // The normal menu still works without the specials.
            return { items: [], report: [{ name: 'The specials sheet', reason: `Could not be read (${error.message})` }] };
        } finally {
            clearTimeout(timer);
        }
    }

    // Adds today's specials to the top of the menu, then calls redraw. Opening the
    // page with ?check=1 also lists every special and why it is or isn't showing.
    async function addTo(shop, redraw) {
        const { items, report } = await load(shop);
        if (items.length) {
            shop.menu.unshift({ category: "Today's specials", items });
            redraw();
        }
        if (!new URLSearchParams(location.search).has('check')) return;
        const box = document.createElement('div');
        box.className = 'notice';
        box.id = 'specials-check';
        const lines = report.length ? report.map((r) => `${r.name}: ${r.reason || 'showing now'}`) : ['There are no specials yet.'];
        ['Specials check (customers do not see this)', ...lines].forEach((line) => {
            const p = document.createElement('p');
            p.textContent = line;
            box.append(p);
        });
        document.querySelector('.header').after(box);
    }

    const api = { parseCsv, parsePrice, parseDate, parseDays, parseChoices, parseDeal, today, build, addTo };
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    else root.Specials = api;
})(typeof window !== 'undefined' ? window : globalThis);
