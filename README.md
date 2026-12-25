# TrendLama

A clothing store built with Next.js, with 230 products for women, men and kids. Search and filter the range, pick a colour and size, and check out as a guest or with an account.

**Live demo:** https://trendlama-shop.vercel.app/

> This is a portfolio project. Orders are saved, but payments run in Stripe's test mode or with a demo card: no real money moves and nothing is shipped.

## Features

- **Search and filters:** search by name, category, colour or who it is for ("mens shoes" works), filter by department, category, size and colour, sort by date or price. Every filter lives in the URL, so results can be shared and the back button works.
- **Departments:** women, men and kids, each with its own categories and sizes. A choice that makes no sense in a new department is dropped.
- **Long lists stay fast:** 24 products at a time, and the place in the list is kept when you go back.
- **Applied filters:** each active filter is shown above the results and can be removed on its own.
- **Product page:** a photo per colour, size selection with a clear error if it is missing, quantity, add to bag or buy now.
- **Bag:** change quantities, remove with undo, apply a promo code (`TREND10`) and see how far you are from free shipping. Saved in the browser as references, so names and prices always come from the catalog.
- **Guest checkout:** delivery, then payment. The address survives a refresh and card details are never stored.
- **Pay with Stripe:** Stripe's own card fields, styled like the rest of the shop. In test mode, so no real money moves. Optional.
- **Demo card:** number checksum, expiry date and security code, with a one-click test card.
- **Accounts:** sign up with an email and password or with Google, see your orders, change your name or password, connect Google, delete the account. Optional: guests can still check out.
- **Orders:** saved in MongoDB with an order number. Shoppers can find an order again with the number and their email.
- **Live stock:** every size of every colour has its own stock. Sizes that ran out can't be chosen, and the bag says so when something sold out in the meantime.
- **Reviews** only from people who ordered the product, one each.
- **Saved items** page.
- **Accessible:** real buttons and labels, visible focus, announced results and errors, reduced motion support.

## How it is built

| Area | Technology |
| --- | --- |
| Framework | Next.js 15 (App Router) and React 19 |
| Database | MongoDB with the official Node.js driver |
| Accounts | Better Auth: email and password, Google, sessions in MongoDB |
| Payments | Stripe Payment Element, in test mode |
| Language | TypeScript |
| Styling | Tailwind CSS v4, rules in `DESIGN.md` |
| State | Zustand with `persist`: bag, saved items, checkout |
| Forms and validation | React Hook Form and Zod |
| Tests | Vitest: 88 tests for products, search, totals, bag, forms, orders, payments, stock, reviews and accounts |
| Hosting | Vercel |

## Project structure

```
src/
  app/          Pages, and the API in app/api
  components/   UI, one component per file
  data/         The range the shop starts with
  lib/          Search and filters, pricing, card checks, calls to the API
  server/       The shop itself: MongoDB, a copy in memory, orders, stock and Stripe
  stores/       Zustand stores
scripts/        Fill the database
tests/          Vitest
```

## How MongoDB is used

| Collection | What is in it |
| --- | --- |
| `products` | The range. Colours and the stock of each size are inside the product, because they are always read together |
| `orders` | What was bought, at the price of that moment, and where it goes. Deleted after 30 days |
| `reviews` | One per order and product. Deleted after 30 days |
| `users`, `accounts`, `sessions` | Who has an account, how they log in, and where they are logged in now. Passwords are hashed |
| `limits` | Counts how often a visitor writes, so nobody can flood the shop. Deleted after an hour |

- **The server decides the price.** The browser sends ids, sizes and quantities. Prices, discount and shipping are worked out from the database.
- **An order is all or nothing.** Taking the stock and saving the order happen in one transaction. If one item sold out, nothing changes.
- **The last item is sold once.** Stock only goes down when enough is left, checked in the same step. A test sends 12 orders at the same moment for the last few items.
- **Paying twice places one order.** Each checkout has its own id, with a unique index on it.
- **The database checks too.** A rule on `products` refuses stock below zero.
- **Filters run in the database,** with an aggregation that finds which sizes, colours and categories are worth showing.

Without a connection string the shop runs on the built-in range in memory, so it works right after cloning. If the database can't be reached, people can still look around, and checkout explains that it isn't possible right now.

## How paying with Stripe works

1. The browser sends the bag. The server works out the total and prepares a payment for exactly that amount.
2. The card goes straight to Stripe, which asks the bank to **hold** the money. Card details never reach the shop.
3. The server takes the stock, saves the order and, as the last step, takes the money. All of it or nothing.

- **No order, no charge.** If something sold out while paying, the hold is let go. If the shopper closes the page, nobody takes the money and the hold ends by itself.
- **One payment, one order.** A payment only counts for the checkout it was made for, and only for the right amount.
- **Trying again is safe.** If the connection drops after paying, the next try uses the same payment.
- **Test keys only.** Nothing is shipped, so live keys are ignored and Stripe stays off.

## How accounts are kept safe

- **Passwords are never stored,** only a scrypt hash. Changing one logs out every other device.
- **Sessions are `HttpOnly` cookies,** so scripts on the page can't read them, and requests from other sites are refused.
- **Google is never added to an existing account by itself.** The shop sends no emails, so anyone could sign up with an address that isn't theirs. The owner logs in first, then connects Google on the account page.
- **An account only shows orders placed while logged in,** never every order with the same email.
- **Login tries are limited,** and a wrong password gets the same answer as an unknown email.
- **After logging in people only go to pages of this shop,** whatever the link says.

## Run it locally

```bash
git clone https://github.com/Mohand-Hisham/trendlama-shop.git
cd trendlama-shop
npm install
npm run dev
```

Open http://localhost:3000. Build for production with `npm run build` and `npm start`, and run the tests with `npm test`.

### Connect MongoDB

**On Vercel:** open the project, then Storage, and create a MongoDB Atlas database. Vercel adds `MONGODB_URI` to the project. The next deployment finds the empty database and fills it with the range.

**On your computer:**

1. Copy the connection string of your [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) cluster.
2. Copy `.env.example` to `.env.local` and paste the connection string there. This file is never committed.
3. Fill the database. Run this again whenever you want the whole range back with full stock:

```bash
npm run db:seed
```

### Accounts and Google

Set `BETTER_AUTH_SECRET` to a long random text, for example from `openssl rand -base64 32`. It signs the login cookies.

For the Google button, create an OAuth client of the type "Web application" in the [Google Cloud console](https://console.cloud.google.com/auth/clients), and add this redirect address for every place the shop runs:

```
http://localhost:3000/api/auth/callback/google
https://YOUR-DOMAIN/api/auth/callback/google
```

Then set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`. Without them the button is hidden and email login still works.

### Stripe

1. Create a free [Stripe](https://dashboard.stripe.com/register) account and stay in test mode.
2. Copy the two [test keys](https://dashboard.stripe.com/test/apikeys), and set `STRIPE_SECRET_KEY` (starts with `sk_test_` or `rkcs_test_`) and `STRIPE_PUBLISHABLE_KEY` (starts with `pk_test_`) in `.env.local`, or in the project settings on Vercel.
3. Build or deploy again, because the checkout page is made during the build.

No account yet? `npx @stripe/cli sandbox create --email you@example.com` gives test keys that work for 7 days, and a link to keep them.

Pay with `4242 4242 4242 4242`, any future date and made-up details. Other cards to try: `4000 0025 0000 3155` asks for a bank check, and `4000 0000 0000 9995` is declined. Without the keys the checkout only offers the demo card.

The database tests need a server with transactions, so a replica set or an Atlas cluster. They use their own database and delete it afterwards:

```bash
MONGODB_TEST_URI="mongodb://127.0.0.1:27017/?replicaSet=rs0" npm test
```

Without `MONGODB_TEST_URI` they are skipped, and the same rules are tested on the shop in memory.

## Photos

Almost all product photos come from [Unsplash](https://unsplash.com/license), which allows free use. [PHOTOS.md](PHOTOS.md) lists the source of each one. A few extra colours were made from the same photo. Product names, prices and descriptions are invented.

## Author

Mohanad Hisham: [LinkedIn](https://www.linkedin.com/in/mohand-hisham) | [GitHub](https://github.com/Mohand-Hisham)
