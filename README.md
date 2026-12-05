# Lottery IQ — Stage 3.1

Purchase-validation and alphabet-selection update, based on the current Stage 3 source.

## Changes
- Preset bundle quantity is calculated from selected bundle and locked.
- Manual entry is a separate mode; quantity is derived from count of entered ticket rows and is read-only.
- Alphabet group is selected from a dropdown: Group 1 (A–E), Group 2 (G,H,J,K,L), or Group 3 (all 10).
- 5- and 25-ticket bundles require explicit Group 1 or Group 2 selection.
- 20/30/50/100/200-ticket bundles force Group 3 and disable the selector.
- The generator validates the expected ticket count, prefix count, five-digit main numbers, sequence for 25 tickets, permitted alphabets, format and duplicates.
- Purchase save is separated into preview and explicit confirmation. Ticket values can be corrected in the preview; final validation is repeated before storage.
- Purchase, draw and ticket writes remain one IndexedDB transaction. A unique draw+ticket key prevents duplicate tickets for the same draw.
- Service worker cache key bumped to v2 to avoid serving stale Stage 3 assets.

## Bundle inputs
- 5: 1 prefix, 1 main number, Group 1 or Group 2.
- 20: 1 prefix, 2 main numbers, Group 3.
- 25: 1 prefix, 5 consecutive ascending main numbers, Group 1 or Group 2.
- 30/50/100/200: respectively 3/5/10/20 unique prefixes, 1 main number, Group 3.
- Prefixes are entered explicitly; no prefix sequence is invented.

## Deployment
Upload the six files to the root of the existing Lottery IQ repository. Export a JSON backup before updating. Existing IndexedDB stores and Stage 2 purchase drafts are retained.

## Test checklist
Test all bundle sizes, group restrictions, quantity lock, manual-entry row counting, malformed numbers, invalid prefixes, duplicate tickets, review edits, and duplicate existing ticket in the same draw. Test with dummy data first.

OCR, result entry, prize matching, alerts, analytics and cloud backup are not included in this update.
