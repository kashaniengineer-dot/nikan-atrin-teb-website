import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import Ajv from "ajv";
import { parse as parseYaml } from "yaml";
import { z } from "astro/zod";
import {
  articleSchema,
  authorSchema,
  brandSchema,
  categorySchema,
  documentSchema,
  downloadSchema,
  glossarySchema,
  imageSchema,
  productSchema,
  referenceSchema,
  standardSchema,
  toolSchema,
  variantSchema,
} from "../src/content-schemas";
import { isPubliclyVisible, publicAssets } from "../src/lib/publication";

const root = process.cwd();
const rawConfig = fs.readFileSync(path.join(root, "public/admin/config.yml"), "utf8");
const config = parseYaml(rawConfig) as any;
const collections: any[] = config.collections;

const collectionSchemas: Record<string, any> = {
  products: productSchema,
  categories: categorySchema,
  brands: brandSchema,
  articles: articleSchema,
  standards: standardSchema,
  glossary: glossarySchema,
  tools: toolSchema,
  downloads: downloadSchema,
  references: referenceSchema,
  authors: authorSchema,
};

function shapeOf(schema: any): Record<string, any> {
  return schema.shape as Record<string, any>;
}

function fieldsOf(collectionName: string): any[] {
  return collections.find((collection) => collection.name === collectionName).fields;
}

function fieldNamed(fields: any[], name: string): any {
  return fields.find((field) => field.name === name);
}

function readPayload(name: string): any {
  return JSON.parse(fs.readFileSync(path.join(root, "tests/fixtures/cms", name), "utf8"));
}

describe("Sveltia CMS prototype validation", () => {
  it("validates public/admin/config.yml against the official Sveltia 5.8.0 schema", () => {
    const schema = JSON.parse(
      fs.readFileSync(path.join(root, "tests/schemas/sveltia-cms.schema.json"), "utf8"),
    );
    const ajv = new Ajv({ allErrors: true, strict: false, validateFormats: false });
    const validate = ajv.compile(schema);
    const valid = validate(config);
    expect(valid, JSON.stringify(validate.errors?.slice(0, 8))).toBe(true);
  });

  it("self-hosts the pinned CMS bundle with its MIT license and no CDN or credential use", () => {
    const index = fs.readFileSync(path.join(root, "public/admin/index.html"), "utf8");
    expect(index).toContain('/admin/vendor/sveltia-cms-5.8.0.js');
    expect(index).not.toMatch(/unpkg\.com|cdn\.jsdelivr|esm\.sh/i);
    expect(index).toContain('name="robots" content="noindex, nofollow"');

    const bundlePath = path.join(root, "public/admin/vendor/sveltia-cms-5.8.0.js");
    const licensePath = path.join(root, "public/admin/vendor/LICENSE.sveltia-cms-5.8.0.txt");
    const readme = fs.readFileSync(path.join(root, "public/admin/vendor/README.md"), "utf8");
    expect(fs.existsSync(bundlePath)).toBe(true);
    expect(fs.existsSync(licensePath)).toBe(true);
    expect(fs.readFileSync(licensePath, "utf8")).toContain("MIT License");

    const hash = crypto.createHash("sha256").update(fs.readFileSync(bundlePath)).digest("hex");
    expect(hash).toBe("fe7ededdebcfeffac0c10fd7504fcc1a24a37c522d295f3bb11ae3c090c73a31");
    expect(readme).toContain(hash);
    expect(readme).toContain("Version: `5.8.0`");
    expect(readme).toContain("License: MIT");

    expect(config.backend?.base_url).toBeUndefined();
    expect(rawConfig).not.toMatch(/^\s*(base_url|access_token|api_key|token|client_secret)\s*:/m);
    expect(rawConfig).not.toMatch(/ghp_[A-Za-z0-9]+|github_pat_/);
  });

  it("keeps editorial workflow stages and blocks single-click publishing", () => {
    expect(config.publish_mode.type).toBe("editorial_workflow");
    expect(config.publish_mode.stages).toEqual(["draft", "pending_review", "pending_publish"]);
    expect(config.publish_mode.direct_publish).toBe(false);
    expect(config.publish_mode.allow_incomplete_drafts).toBe(false);
    for (const collection of collections) {
      expect(collection.publish, `${collection.name} must set publish: false`).toBe(false);
    }
    expect(collections).toHaveLength(10);
    expect(config.media_folder).toBe("media");
    expect(config.public_folder).toBe("/media");
  });

  it("shares Persian labels/help and matches every CMS collection field to the content schema", () => {
    expect(config.i18n.structure).toBe("multiple_folders");
    expect(config.i18n.locales).toEqual(["fa", "en"]);

    for (const collection of collections) {
      const schema = collectionSchemas[collection.name];
      expect(schema, `missing schema for ${collection.name}`).toBeTruthy();
      const allowed = shapeOf(schema);
      for (const field of collection.fields) {
        if (collection.name === "articles" && field.name === "body") continue;
        expect(
          Object.prototype.hasOwnProperty.call(allowed, field.name),
          `${collection.name}.${field.name} is missing from the content schema`,
        ).toBe(true);
      }
      if (collection.folder) {
        expect(collection.folder).toBe(`src/content/${collection.name}`);
      }
      if (collection.name !== "references" && collection.name !== "authors") {
        expect(collection.i18n).toBe(true);
      }
      const labeled = collection.fields.filter((field: any) => field.label);
      expect(labeled.length).toBeGreaterThan(0);
      expect(labeled.some((field: any) => /[\u0600-\u06FF]/.test(field.label))).toBe(true);
    }

    const productFields = fieldsOf("products");
    const productShape = shapeOf(productSchema);
    for (const field of productFields) {
      expect(productShape[field.name], `products.${field.name}`).toBeTruthy();
    }
    const variantFields = fieldNamed(productFields, "variants").fields;
    const variantShape = shapeOf(variantSchema);
    for (const field of variantFields) {
      expect(variantShape[field.name], `variants.${field.name}`).toBeTruthy();
    }
    const imageFields = fieldNamed(productFields, "images").fields;
    const imageShape = shapeOf(imageSchema);
    for (const field of imageFields) {
      expect(imageShape[field.name], `images.${field.name}`).toBeTruthy();
    }
    const documentFields = fieldNamed(productFields, "documents").fields;
    const documentShape = shapeOf(documentSchema);
    for (const field of documentFields) {
      expect(documentShape[field.name], `documents.${field.name}`).toBeTruthy();
    }

    const variants = fieldNamed(productFields, "variants");
    expect(variants.widget).toBe("list");
    expect(fieldNamed(variants.fields, "regulatoryVerification").widget).toBe("object");
    const images = fieldNamed(productFields, "images");
    expect(images.widget).toBe("list");
    expect(fieldNamed(images.fields, "url").widget).toBe("image");
    expect(fieldNamed(images.fields, "publicationApproved").default).toBe(false);
    const documents = fieldNamed(productFields, "documents");
    expect(fieldNamed(documents.fields, "url").widget).toBe("file");
    expect(fieldNamed(documents.fields, "url").accept).toContain(".pdf");
    expect(fieldNamed(documents.fields, "publicationApproved").default).toBe(false);
    expect(fieldNamed(productFields, "publicationApproved").default).toBe(false);
    expect(fieldNamed(productFields, "status").default).toBe("draft");

    const articleFields = fieldsOf("articles");
    const figures = fieldNamed(articleFields, "figures");
    expect(figures, "articles.figures must be exposed in the CMS").toBeTruthy();
    expect(figures.widget).toBe("list");
    for (const name of ["url", "alt", "caption", "provenance", "publicationApproved", "rights"]) {
      expect(fieldNamed(figures.fields, name), `figures.${name}`).toBeTruthy();
    }
    expect(fieldNamed(figures.fields, "publicationApproved").default).toBe(false);
    const figureRights = fieldNamed(figures.fields, "rights");
    expect(figureRights.widget).toBe("object");
    for (const name of ["holder", "license", "classification", "verifiedAt", "notes"]) {
      expect(fieldNamed(figureRights.fields, name), `figures.rights.${name}`).toBeTruthy();
    }
    // The figures list is localized so caption and alt text can differ per locale.
    expect(figures.i18n).toBe(true);
    const figureShape = shapeOf(articleSchema).figures;
    expect(figureShape).toBeTruthy();
    const parsedFigure = imageSchema.extend({ caption: z.string().optional() }).parse({
      url: "/media/fixture-approved-image-3.svg",
      alt: "شکل آزمایشی",
      caption: "عنوان آزمایشی",
      provenance: "Fixture illustration provenance",
      publicationApproved: false,
      rights: {
        holder: "Nikan Atrin Teb",
        license: "company-owned",
        classification: "company_owned",
        verifiedAt: "2026-11-01",
        notes: "Fixture rights note",
      },
    });
    expect(parsedFigure.caption).toBe("عنوان آزمایشی");

    const statusOptions = fieldNamed(productFields, "status").options;
    expect(statusOptions).toEqual(["draft", "published", "archived"]);
    const translationOptions = fieldNamed(productFields, "translationReviewStatus").options;
    expect(translationOptions).toEqual(["not_started", "in_review", "approved"]);
    const regOptions = fieldNamed(
      fieldNamed(productFields, "regulatoryVerification").fields,
      "status",
    ).options;
    expect(regOptions).toEqual(["pending", "verified", "expired", "not_verified", "owner_confirmed"]);
  });

  it("accepts realistic CMS test payloads in the content schema and applies the publication gate", () => {
    const approvedFa = readPayload("product-approved-fa.json");
    const approvedEn = readPayload("product-approved-en.json");
    const draftFa = readPayload("product-draft-fa.json");

    const productConfigFieldNames = fieldsOf("products").map((field: any) => field.name).sort();
    for (const key of Object.keys(approvedFa)) {
      expect(productConfigFieldNames, `${key} must be defined in the CMS product collection`).toContain(key);
    }
    // The original-language fixture omits the optional catalogue code field and the conditional translation approval.
    expect(productConfigFieldNames.filter((name: string) => !(name in approvedFa))).toEqual([
      "catalogueCode",
      "translationApproval",
    ]);

    const parsedFa = productSchema.parse(approvedFa);
    const parsedEn = productSchema.parse(approvedEn);
    const parsedDraft = productSchema.parse(draftFa);

    expect(parsedFa.variants).toHaveLength(2);
    expect(parsedFa.variants[0].ref).toBe("FIX-REF-201");
    expect(parsedFa.images).toHaveLength(2);
    expect(parsedFa.images[0].url).toBe("/media/fixture-approved-image-2.svg");
    expect(parsedFa.documents[0].url).toBe("/media/fixture-approved-document.pdf");
    expect(parsedEn.translationReviewStatus).toBe("approved");
    expect(parsedEn.translationApproval?.targetLocale).toBe("en");

    expect(isPubliclyVisible("products", { id: "fa/fixture-product-autoclave", data: parsedFa })).toBe(true);
    expect(isPubliclyVisible("products", { id: "en/fixture-product-autoclave", data: parsedEn })).toBe(true);
    expect(isPubliclyVisible("products", { id: "fa/fixture-product-cms-draft", data: parsedDraft })).toBe(false);

    // A draft that is marked published without explicit approval is still hidden.
    expect(
      isPubliclyVisible(
        "products",
        { id: "fa/draft-without-approval", data: productSchema.parse({ ...approvedFa, publicationApproved: false }) },
      ),
    ).toBe(false);
    // A translation without approved translation review is hidden, even if publicationApproved is true.
    expect(
      isPubliclyVisible(
        "products",
        { id: "en/unreviewed-translation", data: productSchema.parse({ ...approvedEn, translationReviewStatus: "not_started" }) },
      ),
    ).toBe(false);

    // Draft assets are removed by the same asset policy used by the public pages.
    expect(publicAssets(parsedFa.images)).toHaveLength(2);
    expect(publicAssets(parsedFa.documents)).toHaveLength(1);
    expect(publicAssets(parsedDraft.images)).toHaveLength(0);
    expect(publicAssets(parsedDraft.documents)).toHaveLength(0);
  });

  it("rejects invalid CMS payload values that the content schema must block", () => {
    const approvedFa = readPayload("product-approved-fa.json");
    expect(() => productSchema.parse({ ...approvedFa, locale: "de" })).toThrow();
    expect(() => productSchema.parse({ ...approvedFa, brand: "" })).toThrow();
    expect(() =>
      productSchema.parse({ ...approvedFa, regulatoryVerification: { status: "approved" } }),
    ).toThrow();
    expect(() =>
      productSchema.parse({
        ...approvedFa,
        variants: [{ ref: "R1", dimensions: { length: true } }],
      }),
    ).toThrow();
    expect(() =>
      productSchema.parse({
        ...approvedFa,
        images: [
          {
            ...approvedFa.images[0],
            rights: { ...approvedFa.images[0].rights, classification: "unknown_right" },
          },
        ],
      }),
    ).toThrow();
  });
});
