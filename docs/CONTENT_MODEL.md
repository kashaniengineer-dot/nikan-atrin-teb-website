# Content Model

## Common fields
- `contentId`: stable ID connecting translations.
- `locale`: `fa` or `en`.
- `status`: `draft`, `published` or `archived`.
- `publicationApproved`: boolean. Required for public visibility.
- `seo`: localized title, description and canonical path.

## Products
Stable product ID, localized names, brand, manufacturer, category, subcategory, variants, images with provenance, documents, related products and articles, market-specific regulatory information, regulatory verification and expiry dates, commercial availability and publication approval.

### Variant fields
REF, GTIN, IRC and IMD are stored as strings. Dimensions and technical attributes are variant-specific. Country of manufacture and applicable sterilization methods are stored per variant.

## Articles
Author, real reviewer, publication and revision dates, verified references with URLs, applicable standards and editions, educational limitations, safety notices, editorial review status, translation review status, related topics and products.

## Standards
Code, title, edition, organization, URL, summary.

## Glossary
Term, definition, references, related terms.

## Authors
Name, credentials, affiliation, bio.

## Tools
Title, description, tool type.

## Rules
- IRC numbers and historical active status are not proof of a currently valid license.
- Unknown information stays unknown.
- Unreviewed scientific drafts never appear on the public site.
