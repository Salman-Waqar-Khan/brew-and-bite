# Brew & Bite design system (v2: teal, coral, sunshine)

Everything lives in [app/globals.css](../app/globals.css). Use these tokens and classes for every new page (including the Phase 4 admin pages) so the app stays consistent.

## Colour roles

| Token (Tailwind class) | Hex | Use it for |
|---|---|---|
| `mint` | `#F2FBF7` | Page background (very light mint) |
| `paper` | `#FFFFFF` | Cards, header, panels |
| `wash` | `#DDF2EA` | Soft mint fills: image tiles, skeletons, tab hover |
| `line` | `#C3E3D7` | Light borders and dividers |
| `field` | `#5E998A` | Borders of form fields (3:1 contrast so they are easy to see) |
| `teal` | `#0A4A45` | Hero, footer, headings and main text, active tab, stepper buttons |
| `teal-muted` | `#3F6761` | Secondary text and captions |
| `coral` | `#D93A25` | **Primary buttons and prices** (white text on it: 4.6:1) |
| `coral-dark` | `#B72B18` | Button hover, coral-coloured text on tinted backgrounds, links |
| `coral-soft` | `#FFE6E0` | Soft coral tint: pastry tiles, outline-button hover |
| `sun` | `#FFC933` | Small yellow accents: badges, rules, markers, cart count. Put **teal** text on it |
| `sun-soft` | `#FFF3BF` | Notices, confirmation ticket |
| `stone` / `stone-soft` | `#4A5F5B` / `#E6ECEA` | Sold-out items only (cool slate, unlike every other colour) |
| `danger` / `danger-soft` | `#9F1239` / `#FFF1F3` | Errors and destructive actions |

Rules of thumb
- Coral means "do this" or "this costs money". Keep it for the main action and prices.
- Yellow is a spark, not a surface. Never put white text on it, and never use it for text on white.
- Teal is the strong colour: big bands (hero, footer) and headings. Avoid brown, beige or grey-beige surfaces.
- Headings use the serif: add `font-display`. Body text uses the default sans font.

## Reusable classes

| Class | What it is |
|---|---|
| `page-container` | Centered page width with side padding (add `max-w-xl` for narrow pages) |
| `btn` + `btn-primary` | Main coral button. Add `btn-sm` for a smaller one. Works on `<button>` and `<Link>` |
| `btn` + `btn-secondary` | Coral outline button for secondary actions |
| `btn-link` | Small underlined text button (e.g. "Remove") |
| `card` | White surface with a mint border and soft teal shadow |
| `field-label`, `field-input`, `field-error` | Form pieces. Set `aria-invalid="true"` on the input to show the red error border |
| `alert-error` | Red error box (use with `role="alert"`) |
| `badge` + `badge-sun` / `badge-soldout` | Small pill labels (yellow / slate) |
| `notice-sun` | Yellow callout box, e.g. "Pay at pickup" |
| `eyebrow` | Small uppercase label above a heading (coral on light, yellow on dark) |
| `qty-btn` | Round + / - stepper button |
| `on-dark` | Put on a dark band so focus rings and eyebrows switch to yellow |

## Mouse cursors (important)

Tailwind v4 resets buttons to the plain arrow cursor, so `globals.css` turns the right cursors back on in one `@layer base` block:

- **Hand pointer:** every `a[href]`, `button`, `summary`, `select`, `[role="button"]`, `[role="tab"]`, and checkbox/radio/submit input.
- **Text cursor:** `textarea` and text-like `input`s.
- **Not-allowed:** anything `:disabled` or `aria-disabled="true"` (more specific, so it wins).

Do not add cursor classes in components. Exceptions: a clickable `<div>` (like the drawer backdrop) needs `cursor-pointer`, and non-clickable cards must stay clickable-free: no hand pointer and no "lift on hover" effect. If a new element is clickable, prefer making it a real `<button>` or `<a>` so it gets the pointer and keyboard support automatically.

## Accessibility notes
- Text/background pairs were chosen for at least 4.5:1 contrast; coral text is used on white or in large sizes only.
- Every clickable thing has a visible focus ring (teal, or yellow on dark bands), set globally.
- Buttons are at least 40-44px tall; animations are turned off for people who prefer reduced motion.
- Sold-out items are shown by text ("Sold out"), a struck-through price, a grey image and a slate card, never by colour alone.

## Example for a Phase 4 admin screen

```jsx
<div className="page-container py-10">
  <p className="eyebrow">Admin</p>
  <h1 className="font-display text-4xl font-bold">Orders</h1>
  <div className="card mt-6 p-6">
    <label htmlFor="email" className="field-label">Email</label>
    <input id="email" className="field-input" />
    <button className="btn btn-primary mt-4">Log in</button>
  </div>
</div>
```


## Admin screens (Phase 4)

The admin area reuses everything above. Nothing new in colors, buttons or forms.

**Layout structure**
- `app/(site)/layout.js`: public pages (header, footer).
- `app/admin/(panel)/layout.js`: logged-in admin pages (teal `AdminHeader` + `page-container`).
- `app/admin/login/page.js`: its own centered layout, no header.

**Patterns**
- Admin bar: `bg-teal` with a `border-b-4 border-sun`. The current page link is `bg-sun text-teal`.
- Page heading: `eyebrow` ("Admin") + `font-display text-4xl font-bold`.
- Lists and cards: `card p-5`. Sold-out rows use `bg-stone-soft`.
- Filters and status buttons: the `.tab` class. The selected one has `aria-pressed="true"` (filled teal).
- Order status badges: new = sun, preparing = wash, ready = teal, picked up = stone, cancelled = danger.
- Delete is two steps: "Delete" then an inline `alert-error` bar with "Yes, delete" / "Cancel".
- Forms: `field-label`, `field-input`, `field-error`, `alert-error`. Checkbox labels get a pointer cursor from the global rule `label:has(> input[type=checkbox])`.
