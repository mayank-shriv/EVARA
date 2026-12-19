# Evara

A React and Vite storefront for a fragrance house in Kanpur. All browsing, recommendations and shopping interactions run locally in the frontend. The demo checkout clears the bag without sending any order or taking payment.

## Local development

Use Node.js 22.12 or newer. Run `npm ci` after downloading the project, then `npm run dev`. Open the local URL Vite prints. Run `npm test` for the tests or `npm run build` for a static production build in `dist/`. Run `npm run preview` to serve that build locally.

## Render Web Service

Use `npm ci --include=dev && npm run build` for the build command and `npm start` for the start command. The existing `npm run dev` start command also works on Render. Both serve only the contents of `dist/` over HTTP on `0.0.0.0` using Render’s `PORT` (default `10000`). If the build is missing, the server runs Vite’s build once at startup. This requires the development dependencies to be installed.

## Updating the brand

- Change the temporary text wordmark in `Wordmark` in [src/App.jsx](src/App.jsx) and replace [public/evara.svg](public/evara.svg) when the logo arrives.
- The headline, carousel copy and draft story are in [src/App.jsx](src/App.jsx). The generated bottle labels are part of the photographs.
- Replace sample names, notes, whole-rupee prices and scent recommendations in [src/catalog.js](src/catalog.js). The first four products appear under Signature Scents. The catalogue uses one 50 ml size and a demo limit of ten bottles per scent.
- Place product photos in [public/images](public/images) with matching product IDs. Campaign files use the prefixes `hero-` and `mobile-`. The [image prompts](docs/campaign-prompts.md) document the original imagery.

The website stores shopping bag quantities and favourite IDs locally under `evara.shop.v1`. It continues to work in memory if storage is disabled. The images and fonts are served locally.
