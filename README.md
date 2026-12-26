# Raydent

Clickable prototype of the Raydent (raydent.ir) dental hygiene shop, in Persian. It is for testing the design and flows before the real shop is built.

**Everything is simulated.** There is no server: products, users, orders and wallets live in each visitor's own browser. SMS codes appear on screen and no payment is taken. Role checks run in the browser, so this must not be used as the live shop.

## Run it

There is no build step. Any static server works. This one also sends the security headers:

```bash
node tests/serve.js 8000
```

On Vercel, import the repository with the framework preset **Other**, no build command, and the root folder as output.

## Files

- `index.html`: page shell
- `style.css`: design. Colours, buttons and spacing are at the top
- `js/products.js`: the products of the current shop, converted from its export: name, type, treatment, brand, price in toman, stock, description and photos, plus the groups of sizes and colours
- `js/data.js`: sample clinics, people and articles, types, treatments and brands, option groups, prices and clinic rules, addresses, and which answers of the product finder lead to which product (`FITS`)
- `js/media.js`: image upload, WebP conversion and responsive image tags
- `js/ship.js`: cities, distances, shipping prices, the address window and the maps
- `js/stock.js`: inventory. Every stock change goes through `mv()`, which logs it and uses the batch that expires first
- `js/search.js`: search and the suggestions under the search field
- `js/orders.js`: orders, the state of each item in a clinic order, requests to Raydent, shares and refunds
- `js/shop.js`: the pages customers see, including filters, reviews and articles
- `js/quiz.js`: the product finder: questions, rules, dentist notices and its screens
- `js/home.js`: the home page and its parts
- `js/editor.js`: HTML clean-up, page titles, descriptions and structured data
- `js/cms.js`: the text editor, SEO checks, photo and product windows. Downloaded only by people who write or manage
- `js/clinic.js`: the clinic panel and its sales and money reports, and the clinic pages of the admin panel
- `js/admin.js`: the rest of the admin panel, downloaded only by people who open it
- `js/app.js`: header menu, page drawing and what each button and form does
- `fonts/`: IRANYekanWeb, a commercial typeface. Its licence comes from fontiran.com and does not cover reuse by others
- `lib/`: [Leaflet](https://leafletjs.com) (BSD-2-Clause) and Neshan's version of it (ISC), downloaded only when a map opens
- `images/`: AI-generated photos for the hero, categories and articles
- `tests/`: end-to-end checks (they need `npm i --no-save playwright` and can run at the same time)
  - `flow.js`: shopping, filters, the product finder and reviews
  - `orders.js`: product codes, search and clinic orders
  - `panel.js`: shipping, home page, menus, products, stock and articles in the admin panel
  - `manage.js`: page SEO, clinics, codes, doctors and users
- `tests/serve.js`: serves the site with the headers of `vercel.json`

## Products from the old shop

Only what the export really contained was imported. Buying price, weight, size, discounts, ratings and doctor badges are empty, and the shop hides those parts until they are filled in. Types, treatments and brands follow the owner's own list. The export only had category numbers, so products were matched to that list by number and title.

Product photos still load from the old shop's file server. Upload them in the admin panel, or move them, **before the old shop is closed**. A photo that cannot be loaded is replaced by a tile with the brand name.

## Product codes and search

Every product has the five-digit code of the old shop. Customers see it in the product's information, not in its name. The barcode is shown in the admin panel only. Both are edited in the product form, where the next free code of a type can be filled in. A code belongs to one product. Colours of the same product may share it.

Search looks at the code, the barcode, the name, the brand, the type, the treatment and the details, with Persian or English letters and digits. Every word has to match. If nothing matches, small typing mistakes and a forgotten keyboard language (`ls,h;` for «مسواک») are put right, and the page says so. Other spellings of a brand, type or treatment are kept in its own form (نوع، درمان، برند). The admin panel and the product window use the same search.

In this prototype the barcodes are part of the public script. In the real shop they must stay on the server.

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

## Shipping

The price depends on how far the customer is. The admin panel (ارسال) has everything the owner can change, and every change is saved at once:

- **Where parcels leave from**, chosen on the map. Rings show how far each method goes.
- **Methods**: any number, each with its own distance steps and prices, a price per kilometre beyond the last step, a price per extra kilo, a free-shipping amount, a minimum order, the provinces it serves, and whether the carrier is paid on delivery.
- **A tester** that shows what each method would cost for any city, amount and weight.

The three methods in the prototype and their prices are **samples**, and so is the origin (the centre of Tehran).

Customers pick a point on the map, use their own location, or choose one of 138 cities. Signed-in customers keep several addresses. The price is worked out again when the order is placed. Distance is the straight line multiplied by a road factor (1.3 at first). Products have no weight yet, so each counts as 200 g until a weight is entered.

**Map provider**: OpenStreetMap for this prototype. For the real shop choose Neshan (نشان) in the admin panel and enter a *web* key made at platform.neshan.org, limited to your own domain, because a web key is visible in the browser. Service keys, such as those for road distances, belong on the server and never in this code. If the map cannot load, choosing a city still works.

Coordinates of the cities come from [Wikidata](https://www.wikidata.org) (CC0).

## Home page

The admin panel (صفحهٔ اصلی) edits the top of the page, changes the order, titles and visibility of every part, adds rows of products (by type, treatment, brand, need, price or by hand) and edits the questions. Best sellers, ratings and discounts appear by themselves once there is real data. Sold-out products are left out.

## Products, texts and SEO

- **Choosing products**: every place that needs a product opens the same window with photos, search and types. In code: `pf(name, ids)` draws the field and `pickP()` opens the window.
- **Texts**: products, types, treatments, brands and articles share one editor, with headings, lists, links, photos and product cards. Pasted code is removed by `clean()`.
- **SEO**: products, types, treatments, brands, articles and fixed pages each have a main keyword, Google title and description, address, sharing photo, and a switch to stay out of Google. The checks run while typing and give a score out of 100. The score is Raydent's own guide, not a Google number. Google's rules behind the checks: [starter guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide), [images](https://developers.google.com/search/docs/appearance/google-images), [links](https://developers.google.com/search/docs/crawling-indexing/links-crawlable).
- **Photo descriptions** (alt text) are set on each photo, or in one list under عکس‌ها.
- **Doctor analysis**: one per product, written in the product form under the name of a verified doctor. It shows in its own box, and disappears if that person is no longer a doctor.

## People and clinics

- Only an admin makes someone a doctor. Customers see no request form.
- A clinic is added with its panel login and code in one form. It can be removed once it has no open orders or payouts. Its stock then goes back to Raydent and its codes are deleted.
- Removing a user keeps their orders without a name. Their articles go to the admin or are removed too, as chosen in the window.
- The clinic panel shows units sold online and in person, amount and share per product and month, what Raydent owes, what the clinic owes from in-person sales, payouts, stock, codes, and an Excel file (CSV).

## Orders with a clinic code

With a clinic code active the whole shop stays open. What that clinic has comes first, and its discount applies to every product. At checkout the cart is compared with the clinic's stock. For an item it does not have, up to three similar items from the clinic are suggested: the admin's own choice first, then another size, then the closest product of the same type. Items for children, orthodontic wires or implants are never offered for one another. The customer can also keep the item and collect it later. Everything is paid at once and handed over in the clinic. For delivery at home the customer removes the code.

Each item has its own state (`line.s`):

| State | Meaning |
| --- | --- |
| `ok` | set aside in the clinic, the patient can collect it |
| `wait` | the clinic does not have it. It is reserved at Raydent if there is stock |
| `req` | the clinic asked Raydent for it |
| `sent` | Raydent sent it |
| `got` | handed over |
| `back` | refunded to the wallet |

- The patient's five-digit code opens the order in the clinic panel. The clinic marks each item as delivered or pending, also for part of a quantity. The code changes after every visit.
- Marking a ready item as pending means the clinic does not have it, so its count is corrected and the correction appears in the stock history.
- A pending item is asked for with one button, or Raydent sends it without a request. If the clinic gets it another way, it can use its own stock.
- When an item is ready, the patient gets a text message (shown on the order in this prototype).
- The clinic sees the patient's name and mobile number only while the order is open.
- The clinic's share is paid per delivered item, so one order can lead to several payments.
- The admin can refund any part of an order that has not been settled.

In the real shop the server must check the delivery code and limit wrong attempts.

## Colours

Navy `#1C2D47` and orange `#E48F09` with charcoal text `#2B2F36`, all set at the top of `style.css`. White on this orange is too faint to read (2.5:1), so orange buttons carry navy text (5.4:1) and orange text on white uses a deeper shade, `#94570A`.

- **Orange**: adding to the cart and paying, plus the one main button in the hero
- **Navy**: moving forward everywhere else
- **Outline**: the alternative choice

Products always stand on one light neutral (`--tile` in `style.css`). The colour of a product type is used only for its round picture and the top of its own page.

Motion follows what a person does and is switched off for visitors who ask their device for less motion.

## Waiting

Wherever people have to wait, the smile of the logo fills slowly. It appears only after a short moment, so a fast page never flickers. It covers the first opening of the site, the panels, product and article photos, maps, "my location" and photo uploads.

In the code: `wait('text')` for a whole page or panel, the class `busy` on a button or an upload, and `toast('text',true)` for a message that stays until the next one. The real shop should use the same three while it waits for the server, the SMS code and the bank.

## Security headers

`vercel.json` limits where scripts, images and connections may come from. A new outside service has to be added there first. When the shop moves to its Iranian host, the same headers go into that server's configuration.

## Images

Upload photos in the admin panel. Each one is converted to WebP in the browser at up to five widths (320 to 1920 px), and visitors download only the size their screen needs. The photos in `images/` were prepared the same way.

## What the prototype cannot show

- Uploads and edits stay in the browser that made them. Other visitors do not see them.
- Pages are drawn in the browser and marked `noindex`, so Google will not list them. The article SEO fields, preview and structured data are ready to move to the real shop, which will serve real pages.

## Try the flows

Use the role menu at the top of the page. Clinic codes: `NIK10` and `MEHR`. A clinic link looks like `/#/c/NIK10`.
