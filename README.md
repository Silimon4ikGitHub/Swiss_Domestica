# Swiss Domestica — clickable prototype

Static IT/DE catalogue + quote-request shop mockup for Swiss Domestica (Valposchiavo & Engadina). Concept D dark “night showroom” UI.

**No backend, no payment, no real email.** Prices and offers are demo-only.

## Open locally

```bash
python3 -m http.server 8765 --bind 127.0.0.1
```

Then open http://127.0.0.1:8765/

## Owner-editable content

| Content | File |
| --- | --- |
| Homepage hero, news, featured/offers | `data/home-content.js` |
| Products & demo CHF prices | `data/products.js` |
| UI strings IT/DE | `data/i18n.js` |

## Route to verify

Home → Catalogo → Lavastoviglie → filter width 45 → product → add to cart → IT→DE → change qty → Offerte anfragen → form → demo confirmation.

## Docs

- `OPEN_QUESTIONS.md` — company fact conflicts (address/phone)
- `SOURCES.md` — manufacturer product URLs
