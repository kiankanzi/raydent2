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
- `style.css`: design. Colours, buttons and spacing are at the top
- `app.js`: sample data, pages, panels and pricing rules
- `fonts/`: IRANYekanWeb, a commercial typeface. Its licence comes from fontiran.com and does not cover reuse by others
- `images/`: AI-generated sample photos, to be replaced with photos of the real products
- `tests/flow.js`: end-to-end check of the main flows (needs `npm i --no-save playwright`)

## Button colours

- **Orange**: adding to the cart and paying, plus the one main button in the hero
- **Teal**: moving forward everywhere else
- **Outline**: the alternative choice

## Replacing images

Product photos are `images/products/<id>.jpg` (square, 800 px or larger, product centred on a plain background). The category circles reuse the first product of each category. `images/hero.jpg` and `images/clinic.jpg` are 4:3.

## Try the flows

Use the role menu at the top of the page. Clinic codes: `NIK10` and `MEHR`. A clinic link looks like `/#/c/NIK10`.
