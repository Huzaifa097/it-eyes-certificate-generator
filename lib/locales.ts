export type Locale = "en" | "ur";

export function resolveLocale(value: string | undefined): Locale {
  return value === "ur" ? "ur" : "en";
}

export function localeDirection(locale: Locale) {
  return locale === "ur" ? "rtl" : "ltr";
}

export function calendarDate(value: string, locale: Locale) {
  const regional = locale === "ur" ? "ur-PK" : "en";
  return new Intl.DateTimeFormat(regional, { dateStyle: "long", timeZone: "UTC" })
    .format(new Date(value + "T00:00:00Z"));
}

export const messages = {
  en: {
    nav: { home: "Home", brandHome: "IT Eyes home", brand: "Certificate Generator", main: "Main navigation",
      templates: "Templates", verify: "Verify certificate", verifyShort: "Verify", open: "Open studio", language: "Language", theme: "Switch color theme" },
    home: {
      badge: "Free & open source", title: "Make achievement", emphasis: "official.",
      description: "A certificate studio for schools, academies, and training teams. Design once, issue to a whole class, and verify awards with a scan.",
      create: "Create a certificate", demo: "Try the demo", explore: "Explore the templates", sample: "Sample certificate",
      media: "Print-ready PDF & high-resolution PNG", library: "The template library", start: "Start with a design.",
      choose: "Choose a style for your occasion, then make it your own in the studio.",
      workflow: "From design to delivery", cohort: "Built for your next cohort.", license: "Open source · MIT License",
      features: [
        { title: "Make it yours", description: "Add your institution’s logo, signature, fonts and colours. See changes as you edit." },
        { title: "Issue in batches", description: "Import a class list from CSV and download up to 200 personalised certificates in one ZIP." },
        { title: "Verify with a scan", description: "Enable QR verification. Anyone with the link can check the certificate ID." },
      ],
    },
    studio: {
      studio: "Certificate studio", heading: "Build your certificate.", description: "Design, personalise and export in one workspace.",
      loadSample: "Load sample", settings: "Certificate settings", sections: "Editor sections",
      content: "Content", design: "Design", recipients: "Recipients", details: "Certificate details", designSettings: "Design settings",
      institution: "Institution", title: "Certificate title", recipient: "Recipient name", signatory: "Signatory name", role: "Signatory role",
      achievement: "Achievement", achievementHint: "Describe what the recipient achieved.", date: "Date awarded",
      template: "Template", ink: "Ink colour", paper: "Paper colour",
      upload: { logo: "Upload logo", signature: "Upload signature", background: "Upload background" },
      remove: { logo: "Remove logo", signature: "Remove signature", background: "Remove background" },
      font: "Upload a custom font", removeFont: "Remove custom font", localAssets: "Image and font uploads stay in this tab.",
      bulk: "Bulk recipients", csvHint: "Import up to {max} recipients. Include a {name} column and optional {achievement} and {date} columns.",
      csv: "Import CSV", sampleBatch: "Sample batch", example: "Example CSV", previewRecipient: "Preview recipient", clear: "Clear recipients",
      preview: "Live preview", demo: "Demo", a4: "A4 landscape", print: "Print at A4 landscape", count: "Recipients: {count}",
      ariaPreview: "{title} for {recipient} from {institution}", export: "Export options", enableQr: "Enable QR verification",
      key: "Issuer key", keyHint: "Requires a configured server and issuer key. Verification shares the certificate ID.",
      format: "File format", pdf: "PDF · Print-ready", png: "PNG · 3600 × 2550", download: "Download {format}",
      reading: "Reading uploads…", preparing: "Preparing export…", rendering: "Rendered {done} of {total}",
      registering: "Registering verification records…", ready: "Download ready · Certificates: {count}",
      errors: {
        imageType: "Choose a PNG, JPEG or WebP image under 5 MB.", imageSize: "The image could not be loaded. Use an image up to 5000 × 5000 pixels.",
        fontType: "Choose a WOFF, WOFF2, TTF or OTF font under 5 MB.", fontLoad: "The font could not be loaded.",
        csvSize: "Choose a CSV file under 250 KB.", csvRead: "Unable to read this CSV.",
        csvQuotes: "The CSV contains malformed quoting.", csvFields: "The CSV needs a unique name column and no duplicate headers.",
        csvCount: "Import between 1 and {max} recipients per batch.",
        csvRow: "Check data row {row}. Use a name up to 120 characters, an achievement up to 220 characters, and a date in YYYY-MM-DD format.",
        required: "Enter an institution, title, recipient name and valid award date for each certificate.",
        key: "Enter the 64-character issuer key to register verification records.",
        denied: "Check your issuer key and open the studio from the configured verification origin.",
        conflict: "A certificate ID or verification token is already in use. Try the export again.",
        unavailable: "Verification is unavailable. Ask the issuer to check the server configuration and storage.",
        register: "Could not register verification records.", export: "Could not generate certificates.",
        size: "This export exceeds 96 MB. Split the recipient list or use a smaller background image.",
        png: "Could not generate a PNG.",
      },
    },
    verify: {
      title: "Verify a certificate.", instructions: "Scan the QR code on the certificate or paste its verification link below.",
      field: "Verification link or token", placeholder: "Paste the link or token", checking: "Checking…", submit: "Check certificate",
      found: "Certificate ID registered", missing: "No record matches this verification link.",
      invalid: "Enter a valid verification link from this site or a 64-character token.",
      offline: "Verification is temporarily unavailable. Try again shortly.",
      privacy: "For privacy, verification shows only the registered ID. Compare it with the ID printed on the certificate.",
    },
    certificate: {
      institution: "Institution Name", title: "Certificate of Completion", recipient: "Recipient Name",
      presented: "Proudly presented to", achievement: "Add a description of the achievement or programme.",
      signatory: "Authorised signatory", role: "Signatory", date: "Award date", awarded: "Date awarded", preview: "Certificate preview",
    },
  },
  ur: {
    nav: { home: "صفحۂ اول", brandHome: "آئی ٹی آئیز کا صفحۂ اول", brand: "سرٹیفکیٹ جنریٹر", main: "مرکزی رہنمائی",
      templates: "سانچے", verify: "سرٹیفکیٹ کی تصدیق", verifyShort: "تصدیق", open: "اسٹوڈیو کھولیں", language: "زبان", theme: "رنگوں کا انداز بدلیں" },
    home: {
      badge: "مفت اور اوپن سورس", title: "کامیابی کو دیں", emphasis: "باضابطہ پہچان۔",
      description: "اسکولوں، اکیڈمیوں اور تربیتی اداروں کے لیے سرٹیفکیٹ اسٹوڈیو۔ ایک بار ڈیزائن بنائیں، پوری جماعت کے لیے سرٹیفکیٹ جاری کریں اور کیو آر کوڈ سے تصدیق کریں۔",
      create: "سرٹیفکیٹ بنائیں", demo: "نمونہ آزمائیں", explore: "سانچے دیکھیں", sample: "نمونہ سرٹیفکیٹ",
      media: "طباعت کے لیے پی ڈی ایف اور اعلیٰ معیار کی پی این جی", library: "سانچوں کا مجموعہ", start: "اپنا ڈیزائن منتخب کریں۔",
      choose: "اپنی تقریب کے لیے مناسب انداز چنیں اور اسے اسٹوڈیو میں اپنی ضرورت کے مطابق بدلیں۔",
      workflow: "ڈیزائن سے اجرا تک", cohort: "آپ کی اگلی جماعت کے لیے۔", license: "اوپن سورس · ایم آئی ٹی لائسنس",
      features: [
        { title: "اپنی مرضی کا ڈیزائن", description: "اپنے ادارے کا لوگو، دستخط، خط اور رنگ شامل کریں۔ تبدیلیاں فوراً دیکھیں۔" },
        { title: "ایک ساتھ سرٹیفکیٹ جاری کریں", description: "سی ایس وی سے فہرست درآمد کریں اور ۲۰۰ تک سرٹیفکیٹ ایک زپ فائل میں ڈاؤن لوڈ کریں۔" },
        { title: "اسکین سے تصدیق", description: "کیو آر تصدیق فعال کریں۔ لنک رکھنے والا شخص سرٹیفکیٹ کا شناختی نمبر جانچ سکتا ہے۔" },
      ],
    },
    studio: {
      studio: "سرٹیفکیٹ اسٹوڈیو", heading: "اپنا سرٹیفکیٹ بنائیں۔", description: "ایک ہی جگہ ڈیزائن بنائیں، تفصیلات شامل کریں اور فائل ڈاؤن لوڈ کریں۔",
      loadSample: "نمونہ لوڈ کریں", settings: "سرٹیفکیٹ کی ترتیبات", sections: "ترمیم کے حصے",
      content: "متن", design: "ڈیزائن", recipients: "وصول کنندگان", details: "سرٹیفکیٹ کی تفصیلات", designSettings: "ڈیزائن کی ترتیبات",
      institution: "ادارہ", title: "سرٹیفکیٹ کا عنوان", recipient: "وصول کنندہ کا نام", signatory: "دستخط کنندہ کا نام", role: "دستخط کنندہ کا عہدہ",
      achievement: "کامیابی", achievementHint: "وصول کنندہ کی کامیابی بیان کریں۔", date: "تاریخِ اجرا",
      template: "سانچہ", ink: "متن کا رنگ", paper: "پس منظر کا رنگ",
      upload: { logo: "لوگو اپ لوڈ کریں", signature: "دستخط اپ لوڈ کریں", background: "پس منظر اپ لوڈ کریں" },
      remove: { logo: "لوگو ہٹائیں", signature: "دستخط ہٹائیں", background: "پس منظر ہٹائیں" },
      font: "اپنا خط اپ لوڈ کریں", removeFont: "اپنا خط ہٹائیں", localAssets: "تصاویر اور خط کی فائلیں اسی ٹیب میں رہتی ہیں۔",
      bulk: "وصول کنندگان کی فہرست", csvHint: "{max} تک وصول کنندگان درآمد کریں۔ {name} کالم ضروری ہے، جبکہ {achievement} اور {date} اختیاری ہیں۔",
      csv: "سی ایس وی درآمد کریں", sampleBatch: "نمونہ فہرست", example: "نمونہ سی ایس وی", previewRecipient: "وصول کنندہ کا پیش منظر", clear: "فہرست صاف کریں",
      preview: "براہِ راست پیش منظر", demo: "نمونہ", a4: "افقی A4", print: "افقی A4 پر پرنٹ کریں", count: "وصول کنندگان: {count}",
      ariaPreview: "{institution} کی جانب سے {recipient} کے لیے {title}", export: "ڈاؤن لوڈ کی ترتیبات", enableQr: "کیو آر تصدیق فعال کریں",
      key: "جاری کنندہ کی کلید", keyHint: "درست سرور اور جاری کنندہ کی کلید درکار ہیں۔ تصدیق میں صرف شناختی نمبر دکھایا جاتا ہے۔",
      format: "فائل کی قسم", pdf: "پی ڈی ایف · طباعت کے لیے", png: "پی این جی · ۲۵۵۰ × ۳۶۰۰", download: "{format} ڈاؤن لوڈ کریں",
      reading: "فائلیں پڑھی جا رہی ہیں…", preparing: "فائل تیار ہو رہی ہے…", rendering: "{total} میں سے {done} تیار ہو گئے",
      registering: "تصدیقی ریکارڈ درج ہو رہے ہیں…", ready: "ڈاؤن لوڈ تیار ہے · سرٹیفکیٹ: {count}",
      errors: {
        imageType: "۵ ایم بی سے چھوٹی پی این جی، جے پی ای جی یا ویب پی تصویر منتخب کریں۔", imageSize: "تصویر لوڈ نہیں ہوئی۔ زیادہ سے زیادہ ۵۰۰۰ × ۵۰۰۰ پکسل کی تصویر استعمال کریں۔",
        fontType: "۵ ایم بی سے چھوٹی WOFF، WOFF2، TTF یا OTF فائل منتخب کریں۔", fontLoad: "خط لوڈ نہیں ہو سکا۔",
        csvSize: "۲۵۰ کے بی سے چھوٹی سی ایس وی فائل منتخب کریں۔", csvRead: "سی ایس وی فائل پڑھی نہیں جا سکی۔",
        csvQuotes: "سی ایس وی میں اقتباسی نشان درست نہیں ہیں۔", csvFields: "سی ایس وی میں name کالم لازم ہے۔ کالموں کے نام دہرائے نہ جائیں۔",
        csvCount: "ایک فہرست میں ۱ سے {max} تک وصول کنندگان درآمد کریں۔",
        csvRow: "قطار {row} جانچیں۔ نام ۱۲۰، کامیابی ۲۲۰ حروف تک اور تاریخ YYYY-MM-DD کی صورت میں لکھیں۔",
        required: "ہر سرٹیفکیٹ کے لیے ادارہ، عنوان، وصول کنندہ کا نام اور درست تاریخِ اجرا درج کریں۔",
        key: "تصدیقی ریکارڈ درج کرنے کے لیے جاری کنندہ کی ۶۴ حروف والی کلید لکھیں۔",
        denied: "جاری کنندہ کی کلید جانچیں اور اسٹوڈیو تصدیق کے لیے مقررہ پتے سے کھولیں۔",
        conflict: "شناختی نمبر یا تصدیقی ٹوکن پہلے سے استعمال میں ہے۔ دوبارہ کوشش کریں۔",
        unavailable: "تصدیق دستیاب نہیں۔ جاری کنندہ سے سرور اور ذخیرہ گاہ کی ترتیبات جانچنے کو کہیں۔",
        register: "تصدیقی ریکارڈ درج نہیں ہو سکے۔", export: "سرٹیفکیٹ تیار نہیں ہو سکے۔",
        size: "فائل ۹۶ ایم بی سے بڑی ہے۔ فہرست کو تقسیم کریں یا چھوٹی پس منظر تصویر استعمال کریں۔",
        png: "پی این جی فائل تیار نہیں ہو سکی۔",
      },
    },
    verify: {
      title: "سرٹیفکیٹ کی تصدیق کریں۔", instructions: "سرٹیفکیٹ پر موجود کیو آر کوڈ اسکین کریں یا تصدیقی لنک نیچے چسپاں کریں۔",
      field: "تصدیقی لنک یا ٹوکن", placeholder: "لنک یا ٹوکن چسپاں کریں", checking: "جانچ جاری ہے…", submit: "سرٹیفکیٹ جانچیں",
      found: "سرٹیفکیٹ کا شناختی نمبر درج ہے", missing: "اس تصدیقی لنک سے کوئی ریکارڈ نہیں ملا۔",
      invalid: "اسی ویب سائٹ کا درست تصدیقی لنک یا ۶۴ حروف کا ٹوکن درج کریں۔",
      offline: "تصدیق عارضی طور پر دستیاب نہیں۔ کچھ دیر بعد دوبارہ کوشش کریں۔",
      privacy: "رازداری کے لیے صرف درج شدہ شناختی نمبر دکھایا جاتا ہے۔ اسے سرٹیفکیٹ پر چھپے نمبر سے ملائیں۔",
    },
    certificate: {
      institution: "ادارے کا نام", title: "تکمیل کا سرٹیفکیٹ", recipient: "وصول کنندہ کا نام",
      presented: "باعزت طور پر پیش کیا جاتا ہے", achievement: "کامیابی یا تربیتی پروگرام کی تفصیل شامل کریں۔",
      signatory: "مجاز دستخط کنندہ", role: "دستخط کنندہ", date: "تاریخِ اجرا", awarded: "تاریخِ اجرا", preview: "سرٹیفکیٹ کا پیش منظر",
    },
  },
};

type MessageShape<T> = T extends string ? string : T extends (infer Item)[] ? MessageShape<Item>[] :
  T extends object ? { [K in keyof T]: MessageShape<T[K]> } : T;

// Keep both dictionaries structurally complete as messages change.
messages.ur satisfies MessageShape<typeof messages.en>;
messages.en satisfies MessageShape<typeof messages.ur>;

export function interpolate(message: string, values: Record<string, string | number>) {
  return message.replace(/\{(\w+)\}/g, (match, key: string) => String(Object.hasOwn(values, key) ? values[key] : match));
}
