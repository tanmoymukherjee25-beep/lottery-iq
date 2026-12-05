# Lottery IQ — Stage 3

Mobile-first PWA foundation with individual ticket generation and local IndexedDB storage.

## Stage 3 features
- Keeps Stage 2 IndexedDB stores and existing purchase drafts; upgrades schema to v2 by adding `tickets`.
- Supports 5, 20, 25, 30, 50, 100 and 200 ticket bundle patterns plus manual ticket entry.
- Validates ticket prefix, allowed alphabet (A, B, C, D, E, G, H, J, K, L), five-digit main number, quantity and within-purchase duplicates.
- Uses a single IndexedDB transaction for draw, purchase and individual ticket records; unique draw+ticket index prevents duplicate tickets for the same draw.
- JSON export now includes schedule, purchases, individual tickets, draw records and settings.

## Bundle inputs
- 5: 1 prefix, 1 main number, 5 selected alphabets.
- 20: 1 prefix, 2 main numbers, all 10 alphabets.
- 25: 1 prefix, 5 consecutive ascending main numbers, 5 selected alphabets.
- 30/50/100/200: respectively 3/5/10/20 unique prefixes, 1 main number, all 10 alphabets per prefix.
- Prefixes are entered explicitly; the app does not invent prefix sequences.

## Deploy
Upload the contents of this folder to the existing `lottery-iq` repository's `main` branch, replacing the matching app files only after exporting a JSON backup. GitHub Pages serves the app over HTTPS.

## Important
This is a local-first tracker, not a lottery prediction tool. Stage 3 does not yet include OCR, result entry, prize matching, alerts, analytics, or cloud backup. Test using dummy data before entering real purchases.
