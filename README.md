# TrendLama

A clothing store built with Next.js, with almost 200 products for women, men and kids. Search and filter the range, pick a colour and size, and check out as a guest.

**Live demo:** https://trendlama-shop.vercel.app/

> This is a portfolio project. Products are defined in code and the payment step is a UI demo. No real payments are processed.

## Features

- **Search and filters:** search by name, category, colour or who it is for ("mens shoes" works), filter by department, category, size and colour, sort by date or price. Every filter lives in the URL, so results can be shared and the back button works.
- **Departments:** women, men and kids, each with its own categories and sizes. A choice that makes no sense in a new department is dropped.
- **Long lists stay fast:** 24 products at a time, and the place in the list is kept when you go back.
- **Applied filters:** each active filter is shown above the results and can be removed on its own.
- **Product page:** a photo per colour, size selection with a clear error if it is missing, quantity, add to bag or buy now.
- **Bag:** change quantities, remove with undo, apply a promo code (`TREND10`) and see how far you are from free shipping. Saved in the browser as references, so names and prices always come from the catalog.
- **Guest checkout:** delivery, then payment. The address survives a refresh and card details are never stored.
- **Card checks:** number checksum, expiry date and security code, with a one-click test card.
- **Order confirmation** with an order number and summary.
- **Saved items** page.
- **Accessible:** real buttons and labels, visible focus, announced results and errors, reduced motion support.

## How it is built

| Area | Technology |
| --- | --- |
| Framework | Next.js 15 (App Router) and React 19. Every page is prerendered |
| Language | TypeScript |
| Styling | Tailwind CSS v4, rules in `DESIGN.md` |
| State | Zustand with `persist`: bag, saved items, checkout |
| Forms and validation | React Hook Form and Zod |
| Tests | Vitest: product data and photos, search, filters, totals, bag, card and form rules |
| Hosting | Vercel |

## Project structure

```
src/
  app/          Pages: home, products, products/[id], cart, checkout, order, saved
  components/   UI, one component per file
  data/         products.ts (catalog and helpers), range.ts (one line per product)
  lib/          Search and filters, pricing, card checks, storage
  stores/       Zustand stores
tests/          Vitest
```

## Run it locally

```bash
git clone https://github.com/Mohand-Hisham/trendlama-shop.git
cd trendlama-shop
npm install
npm run dev
```

Open http://localhost:3000. Build for production with `npm run build` and `npm start`, and run the tests with `npm test`.

## Photos

Most product photos come from the [Clothing Dataset](https://github.com/alexeygrigorev/clothing-dataset) by Alexey Grigorev and its contributors, released into the public domain (CC0). The backgrounds were removed, and some extra colours were made from the same photo. Product names, prices and descriptions are invented.

## Author

Mohanad Hisham: [LinkedIn](https://www.linkedin.com/in/mohand-hisham) | [GitHub](https://github.com/Mohand-Hisham)
