# TrendLama

A responsive online clothing store built with Next.js. Shoppers can browse products, filter and sort them, pick a size and color, manage a cart, and move through a validated checkout.

**Live demo:** https://trendlama-shop.vercel.app/

> This is a portfolio project. Products are defined in code and the payment step is a UI demo. No real payments are processed.

## Features

- **Product catalog:** grid of products with name, short description, sizes, colors and price.
- **Category filtering:** filter the grid by category (t-shirts, jackets, shoes and more) from the category bar or the URL.
- **Sort control:** a sort dropdown (newest, oldest, price) on the all-products page, and a search box in the navbar. Both are UI only for now; wiring them to the product list is on the to-do list.
- **Product page:** full description, size and color selection, quantity control and add to cart.
- **Shopping cart:** add and remove items, with the cart saved in the browser so it survives a refresh.
- **Multi-step checkout:** cart, then shipping address, then payment, with the active step kept in the URL.
- **Form validation:** shipping and payment forms are validated with schemas (required fields, email format, phone digits, card number length, MM/YY expiry, CVV).
- **Responsive layout** for mobile and desktop.

## How it is built

| Area | Technology |
| --- | --- |
| Framework | Next.js 15 (App Router) and React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| Cart state | Zustand with `persist` middleware (`src/stores/cartStore.ts`) |
| Forms and validation | React Hook Form and Zod (`src/types.ts`) |
| Feedback | react-toastify notifications |
| Icons | lucide-react |
| Hosting | Vercel |

## Project structure

```
src/
  app/
    page.tsx          Home page with category filter and product grid
    products/[id]/    Product details page
    cart/             Cart and checkout steps
  components/         Navbar, footer, product list, filters, search, shipping and payment forms
  stores/             Zustand cart store
  types.ts            Shared types and Zod schemas
```

## Run it locally

```bash
git clone https://github.com/Mohand-Hisham/trendlama-shop.git
cd trendlama-shop
npm install
npm run dev
```

Open http://localhost:3000. Build for production with `npm run build` and `npm start`.

## Author

Mohanad Hisham: [LinkedIn](https://www.linkedin.com/in/mohand-hisham) | [GitHub](https://github.com/Mohand-Hisham)
