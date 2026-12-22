# Raydent

Clickable prototype of the Raydent (raydent.ir) dental hygiene shop, in Persian. It is for testing the design and flows before the real shop is built.

**Everything is simulated.** There is no server: products, users, orders and wallets live in each visitor's own browser. SMS codes appear on screen and no payment is taken. Role checks run in the browser, so this must not be used as the live shop.

## Run it

There is no build step. Serve the folder with any static server:

```bash
python3 -m http.server 8000
```

On Vercel, import the repository with the framework preset **Other**, no build command, and the root folder as output.

## Files

- `index.html`: page shell
- `style.css`: design
- `app.js`: sample data, pages, panels and pricing rules
- `images/`: placeholders to replace with photos
- `tests/flow.js`: end-to-end check of the main flows (needs `npm i --no-save playwright`)

## Replacing images

Products use `images/products/<id>.svg` (square), categories use `images/categories/<1-6>.svg` (3:2) and the hero uses `images/hero.svg` (10:7). For JPG, WebP or PNG photos, change the matching path in `app.js`.

## Try the flows

Use the role menu in the corner. Clinic codes: `NIK10` and `MEHR`. A clinic link looks like `/#/c/NIK10`.
