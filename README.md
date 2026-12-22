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
- `js/products.js`: the products of the current shop, converted from its export: name, type, treatment, brand, price in toman, stock, description and photos, plus the groups of sizes and colours
- `js/data.js`: sample clinics, people and articles, types, treatments and brands, option groups, prices and clinic rules, addresses, and which answers of the product finder lead to which product (`FITS`)
- `js/media.js`: image upload, WebP conversion and responsive image tags
- `js/stock.js`: inventory. Every stock change goes through `mv()`, which logs it and uses the batch that expires first
- `js/shop.js`: the pages customers see, including filters, reviews and articles
- `js/quiz.js`: the product finder: questions, rules, dentist notices and its screens
- `js/editor.js`: article editor, HTML clean-up, SEO checks and page metadata
- `js/admin.js`: admin and clinic panels
- `js/app.js`: header menu, page drawing and what each button and form does
- `fonts/`: IRANYekanWeb, a commercial typeface. Its licence comes from fontiran.com and does not cover reuse by others
- `images/`: AI-generated photos for the hero, categories and articles
- `tests/flow.js`: end-to-end check of the main flows (needs `npm i --no-save playwright`)

## Products from the old shop

Only what the export really contained was imported. Buying price, weight, size, discounts, ratings and doctor badges are empty, and the shop hides those parts until they are filled in. Types, treatments and brands follow the owner's own list. The export only had category numbers, so products were matched to that list by number and title.

Product photos still load from the old shop's file server. Upload them in the admin panel, or move them, **before the old shop is closed**. A photo that cannot be loaded is replaced by a tile with the brand name.

## Sizes, packs and colours

Each size is a product of its own, with its own price, stock and photos. A group ties sizes together under one name. In the admin panel (اندازه‌ها و گزینه‌ها) every group is shown either as one product or as separate products in lists, search and filters. The product page offers the choice either way.

## Types, treatments and brands

Each one has its own page and can be edited in full (نوع، درمان، برند): name, English name, short and long text, photo or logo, colour, address, Google texts, products, and whether it appears in the filters, the header menu and the home page. Old addresses keep working after a change. One without products stays out of the menu until it has some.

## Product finder

At most six questions, one per screen, with one tap each. A question is only asked if its answer changes the result: a child gets other questions than an adult. The result is a routine with one product per step (brush, toothpaste, between the teeth, mouthwash), a reason for each, and a total that stays inside the chosen budget. Visitors can swap or leave out a product and change any answer. Leaving a phone number is optional and comes last.

- **Which product fits which answer** is set per product (پیشنهاد در فرم). It was filled in only from titles, treatments and descriptions. Chlorhexidine and weekly fluoride rinses, medium brushes and products with conflicting descriptions are left out.
- **Which step a type belongs to** is set per type (نوع، درمان، برند).
- The notices to see a dentist follow the NHS pages on [toothache](https://www.nhs.uk/symptoms/toothache/), [gum disease](https://www.nhs.uk/conditions/gum-disease/), [mouth ulcers](https://www.nhs.uk/conditions/mouth-ulcers/) and [children's teeth](https://www.nhs.uk/live-well/healthy-teeth-and-gums/taking-care-of-childrens-teeth/). Soft bristles and "the best tool is the one you use every day" follow the [ADA](https://www.ada.org/resources/ada-library/oral-health-topics/home-care).
- **A dentist must approve the rules and texts before the real shop opens.**

## Colours

Pastel backgrounds with dark text. Lilac leads, mint supports, and each category has its own pastel, used for its circle, page band and product tiles (change it in the admin panel).

Buttons:

- **Apricot**: adding to the cart and paying, plus the one main button in the hero
- **Teal**: moving forward everywhere else
- **Outline**: the alternative choice

## Images

Upload photos in the admin panel. Each one is converted to WebP in the browser at up to five widths (320 to 1920 px), and visitors download only the size their screen needs. The photos in `images/` were prepared the same way.

## What the prototype cannot show

- Uploads and edits stay in the browser that made them. Other visitors do not see them.
- Pages are drawn in the browser and marked `noindex`, so Google will not list them. The article SEO fields, preview and structured data are ready to move to the real shop, which will serve real pages.

## Try the flows

Use the role menu at the top of the page. Clinic codes: `NIK10` and `MEHR`. A clinic link looks like `/#/c/NIK10`.
