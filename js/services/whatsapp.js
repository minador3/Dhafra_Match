/**
 * Pure URL builders for zero-commission WhatsApp direct messaging and map handoff.
 */

function sanitizePhone(phone) {
  return String(phone || "").replace(/[^0-9]/g, "");
}

export function buildVisitWhatsAppUrl(producer) {
  const phone = sanitizePhone(producer.whatsapp);
  const featuredItem = producer.products?.[0] || "your local products";
  const message =
    `Hello ${producer.name}, I found you on Dhafra Match while exploring Al Dhafra. ` +
    `I would love to visit or ask about ${featuredItem}.`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export function buildReorderWhatsAppUrl(producer) {
  const phone = sanitizePhone(producer.whatsapp);
  const productList = (producer.products || []).slice(0, 2).join(" and ");
  const message =
    `Hello ${producer.name}, I saved your farm on Dhafra Match during my trip to Al Dhafra. ` +
    `Could I place a post-visit order for ${productList}?`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export function buildDirectionsUrl(producer) {
  const [lat, lng] = producer.coords || [23.65, 53.7];
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${lat},${lng}`)}`;
}
