# visuals-023 supplied private assets

This folder preserves the supplied `NIKAN-023.zip` files byte-for-byte, outside `public/`, `dist/` and production builds:

- `4A-Flat-Reels.png` — authentic page 8 image of 4A sterilization flat reels (family 4AFR) from the official 4A Medical Product Catalogue. SHA-256: `956a592dc51883a76dbc2dd1b522304aa4c4b3cdd459accba81b464b56497850`.
- `MARGAL-Concept.png` — owner-supplied MARGAL conceptual packaging artwork. It is a design study only, not a real product photo. SHA-256: `b903fdc6a86bd391f2f179a5c727f1c0be0dd45b17ffd0a888b43bc63e5bbf2f`.
- `PROMPT-023.md` and `SHA256SUMS.txt` — supplied prompt and checksums (`dcd68db7c68e987149d638e53a55bf9e0bace926b0674a1bf9579b04dba9f599` for the prompt).

Both images are rendered only through the single private image mapping `PREVIEW_IMAGES` in `editorial/products/preview-data.mjs`. Every mapping entry uses the default `approvalStatus: "unapproved"` unless the owner explicitly records approval. Replacing a file does not approve it.

The existing card/detail WebP `media/products/4a/4a-sterilization-flat-reel.webp` was compared with `4A-Flat-Reels.png`: it is the same genuine photograph at lower resolution, so it remains unchanged for the product card/detail. The supplied PNG replaces the decorative three-roll SVG only in both private preview heroes.

Public replacement of the decorative site hero SVG with the 4A photograph is **pending owner approval** and has not been changed in public pages.

## راهنمای ساده جایگزینی (فارسی)

1. برای جایگزینی طرح بسته‌بندی، فایل `MARGAL-Concept.png` را در همین پوشه با تصویر جدید و همان نام جایگزین کنید؛ یا در `editorial/products/preview-data.mjs` شناسه `PREVIEW_CONCEPT_IMAGE_ID` / ورودی مربوط در `PREVIEW_IMAGES` را به فایل جدید وصل کنید.
2. برای جایگزینی عکس واقعی رول‌ها، فایل `4A-Flat-Reels.png` را با همان نام عوض کنید یا ورودی `4a-flat-reels-hero` را در همان نگاشت تغییر دهید.
3. متن جایگزین (alt) هر زبان، `kind` و `source` را در همان ورودی نگاشت به‌روز کنید.
4. وضعیت تأیید را دستی و فقط پس از تأیید صریح مالک تغییر دهید. جایگزینی تصویر یا طرح، تأیید انتشار محسوب نمی‌شود و مقدار پیش‌فرض `approvalStatus: "unapproved"` است.
5. سپس `npm run build:product-preview` و `npm run verify:product-preview` را اجرا کنید و `NIKAN-Products-023.zip` را بازبینی کنید.
6. تا قبل از تأیید انتشار، این فایل‌ها را در `public/`، `src/content/` یا مسیرهای عمومی قرار ندهید.
