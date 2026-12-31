# WhatsApp ordering page

A menu page for small restaurants and takeaways. Customers build an order on their phone and send it to the shop on WhatsApp.

There is no server, no build step and no message fee: the order is sent from the customer's own WhatsApp.

## Shops

Each shop is one file in `shops/`.

| Shop | Address |
| --- | --- |
| Best Burger (default) | `index.html` |
| Demo Asian Kitchen (made-up sample) | `index.html?shop=asian-demo` |

## Add a shop

1. Copy `shops/asian-demo.js` to `shops/your-shop.js`. Use lowercase letters, numbers and dashes in the name.
2. Change the details, menu and prices.
3. Open `index.html?shop=your-shop`.

### Shop settings

| Setting | What it does |
| --- | --- |
| `name`, `tagline` | Shown at the top of the page |
| `notice` | Optional message under the header |
| `whatsapp` | Number with country code, e.g. `27821234567`. If empty, WhatsApp asks the customer who to send to |
| `currency` | Shown before prices, e.g. `R` |
| `theme` | `main` and `accent` colours. White text sits on `main`, so keep it dark |
| `orderTypes` | Ways to order, such as eat in, collection or delivery. Each can have a `fee` and `fields` to fill in. The customer's name is always asked for |
| `menu` | Categories, each with `items` |

### Menu items

An item has an `id`, `name`, `desc`, `price`, and an `image` path or an emoji `icon`. It can also have `options`:

| Setting | What it does |
| --- | --- |
| `type` | `one` means the customer must pick exactly one. `many` means pick any number, or none |
| `choices` | Each has an `id`, `name` and optional `price`, which is added to the item's price |
| `default` | The choice that is already picked |
| `showIf` | Only show this option after another choice, e.g. drinks after a meal |

## Files

- `index.html`, `styles.css`: the page
- `script.js`: draws the page and handles taps
- `order.js`: prices, required choices and the WhatsApp message
- `fastfood/`: a step-by-step version for burger and fast food places, with its own `menu.js`
- `tests/`: run with `node --test` (needs Node.js, nothing to install)

The prices are worked out on the customer's phone, so staff should check the total before confirming an order.
