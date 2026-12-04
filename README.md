This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/pages/api-reference/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `pages/index.js`. The page auto-updates as you edit the file.

[API routes](https://nextjs.org/docs/pages/building-your-application/routing/api-routes) can be accessed on [http://localhost:3000/api/hello](http://localhost:3000/api/hello). This endpoint can be edited in `pages/api/hello.js`.

The `pages/api` directory is mapped to `/api/*`. Files in this directory are treated as [API routes](https://nextjs.org/docs/pages/building-your-application/routing/api-routes) instead of React pages.

This project uses [`next/font`](https://nextjs.org/docs/pages/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn-pages-router) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/pages/building-your-application/deploying) for more details.
# shop

## API configuration

All storefront data is loaded from Bazaar whitelisted methods on the deo Frappe
site:

- Default API base: `http://deo:8001/api/method/`
- Default asset origin: `http://deo:8001/`

Override either value with environment variables:

```bash
NEXT_PUBLIC_BAZAAR_API_URL=http://deo:8001/api/method/
NEXT_PUBLIC_BAZAAR_ORIGIN=http://deo:8001/
```

The app sends Frappe session cookies (`withCredentials`) and uses a persistent
browser ID for guest carts. When the frontend and Frappe run on different
origins, configure the Frappe site's `allow_cors` setting for the frontend
origin.

Service modules live in `src/api/` (`catalog`, `cart`, `checkout`, `payments`,
`blog`) and share the response helpers in `src/api/helpers.js`. Products, carts,
orders, payments and pickup stations come from the `BAZ *` DocTypes; blog posts
use `BAZ Blog Post` with `post_type` set to `Blog` and `status` set to
`Published`.

