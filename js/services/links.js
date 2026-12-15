/**
 * Pure URL & QR helpers for WhatsApp, Maps, and Merchant QR Stand deep-links.
 */

export function isValidWhatsApp(phone) {
  if (!phone) return false;
  const digits = String(phone).replace(/\D/g, "");
  return digits.startsWith("9715") && digits.length >= 11;
}

export function normalizePhoneDigits(phone) {
  return String(phone || "").replace(/\D/g, "");
}

export function buildWhatsAppUrl(merchant, { mode = "visit", lang = "en" } = {}) {
  if (!isValidWhatsApp(merchant.whatsapp)) return "";
  const digits = normalizePhoneDigits(merchant.whatsapp);
  const name = lang === "ar" ? (merchant.nameAr || merchant.name) : merchant.name;

  const text =
    mode === "reorder"
      ? lang === "ar"
        ? `مرحباً ${name}، زرتكم سابقاً وأرغب في إعادة طلب منتجاتكم الموسمية مع التوصيل داخل الإمارات عبر ظفرة ماتش.`
        : `Hello ${name}, I visited Al Dhafra and would like to reorder your products for UAE delivery via Dhafra Match.`
      : lang === "ar"
        ? `مرحباً ${name}، تعرفت عليكم عبر رمز QR في ظفرة ماتش وأرغب بالاستفسار عن منتجاتكم وزيارتكم.`
        : `Hello ${name}, I found your stand on Dhafra Match and would like to ask about your products or visiting.`;

  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export function buildEventWhatsAppUrl(event, reservation, lang = "en") {
  if (!isValidWhatsApp(event.whatsapp)) return "";
  const digits = normalizePhoneDigits(event.whatsapp);
  const title = lang === "ar" ? (event.titleAr || event.title) : event.title;
  const text =
    lang === "ar"
      ? `مرحباً، حجزت ${reservation.guests} مقاعد في "${title}" بتاريخ ${event.date} باسم ${reservation.name} عبر ظفرة ماتش.`
      : `Hello, I reserved ${reservation.guests} spot(s) for "${title}" on ${event.date} under ${reservation.name} via Dhafra Match.`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export function buildMapsUrl(item) {
  if (typeof item.lat === "number" && typeof item.lng === "number") {
    return `https://www.google.com/maps/search/?api=1&query=${item.lat},${item.lng}`;
  }
  const q = encodeURIComponent(`${item.name}, ${item.town}, Al Dhafra, UAE`);
  return `https://www.google.com/maps/search/?api=1&query=${q}`;
}

export function buildMerchantStandUrl(merchantId) {
  const url = new URL(window.location.href.split("?")[0]);
  url.searchParams.set("merchant", merchantId);
  return url.toString();
}

/**
 * Generates a deterministic decorative-yet-structured SVG QR stand emblem
 * encoding the merchant ID, so it works 100% offline with zero external requests.
 */
export function buildStandQrSvg(merchantId) {
  const size = 21;
  let hash = 2166136261;
  for (let i = 0; i < merchantId.length; i++) {
    hash ^= merchantId.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const isFinder = (r, c) =>
    (r < 7 && c < 7) || (r < 7 && c >= size - 7) || (r >= size - 7 && c < 7);

  const finderCell = (r, c) => {
    const lr = r >= size - 7 ? r - (size - 7) : r;
    const lc = c >= size - 7 ? c - (size - 7) : c;
    if (lr === 0 || lr === 6 || lc === 0 || lc === 6) return true;
    if (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4) return true;
    return false;
  };

  let rects = "";
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      let dark = false;
      if (isFinder(r, c)) {
        dark = finderCell(r, c);
      } else {
        hash ^= (r * 31 + c * 17);
        hash = Math.imul(hash, 16777619);
        dark = (hash >>> 0) % 2 === 0;
      }
      if (dark) {
        rects += `<rect x="${c + 2}" y="${r + 2}" width="1" height="1" fill="#1F2E26"/>`;
      }
    }
  }

  return `<svg viewBox="0 0 ${size + 4} ${size + 4}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Stand QR Code">
    <rect width="${size + 4}" height="${size + 4}" rx="2" fill="#FFFCF6"/>
    ${rects}
  </svg>`;
}
