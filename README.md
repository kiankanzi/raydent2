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
- `js/data.js`: sample data, prices and clinic rules, addresses, the temporary form questions
- `js/media.js`: image upload, WebP conversion and responsive image tags
- `js/stock.js`: inventory. Every stock change goes through `mv()`, which logs it and uses the batch that expires first
- `js/shop.js`: the pages customers see, including filters, reviews and articles
- `js/editor.js`: article editor, HTML clean-up, SEO checks and page metadata
- `js/admin.js`: admin and clinic panels
- `js/app.js`: header menu, page drawing and what each button and form does
- `fonts/`: IRANYekanWeb, a commercial typeface. Its licence comes from fontiran.com and does not cover reuse by others
- `images/`: AI-generated sample photos, to be replaced with photos of the real products
- `tests/flow.js`: end-to-end check of the main flows (needs `npm i --no-save playwright`)

## Button colours

- **Orange**: adding to the cart and paying, plus the one main button in the hero
- **Teal**: moving forward everywhere else
- **Outline**: the alternative choice

## Images

Upload photos in the admin panel. Each one is converted to WebP in the browser at up to five widths (320 to 1920 px), and visitors download only the size their screen needs. The sample photos in `images/` were prepared the same way.

## What the prototype cannot show

- Uploads and edits stay in the browser that made them. Other visitors do not see them.
- Pages are drawn in the browser and marked `noindex`, so Google will not list them. The article SEO fields, preview and structured data are ready to move to the real shop, which will serve real pages.

## Try the flows

Use the role menu at the top of the page. Clinic codes: `NIK10` and `MEHR`. A clinic link looks like `/#/c/NIK10`.
