# SMARTORA Marketplace

SMARTORA — EVERYTHING. SMARTER. A luxury, global multi-vendor e-commerce marketplace supporting physical & digital products, multi-currency payments, and automated seller commissions.

## Cloudflare Workers deployment

This application uses Next.js with the OpenNext Cloudflare adapter. It is deployed as a dynamic Cloudflare Worker; do not use static export or the Pages static-site build preset. The adapter generates `.open-next/worker.js` and `.open-next/assets`, which are configured as the Worker entry point and static assets in `wrangler.jsonc`.

### One-time setup

1. Install dependencies with `npm install`.
2. Create or select the Cloudflare D1 database named `smartora-db`. Set its database ID in `wrangler.jsonc` by replacing `REPLACE_WITH_CLOUDFLARE_D1_DATABASE_ID`. The Worker binding name is `DB`, matching the application's existing D1 integration.
3. Set the required production secrets using Wrangler (never commit secret values), for example `npx wrangler secret put SESSION_SECRET`. Add payment-provider secrets such as `RAZORPAY_WEBHOOK_SECRET` and `STRIPE_WEBHOOK_SECRET` only when those integrations are configured. Preserve the existing environment variable names used by the application.
4. Apply the existing schema/migrations to the selected D1 database using the project's Drizzle migration workflow.
5. In Cloudflare's build settings, use `npm install` as the install command and `npm run deploy` as the deploy command. Do not use bare `wrangler deploy`, because the OpenNext build must first generate the Worker entry point and assets.

### Build and preview

- `npm run build` runs the standard Next.js production build.
- `npm run build:worker` builds the OpenNext Cloudflare Worker output.
- `npm run preview` builds the Worker and starts a local Wrangler preview.
- `npm run deploy` builds and deploys the Worker through the OpenNext adapter.

For local preview, configure local D1 data and required local variables/secrets in Wrangler's supported local development configuration. The existing dynamic API routes remain Worker routes; this project is not configured for static-only output.
