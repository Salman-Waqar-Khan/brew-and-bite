# Brew & Bite

An online menu and pickup-order app for a single, **fictional** cafe.

> **This is a self-initiated portfolio demo.** It was not built for a client. "Brew & Bite" is not a real business, no real orders are taken, and nothing is charged. Please use made-up names and phone numbers if you try it.

## Screenshots

| Customer side | Admin side |
|---|---|
| ![Menu with search and category filters](docs/screenshots/menu.png) | ![Live orders dashboard](docs/screenshots/admin-orders.png) |
| ![Cart](docs/screenshots/cart.png) | ![Menu management](docs/screenshots/admin-menu.png) |
| ![Pickup checkout](docs/screenshots/checkout.png) | ![Add menu item with photo upload](docs/screenshots/admin-add-item.png) |

## What it does

**Customers**
- Browse the menu, search it, and filter by category
- Add items to a cart (kept in the browser between visits)
- Place a pickup order with a name and phone number. Payment is "at pickup"
- See a confirmation with an order number

**Admin (one seeded account, no public sign-up)**
- Log in and log out
- Add, edit, delete, and mark menu items sold out
- Upload a photo for each menu item (or paste an image link)
- See orders, filter them by status, and move them through New → Preparing → Ready → Picked up (or Cancelled)

**Not included on purpose:** online payments, customer accounts, delivery tracking, multiple restaurants.

## Tech stack

- Next.js 16 (App Router, Route Handlers as the backend), JavaScript
- Tailwind CSS v4
- MongoDB Atlas with Mongoose
- `zod` for input validation
- `jose` (JWT) and `bcryptjs` (password hashing) for admin login

## Security notes

- The admin login token lives in an **HttpOnly cookie** (never `localStorage`), `SameSite=Lax`, `Secure` in production, 8-hour expiry.
- **Every** admin API route checks the session itself with one shared helper (`requireAdmin` in `lib/auth.js`). The Next.js Proxy (`proxy.js`) only redirects for a nicer experience.
- Admin write requests from another site are rejected (Origin check).
- Failed logins are rate-limited (5 tries, then a 15-minute lock) and always return the same generic message.
- Prices are always read from the database when an order is placed. Prices sent by the browser are ignored.
- All input is validated with `zod`. Money is stored as integer cents.
- There is no public "get order" route, because orders contain phone numbers.

## Run it locally

You need Node.js 20+ and a free MongoDB Atlas cluster.

1. Install packages:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and fill in your own values (see the table below). `.env.local` is ignored by Git.
3. Create the sample menu and the admin account (run once):
   ```bash
   npm run seed
   ```
4. Start the app and open http://localhost:3000:
   ```bash
   npm run dev
   ```
   The admin area is at http://localhost:3000/admin.

Other commands: `npm run lint` and `npm run build`.

### Environment variables

| Name | Needed where | What it is |
|---|---|---|
| `MONGODB_URI` | local and production | Atlas connection string. Keep `/brewbite` as the database name. |
| `JWT_SECRET` | local and production | Random string of 32+ characters that signs admin login tokens. Use a different one in production. |
| `ADMIN_EMAIL` | local only (seeding) | Email of the single admin account. |
| `ADMIN_PASSWORD` | local only (seeding) | Password for that account, 12+ characters. Never put it in your hosting settings. |

Generate a `JWT_SECRET` with:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## Project layout

```
app/(site)/        public pages: menu, checkout, order confirmation
app/admin/         admin login and the logged-in admin pages
app/api/           route handlers (public: menu, orders; admin: login, logout, me, menu, orders)
components/        UI pieces (components/admin for the admin area)
lib/               database, auth, validation, helpers
models/            Mongoose models
scripts/seed.js    sample data + admin account
docs/design-system.md   colours, buttons, forms, patterns
```

## Manual checklist for the live demo

- [ ] Menu loads; search and category chips work; chips wrap on a phone (375px)
- [ ] Add items, open the cart, change quantities, go to checkout
- [ ] Empty checkout shows friendly errors; a valid fictional order shows a confirmation number
- [ ] `/admin` while logged out redirects to the login page
- [ ] A wrong password shows the generic error message
- [ ] Admin login works; Orders shows the new order and its status can be changed
- [ ] Menu: add, edit, mark sold out (public menu shows "Sold out"), delete
- [ ] Log out works, and `/admin` is locked again
- [ ] Only fictional data is in the database (delete test orders afterwards)

## License / use

Portfolio demonstration code. The cafe, its menu, and all names are fictional.
