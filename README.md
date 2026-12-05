# QuickBill UPI

Zero-backend instant GST invoice & dynamic UPI QR code generator for Indian freelancers, tutors, and small businesses.

## Features
- **Business & UPI Setup**: Business/Freelancer Name, Phone/Email, optional GSTIN, UPI ID (`pa`), saved presets, and Pro-unlocked Brand Logo upload (Base64 stored in `localStorage`).
- **Client & Invoice Metadata**: Client Name/Contact, auto-incrementing Invoice Number, Invoice Date, Due Date, and strict Indian Rupee (`₹`, `en-IN`) formatting.
- **Dynamic Line Items & Tax Calculator**: Add/edit/delete line items with live Subtotal, Discount (`₹`), GST (`0%`, `5%`, `12%`, `18%`, `28%`), Taxable Value, and Grand Total.
- **Live Scannable UPI QR Code**: Generates `upi://pay?pa=<UPI_ID>&pn=<BIZ_NAME>&am=<TOTAL>&cu=INR&tn=<INVOICE_NUM>` using `qrcodejs`.
- **Authorized Signature**: Draw a signature using mouse/trackpad/touch on a high-DPI canvas pad or upload a signature image, rendered directly on the A4 invoice and PDF export.
- **Free vs. Pro (`₹299` One-Time)**:
  - Free tier adds a subtle footer watermark on preview & PDF exports.
  - Pro unlock verifies a unique single-use Razorpay Payment ID (`pay_...`) via Netlify Function (`netlify/functions/verify-payment.js`) + `@netlify/blobs` (`redeemed-licenses` store) to prevent key sharing, removes the watermark, unlocks Brand Logo upload, and auto-saves business details in `localStorage`.
- **Cross-Device Cloud Sync (Supabase)**: Optional Google Sign-In & Email Magic Link syncs Pro status, business profile, logo, signature, presets, and invoice history across devices via Postgres + Row Level Security (`supabase/schema.sql`).
- **Quick Actions**: High-resolution A4 PDF export (`<InvoiceNumber>.pdf` via `html2pdf.js`), WhatsApp payment summary share (`wa.me`), Invoice History & Business Presets, and Reset / New Invoice.

## Enable Supabase Cloud Sync (Optional)
1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** in Supabase and run [`supabase/schema.sql`](supabase/schema.sql) (creates `profiles`, `business_presets`, and `invoices` with Row Level Security and explicit `authenticated` grants).
3. In **Authentication → Providers**, enable **Email** (Magic Link) and optionally **Google**. Add your site URL (e.g. `https://quickbill-upi.netlify.app`) to **Authentication → URL Configuration → Site URL & Redirect URLs**.
4. Paste your **Project URL** and **Publishable / Anon Key** into [`js/supabase-config.js`](js/supabase-config.js) (or connect directly via the in-app **Sync** modal), then push to GitHub.
5. *(Optional automatic Pro unlock)* Deploy [`netlify/functions/razorpay-webhook.js`](netlify/functions/razorpay-webhook.js) on Netlify and set `RAZORPAY_WEBHOOK_SECRET`, `SUPABASE_URL`, and `SUPABASE_SERVICE_ROLE_KEY` in Netlify environment variables.

## Deploy on Cloudflare Pages
1. Push this directory (`quickbill-upi`) to a GitHub/GitLab repository, or upload directly via Cloudflare Pages Direct Upload (`npx wrangler pages deploy .`).
2. Set **Build command** to *(none)* and **Build output directory** to `/` (or `.`).
3. Deploy — zero backend or environment variables required.
