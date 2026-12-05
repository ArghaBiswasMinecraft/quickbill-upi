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
- **Quick Actions**: High-resolution A4 PDF export (`<InvoiceNumber>.pdf` via `html2pdf.js`), WhatsApp payment summary share (`wa.me`), Invoice History & Business Presets, and Reset / New Invoice.

## Deploy on Netlify / Cloudflare Pages
- **Netlify:** Push to GitHub and connect the repo (`netlify.toml` sets `publish = "."` and `functions = "netlify/functions"`), then add `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` under **Environment variables**.
- **Cloudflare Pages (static):** Set **Build command** to *(none)* and **Build output directory** to `/` (or `.`).
