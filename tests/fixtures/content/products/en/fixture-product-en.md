---
contentId: fixture-product
locale: en
title: "Fixture product"
description: "Temporary integration-test product."
brand: fixture-brand
manufacturer: "Fixture Manufacturer"
category: fixture-category
variants:
  - ref: "FIX-REF-1"
    gtin: "00000000000001"
    dimensions:
      length: "10 cm"
      width: "5 cm"
    technicalAttributes:
      - name: "Fixture attribute"
        value: "1"
        unit: "cm"
    countryOfManufacture: "Fixtureland"
    sterilizationMethods:
      - "steam"
    commercialAvailability: "on_request"
    regulatoryVerification:
      status: pending
images:
  - url: "/media/fixture-approved-image.svg"
    alt: "Approved fixture image"
    provenance: "Fixture company-owned asset"
    publicationApproved: true
    rights:
      holder: "Nikan Atrin Teb"
      license: "company-owned"
      classification: company_owned
      verifiedAt: "2026-11-01"
  - url: "/media/fixture-unpublished-image.svg"
    alt: "Unpublished fixture image"
    provenance: "Fixture unpublished asset"
    publicationApproved: false
    rights:
      holder: "Nikan Atrin Teb"
      license: "company-owned"
      classification: company_owned
      verifiedAt: "2026-11-01"
documents:
  - type: technical
    url: "/media/fixture-approved-document.pdf"
    title: "Approved fixture document"
    publicationApproved: true
    rights:
      holder: "Nikan Atrin Teb"
      license: "company-owned"
      classification: company_owned
      verifiedAt: "2026-11-01"
  - type: other
    url: "/media/fixture-unpublished-document.pdf"
    title: "Unpublished fixture document"
    publicationApproved: false
    rights:
      holder: "Nikan Atrin Teb"
      license: "company-owned"
      classification: company_owned
      verifiedAt: "2026-11-01"
commercialAvailability: "on_request"
relatedArticles:
  - fixture-approved-original
relatedStandards:
  - fixture-standard
relatedGlossary:
  - fixture-glossary
status: published
publicationApproved: true
originalLocale: fa
isTranslation: true
translationReviewStatus: approved
translationApproval:
  sourceLocale: fa
  targetLocale: en
  approvedBy: "fixture-translation-editor"
  approvedAt: "2026-11-22"
---
