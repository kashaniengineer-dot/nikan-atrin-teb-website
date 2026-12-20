// Private editorial audit metadata for the NIKAN Readiness 026 matrix.
// This file is outside src/, public/ and dist/. It is read only by
// scripts/readiness-026.mjs and tests; it never enters a public build.
//
// Values are derived from the real draft records in src/content and from the
// existing private notes. No new product specification, approval, regulatory
// status or commercial availability is invented here.

const NONE_OWNER = {
  fa: "فقط نام خانواده، برند و دسته‌بندی (بدون تأیید مشخصات توسط مالک)",
  en: "Family name, brand and category only (no owner-confirmed specifications)",
};

const NO_COMPARATOR = {
  fa: "ندارد",
  en: "None",
};

export const PRODUCT_READINESS_META = {
  "4a-autoclave-tapes": {
    provenance: { fa: "شواهد کاتالوگ سازنده (تأییدنشده)", en: "Manufacturer catalogue evidence (not independently verified)" },
    ownerConfirmed: NONE_OWNER,
    manufacturerEvidence: {
      fa: "کاتالوگ رسمی 4A Medical، صفحه چاپی ۲۸: ۹ گونه با کد REF و ابعاد؛ گروه‌های نوار بخار، اکسید اتیلن، فرمالدهید، پراکسید هیدروژن (پلاسما) و نوار بدون شاخص؛ ادعای شاخص نوع ۱ برای نوارهای شاخص‌دار.",
      en: "Official 4A Medical catalogue p. 28: nine REF variants with dimensions; steam, ethylene oxide, formaldehyde, hydrogen peroxide (plasma) and no-indicator tape groups; Type 1 indicator claim for tapes with indicator.",
    },
    comparator: NO_COMPARATOR,
    missing: {
      fa: "تعداد بسته‌بندی، مشخصات سازنده قانونی، IRC/GTIN/IMD، کشور ساخت، تأیید مقرراتی، موجودی/دسترسی تجاری، قیمت، IFU، تأیید مستقل استاندارد و گواهی، رفع اختلاف کد 4APT و اندازه‌های سفارشی، تأیید حقوق تصویر و ترجمه.",
      en: "Pack quantity, legal manufacturer details, IRC/GTIN/IMD, country of manufacture, regulatory verification, stock/commercial availability, price, IFU, independent standard/certificate verification, 4APT code/size discrepancy, custom sizes, image rights and translation review.",
    },
    imageRights: {
      fa: "تصویر کاتالوگ 4A (ترکیب ۲×۲ عکس‌های صفحه ۲۸) با «تأیید انتشار: خیر»؛ دارنده حق: 4A Medical؛ مجوز: استفاده مجاز مالک از تصویر کاتالوگ رسمی، بازبینی نهایی حقوق در انتظار؛ طبقه‌بندی: other.",
      en: "4A catalogue image (2x2 composite of p. 28 photos), publicationApproved: false; rights holder: 4A Medical; license: owner-authorized use of official catalogue image, final rights review pending; classification: other.",
    },
    sourceEvidence: { fa: "کاتالوگ رسمی 4A Medical، صفحه چاپی ۲۸؛ سند کاتالوگ در صفحه ۱ (فقط مرجع داخلی).", en: "Official 4A Medical catalogue, printed p. 28; catalogue PDF evidence p. 1 (internal reference only)." },
    availableSummary: {
      fa: "۹ گونه REF: 4ASAT1950، 4ASAT2550، 4AEOT1950، 4AEOT2550، 4AFOT1950، 4AFOT2550، 4APT، 4AAT1950، 4AAT2550؛ ابعاد ۱۹ یا ۲۵ میلی‌متر × ۵۰ متر (4APT: ۱۹ میلی‌متر × ۲۵ متر)؛ گروه روش/شاخص نوع ۱ طبق کاتالوگ.",
      en: "9 REF variants: 4ASAT1950, 4ASAT2550, 4AEOT1950, 4AEOT2550, 4AFOT1950, 4AFOT2550, 4APT, 4AAT1950, 4AAT2550; dimensions 19 or 25 mm x 50 m (4APT: 19 mm x 25 m); sterilization/tape group and Type 1 indicator per catalogue.",
    },
  },
  "4a-ethylene-oxide-indicator": {
    provenance: { fa: "شواهد کاتالوگ سازنده (تأییدنشده)", en: "Manufacturer catalogue evidence (not independently verified)" },
    ownerConfirmed: NONE_OWNER,
    manufacturerEvidence: {
      fa: "کاتالوگ رسمی 4A Medical، صفحه چاپی ۳۰: کد محصول 4AEOI (کد کامل گونه نیست)، شاخص شیمیایی اکسید اتیلن نوع ۵ (طبقه‌بندی کاتالوگ)، کاربرد داخل بسته در استریلیزاسیون EO، بدون پارامتر چرخه.",
      en: "Official 4A Medical catalogue p. 30: product code 4AEOI (not a complete variant REF), Type 5 ethylene oxide chemical indicator (catalogue classification), use inside packages in EO sterilization, no cycle parameters.",
    },
    comparator: NO_COMPARATOR,
    missing: {
      fa: "REF گونه، ابعاد، تعداد بسته‌بندی، دما/زمان/غلظت چرخه، تأیید مستقل استاندارد، سازنده قانونی، IRC/GTIN/IMD، کشور ساخت، تأیید مقرراتی، موجودی، قیمت، IFU، تأیید حقوق تصویر و ترجمه.",
      en: "Variant REF, dimensions, pack counts, cycle temperature/time/concentration, independent standards verification, legal manufacturer, IRC/GTIN/IMD, country of manufacture, regulatory verification, availability, price, IFU, image rights and translation review.",
    },
    imageRights: {
      fa: "تصویر کاتالوگ 4A از صفحه ۳۰ با «تأیید انتشار: خیر»؛ دارنده حق: 4A Medical؛ مجوز: استفاده مجاز مالک از تصویر کاتالوگ رسمی، بازبینی نهایی در انتظار؛ طبقه‌بندی: other.",
      en: "4A catalogue image from p. 30, publicationApproved: false; rights holder: 4A Medical; license: owner-authorized use of official catalogue image, final review pending; classification: other.",
    },
    sourceEvidence: { fa: "کاتالوگ رسمی 4A Medical، صفحه چاپی ۳۰؛ سند کاتالوگ صفحه ۱ (مرجع داخلی).", en: "Official 4A Medical catalogue, printed p. 30; catalogue PDF evidence p. 1 (internal reference)." },
    availableSummary: {
      fa: "کد کاتالوگ 4AEOI؛ شاخص شیمیایی اکسید اتیلن نوع ۵ طبق کاتالوگ؛ استفاده داخل بسته؛ روش استریلیزاسیون EO؛ یک گونه بدون REF.",
      en: "Catalogue code 4AEOI; Type 5 EO chemical indicator per catalogue; intended for use inside packages; EO sterilization method; one variant without REF.",
    },
  },
  "4a-formaldehyde-indicator": {
    provenance: { fa: "شواهد کاتالوگ سازنده (تأییدنشده)", en: "Manufacturer catalogue evidence (not independently verified)" },
    ownerConfirmed: NONE_OWNER,
    manufacturerEvidence: {
      fa: "کاتالوگ رسمی 4A Medical، صفحه چاپی ۳۰: کد محصول 4AFOI، شاخص شیمیایی فرمالدهید نوع ۴ مطابق ادعای ISO 11140-1 در کاتالوگ، کاربرد داخل پاکت در استریلیزاسیون فرمالدهید، بدون پارامتر چرخه.",
      en: "Official 4A Medical catalogue p. 30: product code 4AFOI, Type 4 formaldehyde chemical indicator per catalogue ISO 11140-1 claim, use inside a pouch in formaldehyde sterilization, no cycle parameters.",
    },
    comparator: NO_COMPARATOR,
    missing: {
      fa: "REF گونه، ابعاد، تعداد بسته‌بندی، دما/زمان/غلظت چرخه، تأیید مستقل انطباق ISO 11140-1، سازنده قانونی، IRC/GTIN/IMD، کشور ساخت، تأیید مقرراتی، موجودی، قیمت، IFU، تأیید حقوق تصویر و ترجمه.",
      en: "Variant REF, dimensions, pack counts, cycle temperature/time/concentration, independent ISO 11140-1 conformity verification, legal manufacturer, IRC/GTIN/IMD, country of manufacture, regulatory verification, availability, price, IFU, image rights and translation review.",
    },
    imageRights: {
      fa: "تصویر کاتالوگ 4A از صفحه ۳۰ با «تأیید انتشار: خیر»؛ دارنده حق: 4A Medical؛ مجوز: استفاده مجاز مالک از تصویر کاتالوگ رسمی، بازبینی نهایی در انتظار؛ طبقه‌بندی: other.",
      en: "4A catalogue image from p. 30, publicationApproved: false; rights holder: 4A Medical; license: owner-authorized use of official catalogue image, final review pending; classification: other.",
    },
    sourceEvidence: { fa: "کاتالوگ رسمی 4A Medical، صفحه چاپی ۳۰؛ سند کاتالوگ صفحه ۱ (مرجع داخلی).", en: "Official 4A Medical catalogue, printed p. 30; catalogue PDF evidence p. 1 (internal reference)." },
    availableSummary: {
      fa: "کد کاتالوگ 4AFOI؛ شاخص شیمیایی فرمالدهید نوع ۴ طبق کاتالوگ؛ استفاده داخل پاکت؛ روش استریلیزاسیون فرمالدهید؛ یک گونه بدون REF.",
      en: "Catalogue code 4AFOI; Type 4 formaldehyde chemical indicator per catalogue; use inside a pouch; formaldehyde sterilization method; one variant without REF.",
    },
  },
  "4a-hydrogen-peroxide-indicator": {
    provenance: { fa: "شواهد کاتالوگ سازنده (تأییدنشده)", en: "Manufacturer catalogue evidence (not independently verified)" },
    ownerConfirmed: NONE_OWNER,
    manufacturerEvidence: {
      fa: "کاتالوگ رسمی 4A Medical، صفحه چاپی ۳۱: کد محصول 4API، شاخص شیمیایی هیدروژن پراکسید (پلاسما) نوع ۴ طبق کاتالوگ، کاربرد در بسته‌های استریلیزاسیون، بدون پارامتر چرخه.",
      en: "Official 4A Medical catalogue p. 31: product code 4API, Type 4 hydrogen peroxide (plasma) chemical indicator per catalogue, use in sterilization packages, no cycle parameters.",
    },
    comparator: NO_COMPARATOR,
    missing: {
      fa: "REF گونه، ابعاد، تعداد بسته‌بندی، دما/زمان/غلظت چرخه، تأیید مستقل استاندارد، سازنده قانونی، IRC/GTIN/IMD، کشور ساخت، تأیید مقرراتی، موجودی، قیمت، IFU، تأیید حقوق تصویر و ترجمه.",
      en: "Variant REF, dimensions, pack counts, cycle temperature/time/concentration, independent standards verification, legal manufacturer, IRC/GTIN/IMD, country of manufacture, regulatory verification, availability, price, IFU, image rights and translation review.",
    },
    imageRights: {
      fa: "تصویر کاتالوگ 4A از صفحه ۳۱ با «تأیید انتشار: خیر»؛ دارنده حق: 4A Medical؛ مجوز: استفاده مجاز مالک از تصویر کاتالوگ رسمی، بازبینی نهایی در انتظار؛ طبقه‌بندی: other.",
      en: "4A catalogue image from p. 31, publicationApproved: false; rights holder: 4A Medical; license: owner-authorized use of official catalogue image, final review pending; classification: other.",
    },
    sourceEvidence: { fa: "کاتالوگ رسمی 4A Medical، صفحه چاپی ۳۱؛ سند کاتالوگ صفحه ۱ (مرجع داخلی).", en: "Official 4A Medical catalogue, printed p. 31; catalogue PDF evidence p. 1 (internal reference)." },
    availableSummary: {
      fa: "کد کاتالوگ 4API؛ شاخص شیمیایی هیدروژن پراکسید (پلاسما) نوع ۴ طبق کاتالوگ؛ روش استریلیزاسیون پراکسید هیدروژن؛ یک گونه بدون REF.",
      en: "Catalogue code 4API; Type 4 hydrogen peroxide (plasma) chemical indicator per catalogue; hydrogen peroxide sterilization method; one variant without REF.",
    },
  },
  "4a-steam-type4-indicator": {
    provenance: { fa: "شواهد کاتالوگ سازنده (تأییدنشده)", en: "Manufacturer catalogue evidence (not independently verified)" },
    ownerConfirmed: NONE_OWNER,
    manufacturerEvidence: {
      fa: "کاتالوگ رسمی 4A Medical، صفحه چاپی ۲۰: کد 4AC4، سه گونه استاندارد/خودچسب/پرفراژ، شاخص شیمیایی بخار نوع ۴، جوهر پایه آب، ادعای انطباق ISO 11140-1 (بدون بررسی مستقل)، استفاده داخل بسته در بخار.",
      en: "Official 4A Medical catalogue p. 20: code 4AC4, three variants (standard/self-adhesive/perforated), Type 4 steam chemical indicator, water-based ink, ISO 11140-1 conformity claim (not independently verified), use inside packages in steam.",
    },
    comparator: NO_COMPARATOR,
    missing: {
      fa: "REF گونه‌ها، ابعاد، تعداد بسته‌بندی، تأیید مستقل ISO 11140-1 و گواهی، سازنده قانونی، IRC/GTIN/IMD، کشور ساخت، تأیید مقرراتی، موجودی، قیمت، IFU، تأیید تطبیق عکس خانواده با گونه‌ها، تأیید حقوق تصویر و ترجمه.",
      en: "Variant REFs, dimensions, pack counts, independent ISO 11140-1/certificate verification, legal manufacturer, IRC/GTIN/IMD, country of manufacture, regulatory verification, availability, price, IFU, confirmation of family photo vs variants, image rights and translation review.",
    },
    imageRights: {
      fa: "یک تصویر خانواده از صفحه ۲۰ کاتالوگ با «تأیید انتشار: خیر»؛ دارنده حق: 4A Medical؛ مجوز: استفاده مجاز مالک، بازبینی نهایی در انتظار؛ عکس به گونه مشخصی نسبت داده نشده است.",
      en: "One family image from catalogue p. 20, publicationApproved: false; rights holder: 4A Medical; license: owner-authorized, final review pending; the photo is not assigned to one variant form.",
    },
    sourceEvidence: { fa: "کاتالوگ رسمی 4A Medical، صفحه چاپی ۲۰؛ سند کاتالوگ صفحه ۱ (مرجع داخلی).", en: "Official 4A Medical catalogue, printed p. 20; catalogue PDF evidence p. 1 (internal reference)." },
    availableSummary: {
      fa: "کد کاتالوگ 4AC4؛ شاخص شیمیایی بخار نوع ۴؛ سه گونه استاندارد، خودچسب و پرفراژ؛ جوهر پایه آب؛ ادعای انطباق ISO 11140-1 در کاتالوگ؛ روش بخار.",
      en: "Catalogue code 4AC4; Type 4 steam chemical indicator; three variants: standard, self-adhesive, perforated; water-based ink; catalogue ISO 11140-1 claim; steam method.",
    },
  },
  "4a-steam-type5-indicator": {
    provenance: { fa: "شواهد کاتالوگ سازنده (تأییدنشده)", en: "Manufacturer catalogue evidence (not independently verified)" },
    ownerConfirmed: NONE_OWNER,
    manufacturerEvidence: {
      fa: "کاتالوگ رسمی 4A Medical، صفحه چاپی ۲۱: کد 4AC5، دو گونه استاندارد/خودچسب، شاخص شیمیایی بخار نوع ۵، طراحی برای شرایط بخار ۱۲۱ و ۱۳۴ درجه سلسیوس (بدون زمان مواجهه در این صفحه)، استفاده داخل بسته.",
      en: "Official 4A Medical catalogue p. 21: code 4AC5, two variants (standard/self-adhesive), Type 5 steam chemical indicator, designed for 121 C and 134 C steam conditions (no exposure times on this page), use inside packages.",
    },
    comparator: NO_COMPARATOR,
    missing: {
      fa: "REF گونه‌ها، ابعاد، تعداد بسته‌بندی، زمان مواجهه، تأیید مستقل استاندارد، سازنده قانونی، IRC/GTIN/IMD، کشور ساخت، تأیید مقرراتی، موجودی، قیمت، IFU، تأیید حقوق تصویر و ترجمه.",
      en: "Variant REFs, dimensions, pack counts, exposure times, independent standards verification, legal manufacturer, IRC/GTIN/IMD, country of manufacture, regulatory verification, availability, price, IFU, image rights and translation review.",
    },
    imageRights: {
      fa: "یک تصویر خانواده از صفحه ۲۱ کاتالوگ با «تأیید انتشار: خیر»؛ دارنده حق: 4A Medical؛ مجوز: استفاده مجاز مالک، بازبینی نهایی در انتظار؛ عکس به گونه مشخصی نسبت داده نشده است.",
      en: "One family image from catalogue p. 21, publicationApproved: false; rights holder: 4A Medical; license: owner-authorized, final review pending; the photo is not assigned to one variant form.",
    },
    sourceEvidence: { fa: "کاتالوگ رسمی 4A Medical، صفحه چاپی ۲۱؛ سند کاتالوگ صفحه ۱ (مرجع داخلی).", en: "Official 4A Medical catalogue, printed p. 21; catalogue PDF evidence p. 1 (internal reference)." },
    availableSummary: {
      fa: "کد کاتالوگ 4AC5؛ شاخص شیمیایی بخار نوع ۵؛ دو گونه استاندارد و خودچسب؛ طراحی برای شرایط بخار ۱۲۱ و ۱۳۴ درجه سلسیوس طبق کاتالوگ؛ زمان مواجهه ثبت نشده؛ روش بخار.",
      en: "Catalogue code 4AC5; Type 5 steam chemical indicator; two variants standard and self-adhesive; designed for 121 C and 134 C steam conditions per catalogue; exposure time not recorded; steam method.",
    },
  },
  "4a-steam-type5-integrator": {
    provenance: { fa: "شواهد کاتالوگ سازنده (تأییدنشده)", en: "Manufacturer catalogue evidence (not independently verified)" },
    ownerConfirmed: NONE_OWNER,
    manufacturerEvidence: {
      fa: "کاتالوگ رسمی 4A Medical، صفحه چاپی ۲۱: کد 4AC5INT، انتگراتور شیمیایی بخار نوع ۵، بدون رنگ مرجع و خواندن بر پایه ناحیه مخلوط شیمیایی در پنجره، ادعای نزدیکی نتیجه به شاخص زیستی (بدون تأیید مستقل)، بدون پارامتر دما/زمان.",
      en: "Official 4A Medical catalogue p. 21: code 4AC5INT, Type 5 steam chemical integrator, no reference colour and reading by the chemical-mixture zone in the window, catalogue statement about a proximate biological-indicator result (not independently verified), no temperature/time parameters.",
    },
    comparator: NO_COMPARATOR,
    missing: {
      fa: "REF گونه، ابعاد، تعداد بسته‌بندی، پارامتر دما/زمان چرخه، تأیید مستقل استاندارد و ادعای عملکردی، سازنده قانونی، IRC/GTIN/IMD، کشور ساخت، تأیید مقرراتی، موجودی، قیمت، IFU، تأیید حقوق تصویر و ترجمه.",
      en: "Variant REF, dimensions, pack counts, cycle temperature/time parameters, independent verification of standards and performance claim, legal manufacturer, IRC/GTIN/IMD, country of manufacture, regulatory verification, availability, price, IFU, image rights and translation review.",
    },
    imageRights: {
      fa: "تصویر کاتالوگ 4A از صفحه ۲۱ با «تأیید انتشار: خیر»؛ دارنده حق: 4A Medical؛ مجوز: استفاده مجاز مالک، بازبینی نهایی در انتظار؛ طبقه‌بندی: other.",
      en: "4A catalogue image from p. 21, publicationApproved: false; rights holder: 4A Medical; license: owner-authorized, final review pending; classification: other.",
    },
    sourceEvidence: { fa: "کاتالوگ رسمی 4A Medical، صفحه چاپی ۲۱؛ سند کاتالوگ صفحه ۱ (مرجع داخلی).", en: "Official 4A Medical catalogue, printed p. 21; catalogue PDF evidence p. 1 (internal reference)." },
    availableSummary: {
      fa: "کد کاتالوگ 4AC5INT؛ انتگراتور شیمیایی بخار نوع ۵؛ بدون رنگ مرجع؛ تفسیر با ناحیه مخلوط شیمیایی در پنجره؛ روش بخار؛ یک گونه بدون REF.",
      en: "Catalogue code 4AC5INT; Type 5 steam chemical integrator; no reference colour; read by the chemical-mixture zone in the window; steam method; one variant without REF.",
    },
  },
  "4a-steam-type6-indicator": {
    provenance: { fa: "شواهد کاتالوگ سازنده (تأییدنشده)", en: "Manufacturer catalogue evidence (not independently verified)" },
    ownerConfirmed: NONE_OWNER,
    manufacturerEvidence: {
      fa: "کاتالوگ رسمی 4A Medical، صفحه چاپی ۲۲: بدون کد محصول یا REF چاپ‌شده؛ شش گونه استاندارد/خودچسب/پرفراژ در دو نسخه ۳٫۵ دقیقه و ۷ دقیقه؛ شاخص شیمیایی بخار نوع ۶؛ ادعای زمان‌های ۱۲۱ و ۱۳۴ درجه سلسیوس طبق کاتالوگ (بدون تأیید مستقل).",
      en: "Official 4A Medical catalogue p. 22: no printed product code or variant REF; six variants standard/self-adhesive/perforated in 3.5-minute and 7-minute versions; Type 6 steam chemical indicator; 121 C and 134 C time statements per catalogue (not independently verified).",
    },
    comparator: NO_COMPARATOR,
    missing: {
      fa: "کد محصول و REF گونه‌ها، ابعاد، تعداد بسته‌بندی، تأیید مستقل استاندارد و پارامترهای چرخه، سازنده قانونی، IRC/GTIN/IMD، کشور ساخت، تأیید مقرراتی، موجودی، قیمت، IFU، تأیید تطبیق عکس خانواده، تأیید حقوق تصویر و ترجمه.",
      en: "Product code and variant REFs, dimensions, pack counts, independent verification of standards and cycle parameters, legal manufacturer, IRC/GTIN/IMD, country of manufacture, regulatory verification, availability, price, IFU, family photo vs variants confirmation, image rights and translation review.",
    },
    imageRights: {
      fa: "یک تصویر خانواده از صفحه ۲۲ کاتالوگ با «تأیید انتشار: خیر»؛ دارنده حق: 4A Medical؛ مجوز: استفاده مجاز مالک، بازبینی نهایی در انتظار؛ عکس به گونه مشخصی نسبت داده نشده است.",
      en: "One family image from catalogue p. 22, publicationApproved: false; rights holder: 4A Medical; license: owner-authorized, final review pending; the photo is not assigned to one variant form.",
    },
    sourceEvidence: { fa: "کاتالوگ رسمی 4A Medical، صفحه چاپی ۲۲؛ سند کاتالوگ صفحه ۱ (مرجع داخلی).", en: "Official 4A Medical catalogue, printed p. 22; catalogue PDF evidence p. 1 (internal reference)." },
    availableSummary: {
      fa: "بدون کد محصول چاپ‌شده؛ شاخص شیمیایی بخار نوع ۶؛ شش گونه: استاندارد/خودچسب/پرفراژ در نسخه‌های ۳٫۵ دقیقه و ۷ دقیقه؛ زمان‌های چرخه طبق کاتالوگ؛ روش بخار.",
      en: "No printed product code; Type 6 steam chemical indicator; six variants: standard/self-adhesive/perforated in 3.5-minute and 7-minute versions; cycle times per catalogue; steam method.",
    },
  },
  "4a-sterilization-flat-reel": {
    provenance: { fa: "شواهد کاتالوگ سازنده (تأییدنشده)", en: "Manufacturer catalogue evidence (not independently verified)" },
    ownerConfirmed: NONE_OWNER,
    manufacturerEvidence: {
      fa: "کاتالوگ رسمی 4A Medical، صفحه چاپی ۸: کد 4AFR، تولید سفارشی عرض ۵ تا ۶۰ سانتی‌متر و طول ۱۰۰ متر بنا به درخواست، کاغذ پزشکی ۶۰ یا ۷۰ گرم بر مترمربع، فیلم ۵۲ میکرون PP+PET سبز، نشانگر فرایند پایه آب، ادعای ISO 11140-1 و ISO 11607 (بدون تأیید مستقل)، روش‌های بخار/EO/فرمالدهید، تعیین شرایط توسط کاربر نهایی.",
      en: "Official 4A Medical catalogue p. 8: code 4AFR, custom width 5-60 cm and 100 m length on request, 60 or 70 g/m2 medical paper, 52 micron green PP+PET film, water-based process indicator, ISO 11140-1 and ISO 11607 claims (not independently verified), steam/EO/formaldehyde methods, conditions set by the end user.",
    },
    comparator: NO_COMPARATOR,
    missing: {
      fa: "REF کامل و اندازه‌های قابل سفارش، طول استاندارد، تعداد بسته‌بندی، تأیید مستقل ISO 11607 و ISO 11140-1، سازنده قانونی، IRC/GTIN/IMD، کشور ساخت، تأیید مقرراتی، موجودی، قیمت، عمر مفید، IFU، تأیید حقوق تصویر و ترجمه.",
      en: "Full REFs and orderable sizes, standard length, pack quantity, independent ISO 11607 and ISO 11140-1 verification, legal manufacturer, IRC/GTIN/IMD, country of manufacture, regulatory verification, availability, price, shelf life, IFU, image rights and translation review.",
    },
    imageRights: {
      fa: "تصویر کاتالوگ 4A از صفحه ۸ با «تأیید انتشار: خیر»؛ دارنده حق: 4A Medical؛ مجوز: استفاده مجاز مالک، بازبینی نهایی در انتظار؛ طبقه‌بندی: other. عکس واقعی رول‌ها؛ جایگزینی هیرو عمومی صفحه اصلی هنوز تأیید نشده است.",
      en: "4A catalogue image from p. 8, publicationApproved: false; rights holder: 4A Medical; license: owner-authorized, final review pending; classification: other. Genuine reel photo; public homepage hero replacement is still pending approval.",
    },
    sourceEvidence: { fa: "کاتالوگ رسمی 4A Medical، صفحه چاپی ۸؛ سند کاتالوگ صفحه ۱ (مرجع داخلی).", en: "Official 4A Medical catalogue, printed p. 8; catalogue PDF evidence p. 1 (internal reference)." },
    availableSummary: {
      fa: "کد کاتالوگ 4AFR (سفارشی، بدون REF سفارش)؛ عرض سفارشی ۵ تا ۶۰ سانتی‌متر؛ طول ۱۰۰ متر بنا به درخواست؛ کاغذ ۶۰ یا ۷۰ گرم بر مترمربع؛ فیلم ۵۲ میکرون PP+PET سبز؛ نشانگر فرایند پایه آب؛ روش‌های بخار، EO و فرمالدهید؛ ادعای ISO 11140-1 و ISO 11607.",
      en: "Catalogue code 4AFR (custom, no orderable REF); custom width 5-60 cm; 100 m length on request; 60 or 70 g/m2 paper; 52 micron green PP+PET film; water-based process indicator; steam, EO and formaldehyde methods; ISO 11140-1 and ISO 11607 claims.",
    },
  },
  "4a-sterilization-gusset-reel": {
    provenance: { fa: "شواهد کاتالوگ سازنده (تأییدنشده)", en: "Manufacturer catalogue evidence (not independently verified)" },
    ownerConfirmed: NONE_OWNER,
    manufacturerEvidence: {
      fa: "کاتالوگ رسمی 4A Medical، صفحه چاپی ۹: کد 4AGR، تولید سفارشی عرض ۷٫۵ تا ۵۰ سانتی‌متر، کاغذ پزشکی ۶۰ یا ۷۰ گرم بر مترمربع، فیلم ۵۲ میکرون PP+PET سبز، ادعای حجم داخلی بیشتر برای اقلام حجمی (بدون تأیید مستقل). روش استریلیزاسیون در این صفحه ذکر نشده است.",
      en: "Official 4A Medical catalogue p. 9: code 4AGR, custom width 7.5-50 cm, 60 or 70 g/m2 medical paper, 52 micron green PP+PET film, statement about greater internal volume for bulky items (not independently verified). Sterilization methods are not stated on this page.",
    },
    comparator: NO_COMPARATOR,
    missing: {
      fa: "روش‌های استریلیزاسیون، داده نشانگر فرایند، استانداردها، REF کامل و اندازه‌های قابل سفارش، طول، تعداد بسته‌بندی، سازنده قانونی، IRC/GTIN/IMD، کشور ساخت، تأیید مقرراتی، موجودی، قیمت، IFU، تأیید حقوق تصویر و ترجمه. روش‌ها نباید از رول تخت کپی شوند.",
      en: "Sterilization methods, process indicator data, standards, full REFs and orderable sizes, length, pack quantity, legal manufacturer, IRC/GTIN/IMD, country of manufacture, regulatory verification, availability, price, IFU, image rights and translation review. Methods must not be copied from flat reels.",
    },
    imageRights: {
      fa: "تصویر کاتالوگ 4A از صفحه ۹ با «تأیید انتشار: خیر»؛ دارنده حق: 4A Medical؛ مجوز: استفاده مجاز مالک، بازبینی نهایی در انتظار؛ طبقه‌بندی: other.",
      en: "4A catalogue image from p. 9, publicationApproved: false; rights holder: 4A Medical; license: owner-authorized, final review pending; classification: other.",
    },
    sourceEvidence: { fa: "کاتالوگ رسمی 4A Medical، صفحه چاپی ۹؛ سند کاتالوگ صفحه ۱ (مرجع داخلی).", en: "Official 4A Medical catalogue, printed p. 9; catalogue PDF evidence p. 1 (internal reference)." },
    availableSummary: {
      fa: "کد کاتالوگ 4AGR (سفارشی، بدون REF سفارش)؛ عرض سفارشی ۷٫۵ تا ۵۰ سانتی‌متر؛ کاغذ ۶۰ یا ۷۰ گرم بر مترمربع؛ فیلم ۵۲ میکرون PP+PET سبز؛ ادعای حجم داخلی بیشتر؛ روش استریلیزاسیون ثبت نشده است.",
      en: "Catalogue code 4AGR (custom, no orderable REF); custom width 7.5-50 cm; 60 or 70 g/m2 paper; 52 micron green PP+PET film; internal-volume statement; sterilization methods not recorded.",
    },
  },
  "4a-tyvek-reel": {
    provenance: { fa: "شواهد کاتالوگ سازنده (تأییدنشده)", en: "Manufacturer catalogue evidence (not independently verified)" },
    ownerConfirmed: NONE_OWNER,
    manufacturerEvidence: {
      fa: "کاتالوگ رسمی 4A Medical، صفحه چاپی ۱۳: کد 4ATR، تولید سفارشی عرض ۵ تا ۵۰ سانتی‌متر و طول ۱۰۰ متر بنا به درخواست، Tyvek ۶۰ گرم، فیلم ۵۲ میکرون سفید (شفاف) PET+PE؛ کاربرد پلاسمای گاز سرد و امکان EO و گاما در صورت نیاز طبق کاتالوگ (بدون تأیید مستقل).",
      en: "Official 4A Medical catalogue p. 13: code 4ATR, custom width 5-50 cm and 100 m length on request, 60 g Tyvek, 52 micron white (transparent) PET+PE film; low-temperature gas plasma intended use and EO/gamma if needed per catalogue (not independently verified).",
    },
    comparator: NO_COMPARATOR,
    missing: {
      fa: "REF کامل و اندازه‌های قابل سفارش، طول استاندارد، تعداد بسته‌بندی، داده نشانگر، استانداردها، سازنده قانونی، IRC/GTIN/IMD، کشور ساخت، تأیید مقرراتی، موجودی، قیمت، IFU، تأیید روش‌های قابل ارائه EO/گاما، تأیید حقوق تصویر و ترجمه.",
      en: "Full REFs and orderable sizes, standard length, pack quantity, indicator data, standards, legal manufacturer, IRC/GTIN/IMD, country of manufacture, regulatory verification, availability, price, IFU, confirmation of which EO/gamma versions NIKAN may offer, image rights and translation review.",
    },
    imageRights: {
      fa: "تصویر کاتالوگ 4A از صفحه ۱۳ با «تأیید انتشار: خیر»؛ دارنده حق: 4A Medical؛ مجوز: استفاده مجاز مالک، بازبینی نهایی در انتظار؛ طبقه‌بندی: other.",
      en: "4A catalogue image from p. 13, publicationApproved: false; rights holder: 4A Medical; license: owner-authorized, final review pending; classification: other.",
    },
    sourceEvidence: { fa: "کاتالوگ رسمی 4A Medical، صفحه چاپی ۱۳؛ سند کاتالوگ صفحه ۱ (مرجع داخلی).", en: "Official 4A Medical catalogue, printed p. 13; catalogue PDF evidence p. 1 (internal reference)." },
    availableSummary: {
      fa: "کد کاتالوگ 4ATR (سفارشی، بدون REF سفارش)؛ عرض سفارشی ۵ تا ۵۰ سانتی‌متر؛ طول ۱۰۰ متر بنا به درخواست؛ Tyvek ۶۰ گرم؛ فیلم ۵۲ میکرون سفید PET+PE؛ روش‌ها طبق کاتالوگ: پلاسما، EO و گاما در صورت نیاز.",
      en: "Catalogue code 4ATR (custom, no orderable REF); custom width 5-50 cm; 100 m length on request; 60 g Tyvek; 52 micron white PET+PE film; methods per catalogue: plasma, EO and gamma if needed.",
    },
  },
  "margal-single-use-endoscope-cleaning-brush": {
    provenance: { fa: "اطلاعات تأییدشده مالک (۲۰ دسامبر ۲۰۲۶)؛ بدون شواهد کاتالوگ سازنده", en: "Owner-provided facts (20 December 2026); no manufacturer catalogue evidence" },
    ownerConfirmed: {
      fa: "خانواده مشترک آندوسکوپ و کولونوسکوپ؛ یک‌بارمصرف؛ قطر شفت ۱٫۹ تا ۲ میلی‌متر (به گزارش مالک)؛ قطر سر برس ۵ میلی‌متر؛ طول‌های ۲۳۰۰، ۲۵۰۰ و ۲۸۰۰ میلی‌متر؛ طراحی دوطرفه؛ موهای نایلون؛ پلی‌پروپیلن و پلی‌آمید (تخصیص به قطعه نامشخص)؛ یک برس در جعبه (اعلام پیشین مالک).",
      en: "Shared endoscope/colonoscope family; single-use; shaft diameter 1.9-2 mm (as reported by owner); brush head diameter 5 mm; lengths 2300, 2500 and 2800 mm; double-ended design; nylon bristles; polypropylene and polyamide (component allocation unspecified); one brush per box (earlier owner statement).",
    },
    manufacturerEvidence: {
      fa: "ندارد؛ IFU، کاتالوگ سازنده یا سند فنی ارائه نشده است.",
      en: "None; no IFU, manufacturer catalogue or technical document supplied.",
    },
    comparator: NO_COMPARATOR,
    missing: {
      fa: "تخصیص مواد به هر قطعه، نقشه طول به مدل/SKU، کد REF/GTIN/IRC/IMD، کشور ساخت، روش استریلیزاسیون، تعداد بسته‌بندی نهایی، IFU، تأیید مقرراتی، موجودی، قیمت، سازگاری، تأیید مدل و حقوق تصویر کاندید، تأیید ترجمه و تأیید انتشار.",
      en: "Component material allocation, length-to-model/SKU mapping, REF/GTIN/IRC/IMD, country of manufacture, sterilization method, final pack quantity, IFU, regulatory verification, availability, price, compatibility, candidate photo model/rights confirmation, translation and publication approval.",
    },
    imageRights: {
      fa: "در رکورد محصول هیچ تصویری ثبت نشده است. عکس کاندید ارسالی مالک در editorial/products/MARGAL-022/ (وضعیت: تأییدنشده) برای پیش‌نمایش خصوصی استفاده می‌شود؛ مدل دقیق، حق انتشار و تأیید نهایی نامشخص است.",
      en: "No image is recorded on the product record. One owner-supplied candidate photo is archived in editorial/products/MARGAL-022/ (status: unapproved) and used only in the private preview; exact model, rights and final approval are unconfirmed.",
    },
    sourceEvidence: { fa: "اطلاعات ارائه‌شده مالک، ۲۰ دسامبر ۲۰۲۶؛ یادداشت‌های خصوصی editorial/products/MARGAL-025/.", en: "Owner-provided facts, 20 December 2026; private notes in editorial/products/MARGAL-025/." },
    availableSummary: {
      fa: "طول‌ها ۲۳۰۰، ۲۵۰۰ و ۲۸۰۰ میلی‌متر؛ دوطرفه؛ قطر شفت ۱٫۹ تا ۲ میلی‌متر (به گزارش مالک)؛ قطر سر ۵ میلی‌متر؛ مو نایلون؛ پلی‌پروپیلن و پلی‌آمید (تخصیص نامشخص)؛ یک برس در جعبه؛ خانواده مشترک آندوسکوپ/کولونوسکوپ.",
      en: "Lengths 2300, 2500 and 2800 mm; double-ended; shaft diameter 1.9-2 mm (as reported); head diameter 5 mm; nylon bristles; polypropylene and polyamide (allocation unspecified); one brush per box; shared endoscope/colonoscope family.",
    },
  },
  "margal-reusable-endoscope-cleaning-brush": {
    provenance: { fa: "اطلاعات تأییدشده مالک (۲۰ دسامبر ۲۰۲۶)؛ بدون شواهد کاتالوگ سازنده", en: "Owner-provided facts (20 December 2026); no manufacturer catalogue evidence" },
    ownerConfirmed: {
      fa: "خانواده مشترک آندوسکوپ و کولونوسکوپ؛ قابل استفاده مجدد؛ قطر شفت ۱٫۹ تا ۲ میلی‌متر (به گزارش مالک)؛ قطر سر برس ۵ میلی‌متر؛ طول‌های 2300، 2500 و 2800 میلی‌متر؛ طراحی دوطرفه؛ موهای نایلون؛ فولاد ضد زنگ (قطعه مربوطه نامشخص؛ کل برس فولادی تأیید نشده)؛ یک برس در جعبه (اعلام پیشین مالک).",
      en: "Shared endoscope/colonoscope family; reusable; shaft diameter 1.9-2 mm (as reported by owner); brush head diameter 5 mm; lengths 2300, 2500 and 2800 mm; double-ended design; nylon bristles; stainless steel (component unconfirmed; whole brush not confirmed as steel); one brush per box (earlier owner statement).",
    },
    manufacturerEvidence: {
      fa: "ندارد؛ IFU، دستورالعمل استفاده مجدد یا سند فنی سازنده ارائه نشده است.",
      en: "None; no IFU, reuse instructions or manufacturer technical document supplied.",
    },
    comparator: NO_COMPARATOR,
    missing: {
      fa: "تخصیص مواد به هر قطعه، نقشه طول به مدل/SKU، دستورالعمل استفاده مجدد، حد چرخه، سازگاری، کد REF/GTIN/IRC/IMD، کشور ساخت، روش استریلیزاسیون، IFU، تأیید مقرراتی، موجودی، قیمت، تأیید مدل و حقوق تصویر کاندید، تأیید ترجمه و تأیید انتشار.",
      en: "Component material allocation, length-to-model/SKU mapping, reuse instructions, cycle limit, compatibility, REF/GTIN/IRC/IMD, country of manufacture, sterilization method, IFU, regulatory verification, availability, price, candidate photo model/rights confirmation, translation and publication approval.",
    },
    imageRights: {
      fa: "در رکورد محصول هیچ تصویری ثبت نشده است. عکس کاندید ارسالی مالک در editorial/products/MARGAL-022/ (وضعیت: تأییدنشده) برای پیش‌نمایش خصوصی استفاده می‌شود؛ مدل دقیق، حق انتشار و تأیید نهایی نامشخص است.",
      en: "No image is recorded on the product record. One owner-supplied candidate photo is archived in editorial/products/MARGAL-022/ (status: unapproved) and used only in the private preview; exact model, rights and final approval are unconfirmed.",
    },
    sourceEvidence: { fa: "اطلاعات ارائه‌شده مالک، ۲۰ دسامبر ۲۰۲۶؛ یادداشت‌های خصوصی editorial/products/MARGAL-025/.", en: "Owner-provided facts, 20 December 2026; private notes in editorial/products/MARGAL-025/." },
    availableSummary: {
      fa: "طول‌ها ۲۳۰۰، ۲۵۰۰ و ۲۸۰۰ میلی‌متر؛ دوطرفه؛ قطر شفت ۱٫۹ تا ۲ میلی‌متر (به گزارش مالک)؛ قطر سر ۵ میلی‌متر؛ مو نایلون؛ فولاد ضد زنگ (قطعه نامشخص)؛ یک برس در جعبه؛ قابل استفاده مجدد؛ خانواده مشترک آندوسکوپ/کولونوسکوپ.",
      en: "Lengths 2300, 2500 and 2800 mm; double-ended; shaft diameter 1.9-2 mm (as reported); head diameter 5 mm; nylon bristles; stainless steel (component unconfirmed); one brush per box; reusable; shared endoscope/colonoscope family.",
    },
  },
  "margal-single-use-colonoscope-cleaning-brush": {
    provenance: { fa: "اطلاعات تأییدشده مالک (۲۰ دسامبر ۲۰۲۶)؛ بدون شواهد کاتالوگ سازنده", en: "Owner-provided facts (20 December 2026); no manufacturer catalogue evidence" },
    ownerConfirmed: {
      fa: "مالک تأیید کرده که برس‌های آندوسکوپی و کولونوسکوپی یک خانواده‌اند؛ یک‌بارمصرف؛ قطر شفت ۱٫۹ تا ۲ میلی‌متر (به گزارش مالک)؛ قطر سر ۵ میلی‌متر؛ طول‌ها ۲۳۰۰، ۲۵۰۰ و ۲۸۰۰ میلی‌متر؛ دوطرفه؛ مو نایلون؛ پلی‌پروپیلن و پلی‌آمید (تخصیص نامشخص)؛ یک برس در جعبه (اعلام پیشین مالک).",
      en: "Owner confirmed that endoscope and colonoscope brushes are one family; single-use; shaft diameter 1.9-2 mm (as reported by owner); head diameter 5 mm; lengths 2300, 2500 and 2800 mm; double-ended; nylon bristles; polypropylene and polyamide (allocation unspecified); one brush per box (earlier owner statement).",
    },
    manufacturerEvidence: { fa: "ندارد؛ IFU یا کاتالوگ سازنده ارائه نشده است.", en: "None; no IFU or manufacturer catalogue supplied." },
    comparator: NO_COMPARATOR,
    missing: {
      fa: "تخصیص مواد به هر قطعه، نقشه طول به مدل/SKU، کد REF/GTIN/IRC/IMD، کشور ساخت، روش استریلیزاسیون، IFU، تأیید مقرراتی، موجودی، قیمت، سازگاری، تصویر تأییدشده (هیچ عکس کولونوسکوپ جایگزین نشده است)، تأیید ترجمه و تأیید انتشار.",
      en: "Component material allocation, length-to-model/SKU mapping, REF/GTIN/IRC/IMD, country of manufacture, sterilization method, IFU, regulatory verification, availability, price, compatibility, approved image (no colonoscope photo was substituted), translation and publication approval.",
    },
    imageRights: {
      fa: "در رکورد محصول هیچ تصویری ثبت نشده است و عکس کاندیدی برای کولونوسکوپ وجود ندارد؛ هیچ جایگزینی انجام نشده است. عکس کاندید خانواده برس فقط برای شناسه آندوسکوپ بایگانی شده و تأییدنشده است.",
      en: "No image is recorded on the product record and no colonoscope candidate photo exists; no substitution was made. The candidate brush photo is archived only for the endoscope IDs and remains unapproved.",
    },
    sourceEvidence: { fa: "اطلاعات ارائه‌شده مالک، ۲۰ دسامبر ۲۰۲۶؛ یادداشت‌های خصوصی editorial/products/MARGAL-025/.", en: "Owner-provided facts, 20 December 2026; private notes in editorial/products/MARGAL-025/." },
    availableSummary: {
      fa: "طول‌ها ۲۳۰۰، ۲۵۰۰ و ۲۸۰۰ میلی‌متر؛ دوطرفه؛ قطر شفت ۱٫۹ تا ۲ میلی‌متر؛ قطر سر ۵ میلی‌متر؛ مو نایلون؛ پلی‌پروپیلن و پلی‌آمید (تخصیص نامشخص)؛ یک برس در جعبه؛ یک خانواده با برس آندوسکوپ.",
      en: "Lengths 2300, 2500 and 2800 mm; double-ended; shaft diameter 1.9-2 mm; head diameter 5 mm; nylon bristles; polypropylene and polyamide (allocation unspecified); one brush per box; one family with the endoscope brush.",
    },
  },
  "margal-reusable-colonoscope-cleaning-brush": {
    provenance: { fa: "اطلاعات تأییدشده مالک (۲۰ دسامبر ۲۰۲۶)؛ بدون شواهد کاتالوگ سازنده", en: "Owner-provided facts (20 December 2026); no manufacturer catalogue evidence" },
    ownerConfirmed: {
      fa: "مالک تأیید کرده که برس‌های آندوسکوپی و کولونوسکوپی یک خانواده‌اند؛ قابل استفاده مجدد؛ قطر شفت ۱٫۹ تا ۲ میلی‌متر (به گزارش مالک)؛ قطر سر ۵ میلی‌متر؛ طول‌ها 2300، 2500 و 2800 میلی‌متر؛ دوطرفه؛ مو نایلون؛ فولاد ضد زنگ (قطعه نامشخص)؛ یک برس در جعبه (اعلام پیشین مالک).",
      en: "Owner confirmed that endoscope and colonoscope brushes are one family; reusable; shaft diameter 1.9-2 mm (as reported by owner); head diameter 5 mm; lengths 2300, 2500 and 2800 mm; double-ended; nylon bristles; stainless steel (component unconfirmed); one brush per box (earlier owner statement).",
    },
    manufacturerEvidence: { fa: "ندارد؛ IFU یا دستورالعمل استفاده مجدد ارائه نشده است.", en: "None; no IFU or reuse instructions supplied." },
    comparator: NO_COMPARATOR,
    missing: {
      fa: "تخصیص مواد به هر قطعه، نقشه طول به مدل/SKU، دستورالعمل استفاده مجدد، حد چرخه، سازگاری، کد REF/GTIN/IRC/IMD، کشور ساخت، روش استریلیزاسیون، IFU، تأیید مقرراتی، موجودی، قیمت، تصویر تأییدشده (هیچ عکس کولونوسکوپ جایگزین نشده است)، تأیید ترجمه و تأیید انتشار.",
      en: "Component material allocation, length-to-model/SKU mapping, reuse instructions, cycle limit, compatibility, REF/GTIN/IRC/IMD, country of manufacture, sterilization method, IFU, regulatory verification, availability, price, approved image (no colonoscope photo was substituted), translation and publication approval.",
    },
    imageRights: {
      fa: "در رکورد محصول هیچ تصویری ثبت نشده است و عکس کاندیدی برای کولونوسکوپ وجود ندارد؛ هیچ جایگزینی انجام نشده است. عکس کاندید خانواده برس فقط برای شناسه آندوسکوپ بایگانی شده و تأییدنشده است.",
      en: "No image is recorded on the product record and no colonoscope candidate photo exists; no substitution was made. The candidate brush photo is archived only for the endoscope IDs and remains unapproved.",
    },
    sourceEvidence: { fa: "اطلاعات ارائه‌شده مالک، ۲۰ دسامبر ۲۰۲۶؛ یادداشت‌های خصوصی editorial/products/MARGAL-025/.", en: "Owner-provided facts, 20 December 2026; private notes in editorial/products/MARGAL-025/." },
    availableSummary: {
      fa: "طول‌ها ۲۳۰۰، ۲۵۰۰ و ۲۸۰۰ میلی‌متر؛ دوطرفه؛ قطر شفت ۱٫۹ تا ۲ میلی‌متر؛ قطر سر ۵ میلی‌متر؛ مو نایلون؛ فولاد ضد زنگ (قطعه نامشخص)؛ یک برس در جعبه؛ قابل استفاده مجدد؛ یک خانواده با برس آندوسکوپ.",
      en: "Lengths 2300, 2500 and 2800 mm; double-ended; shaft diameter 1.9-2 mm; head diameter 5 mm; nylon bristles; stainless steel (component unconfirmed); one brush per box; reusable; one family with the endoscope brush.",
    },
  },
  "margal-surface-residual-protein-test": {
    provenance: { fa: "اطلاعات تأییدشده مالک (۲۰ دسامبر ۲۰۲۶)؛ بدون شواهد کاتالوگ سازنده", en: "Owner-provided facts (20 December 2026); no manufacturer catalogue evidence" },
    ownerConfirmed: {
      fa: "کاربرد: پایش کیفیت پاک‌سازی از نظر پروتئین باقیمانده سطحی؛ مالک شباهت محصول به ProCheck-C را تأیید کرده است، نه یکسان‌بودن با آن؛ بسته‌بندی ۵۰ و ۱۰۰ واحد (اعلام پیشین مالک؛ واحد شمارش نامشخص).",
      en: "Intended use: cleaning-quality monitoring of residual surface protein; owner confirmed similarity to ProCheck-C, not identity; packaging 50 and 100 units (earlier owner statement; counting unit unconfirmed).",
    },
    manufacturerEvidence: { fa: "ندارد؛ IFU یا برگه فنی سازنده ارائه نشده است.", en: "None; no IFU or manufacturer technical sheet supplied." },
    comparator: {
      fa: "ProCheck-C فقط به‌عنوان محصول مشابه ذکر شده است (تأیید شباهت توسط مالک، نه یکسان‌بودن). مقادیر عددی مقایسه‌ای/آستانه‌ها عمداً در خروجی نمایش داده نمی‌شوند و فقط در یادداشت خصوصی MARGAL-025 نگهداری می‌شوند.",
      en: "ProCheck-C is named only as a similar product (owner-confirmed similarity, not identity). Comparator/threshold numeric values are deliberately not rendered and stay only in private MARGAL-025 notes.",
    },
    missing: {
      fa: "زمان پاسخ، رنگ، شیمی، حساسیت، آستانه‌ها، تأیید واحد شمارش ۵۰/۱۰۰، کد REF/GTIN/IRC/IMD، کشور ساخت، IFU، تأیید مقرراتی، موجودی، قیمت، تأیید مدل و حقوق تصویر کاندید، تأیید ترجمه و تأیید انتشار.",
      en: "Response time, colour, chemistry, sensitivity, thresholds, confirmation of 50/100 counting unit, REF/GTIN/IRC/IMD, country of manufacture, IFU, regulatory verification, availability, price, candidate photo model/rights confirmation, translation and publication approval.",
    },
    imageRights: {
      fa: "در رکورد محصول هیچ تصویری ثبت نشده است. عکس کاندید ارسالی مالک در editorial/products/MARGAL-022/ (وضعیت: تأییدنشده) برای پیش‌نمایش خصوصی استفاده می‌شود؛ مدل دقیق، حق انتشار و تأیید نهایی نامشخص است.",
      en: "No image is recorded on the product record. One owner-supplied candidate photo is archived in editorial/products/MARGAL-022/ (status: unapproved) and used only in the private preview; exact model, rights and final approval are unconfirmed.",
    },
    sourceEvidence: { fa: "اطلاعات ارائه‌شده مالک، ۲۰ دسامبر ۲۰۲۶؛ یادداشت‌های خصوصی editorial/products/MARGAL-025/.", en: "Owner-provided facts, 20 December 2026; private notes in editorial/products/MARGAL-025/." },
    availableSummary: {
      fa: "کاربرد پایش کیفیت پاک‌سازی؛ شبیه ProCheck-C و نه یکسان با آن (تأیید مالک)؛ بسته‌بندی ۵۰ و ۱۰۰ واحد (واحد شمارش نامشخص).",
      en: "Cleaning-quality monitoring use; similar to ProCheck-C, not identical (owner confirmation); packaging 50 and 100 units (counting unit unconfirmed).",
    },
  },
  "margal-cannula-cleaning-brush": {
    provenance: { fa: "فقط نام خانواده، برند و دسته‌بندی؛ بدون شواهد کاتالوگ یا مشخصات", en: "Family name, brand and category only; no catalogue evidence or specifications" },
    ownerConfirmed: NONE_OWNER,
    manufacturerEvidence: { fa: "ندارد؛ سند یا کاتالوگ سازنده ارائه نشده است.", en: "None; no manufacturer document or catalogue supplied." },
    comparator: NO_COMPARATOR,
    missing: {
      fa: "همه مشخصات فنی (ابعاد، قطر، طول، طراحی، جنس، تعداد بسته‌بندی)، کد REF/GTIN/IRC/IMD، کشور ساخت، روش استریلیزاسیون، IFU، تأیید مقرراتی، موجودی، قیمت، تصویر معتبر با حق انتشار، تأیید ترجمه و تأیید انتشار.",
      en: "All technical specifications (dimensions, diameter, length, design, material, pack quantity), REF/GTIN/IRC/IMD, country of manufacture, sterilization method, IFU, regulatory verification, availability, price, approved image with rights, translation and publication approval.",
    },
    imageRights: {
      fa: "هیچ تصویری در رکورد یا بایگانی خصوصی برای این محصول وجود ندارد؛ هیچ جایگزینی انجام نشده است.",
      en: "No image exists in the record or private archive for this product; no substitution was made.",
    },
    sourceEvidence: { fa: "فقط نام خانواده و دسته‌بندی از فهرست پیش‌نویس مالک؛ بدون شاهد صفحه یا سند.", en: "Family name and category only from the owner draft list; no page or document evidence." },
    availableSummary: { fa: "هیچ مشخصه فنی ثبت نشده است؛ فقط نام خانواده، برند MARGAL و دسته برس‌ها.", en: "No technical specification recorded; only family name, MARGAL brand and cleaning-brushes category." },
  },
  "margal-surgical-instrument-rust-silicate-remover": {
    provenance: { fa: "فقط نام خانواده، برند و دسته‌بندی؛ بدون شواهد کاتالوگ یا مشخصات", en: "Family name, brand and category only; no catalogue evidence or specifications" },
    ownerConfirmed: NONE_OWNER,
    manufacturerEvidence: { fa: "ندارد؛ سند یا کاتالوگ سازنده ارائه نشده است.", en: "None; no manufacturer document or catalogue supplied." },
    comparator: NO_COMPARATOR,
    missing: {
      fa: "همه مشخصات فنی (ترکیب، حجم، کاربرد، روش مصرف، سازگاری)، کد REF/GTIN/IRC/IMD، کشور ساخت، IFU، تأیید مقرراتی، موجودی، قیمت، تصویر معتبر با حق انتشار، تأیید ترجمه و تأیید انتشار.",
      en: "All technical specifications (composition, volume, use, application method, compatibility), REF/GTIN/IRC/IMD, country of manufacture, IFU, regulatory verification, availability, price, approved image with rights, translation and publication approval.",
    },
    imageRights: {
      fa: "هیچ تصویری در رکورد یا بایگانی خصوصی برای این محصول وجود ندارد؛ هیچ جایگزینی انجام نشده است.",
      en: "No image exists in the record or private archive for this product; no substitution was made.",
    },
    sourceEvidence: { fa: "فقط نام خانواده و دسته‌بندی از فهرست پیش‌نویس مالک؛ بدون شاهد صفحه یا سند.", en: "Family name and category only from the owner draft list; no page or document evidence." },
    availableSummary: { fa: "هیچ مشخصه فنی ثبت نشده است؛ فقط نام خانواده، برند MARGAL و دسته نگهداری ابزار جراحی.", en: "No technical specification recorded; only family name, MARGAL brand and surgical-instrument-maintenance category." },
  },
};
