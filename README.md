# Fashion Store

A single-seller clothing showroom built with Next.js App Router, Payload CMS and PostgreSQL. The seller manages products, photos, sizes, availability and contact details in the admin panel. Each published item has its own URL at `/item/<slug>`. Prices are stored in BYN kopecks.

## Local setup

1. Install Node.js 22.23.5 or another version supported by the `engines` field in `package.json`, along with npm and Docker with Linux container support.
2. Copy `.env.example` to `.env`. Use the same random alphanumeric database password in `POSTGRES_PASSWORD` and `DATABASE_URL`. Generate a separate random value for `PAYLOAD_SECRET`.
3. Run `docker compose up -d db`, then `npm ci` and `npm run dev`. To use an existing PostgreSQL server, set `DATABASE_URL` to its connection string and skip the Docker step.
4. Open the [admin panel](http://localhost:3000/admin) and create the first seller account. The [homepage](http://localhost:3000) links to the [collection](http://localhost:3000/collection).
5. Enter the showroom name and contact details in **Site Settings**. Upload photos in **Media** and enable public access for the ones you want to display. In **Products**, enter the item details, slug, price in kopecks and sizes, attach photos, then enable **Published**.

To add a sample jacket in development, run `npm run payload -- run scripts/demo.ts`. You can remove the demo item in the admin panel.

## Homepage

In **Site Settings**, set the showroom name, Instagram, Telegram and email. Use **Additional social links** for other profiles. Empty links are hidden.

Upload photos (JPEG, PNG or WebP) and videos (MP4 or WebM) to **Media**, add a text description and enable **Allow public access to this file**. In **Site Settings → Homepage photos and videos**, select the files in display order and save. Choose **Homepage media layout** to stack the files, use two columns, or feature the first file above a grid. Drag the tiles in **Layout preview** to arrange the photos and videos, then save Site Settings. Phones show a single column. Videos play on demand. A generated textile study appears when there are no public homepage files.

## Photo quality

Set **Photo quality** in **Site Settings** for uploaded showroom photos. Products inherit this setting unless you choose an override in **Products → Photo quality**. Standard uses quality 75. High uses 90 for large photos and 75 for thumbnails. Original serves the uploaded file directly at full resolution, including for thumbnails.

## Checks

Run `npm run generate:types`, `npm run generate:importmap`, `npm run typecheck`, `npm run lint` and `npm run build`. Payload synchronizes the PostgreSQL schema during local development. Prepare and apply migrations for deployment.

## Inquiries and delivery

Customers select an available size and provide one contact method (Telegram, phone or email). The seller can view submissions under **Inquiries** in the admin panel.

The next V2 milestone is seller notifications by email and Telegram. The shipping origin is Minsk. CDEK is a candidate for deliveries to Belarus and Russia. Rates and pickup options depend on the seller’s carrier agreement. The planned payment flow uses a payment link issued manually after the seller confirms availability and shipping.
