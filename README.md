# NestScale (HydStay) — Hyderabad Zero-Paywall Flats, Flatmates & PGs

A fast, mobile-first, zero-brokerage, zero-paywall web app for finding flats, male/female flatmate replacements, Male/Female/Co-live PGs, couple-friendly and pet-friendly homes in Hyderabad.

## Key Features
- **Rich Hyderabad Filters:** Flatmate/Replacement, Full Flat, Male PG, Female PG, Co-live PG, Couple-friendly, Pet-friendly, Food included, Gated/Ungated/Standalone society types, area & society search, company badges, rent slider, lifestyle tags, and amenities.
- **Buyer-First Listing Detail Page:** Photo gallery, optional walkthrough video, full monthly cost breakdown, 1-click free Phone & WhatsApp reveal (hidden when marked Sold Out), share link, and report action.
- **Free-Tier Optimizations:**
  - Client-side WebP image compression (`1280px` full + `420px` thumbnail) before upload.
  - Lazy-loaded thumbnails & paginated feed loading.
  - Firestore IndexedDB offline persistence to cut repeat reads.
  - Immutable cache headers in `firebase.json`.
- **Minimalist "My Posts" View:** Quick **Sold Out**, **Renew (+30 days)**, and **Delete** controls with 30-day availability check banner. Deleting removes extra photos and walkthrough video from Storage while retaining only the main cover photo.
- **Seekers Board:** Two-way matching board for flat & PG hunters.

## Local Development
```bash
npm install
npm run dev
```

Runs out of the box with Hyderabad seed data (no API keys required). To connect Firebase, copy `.env.example` to `.env` and fill in your Firebase project keys.

## Deploy to Firebase Hosting
```bash
npm run build
npx firebase-tools deploy --only hosting,firestore:indexes
```
