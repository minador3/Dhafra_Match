/**
 * Reusable woven-framed Merchant Gallery Card.
 * Uses town labels (no festival stand numbers) and a clean Bookmark icon on the photo.
 */

import { tr } from "../i18n/translations.js";
import { buildWhatsAppUrl, isValidWhatsApp } from "../services/links.js";
import { FALLBACK_ART_DATA_URI, renderSaduStripSvg } from "./weavingPatterns.js";

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function bookmarkSvg(isSaved) {
  return `<svg viewBox="0 0 24 24" fill="${isSaved ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M6 4h12a1 1 0 0 1 1 1v16l-7-4-7 4V5a1 1 0 0 1 1-1Z"/>
  </svg>`;
}

export function renderMerchantCard(merchant, { isSaved, lang }) {
  const name = lang === "ar" ? (merchant.nameAr || merchant.name) : merchant.name;
  const town = lang === "ar" ? (merchant.townAr || merchant.town) : merchant.town;
  const story = lang === "ar" ? (merchant.storyAr || merchant.story) : merchant.story;
  const youth = lang === "ar" ? (merchant.youthHostAr || merchant.youthHost) : merchant.youthHost;
  const photo = merchant.photos?.[0] || FALLBACK_ART_DATA_URI;

  const hasWa = isValidWhatsApp(merchant.whatsapp);
  const waUrl = hasWa ? buildWhatsAppUrl(merchant, { mode: "visit", lang }) : "";

  const primaryCta = hasWa
    ? `<a class="btn-primary" style="flex:1;" href="${escapeHtml(waUrl)}" target="_blank" rel="noopener" data-action="track-wa">${escapeHtml(tr(lang, "whatsappBtn"))}</a>`
    : merchant.website
      ? `<a class="btn-primary" style="flex:1;" href="${escapeHtml(merchant.website)}" target="_blank" rel="noopener">${escapeHtml(tr(lang, "websiteBtn"))}</a>`
      : `<button type="button" class="btn-primary" style="flex:1;" data-action="open-merchant" data-merchant-id="${escapeHtml(merchant.id)}">${escapeHtml(tr(lang, "storyBtn"))}</button>`;

  return `
    <article class="woven-card" data-merchant-card="${escapeHtml(merchant.id)}">
      <div class="woven-photo-frame">
        <div class="woven-photo-inner" data-action="open-merchant" data-merchant-id="${escapeHtml(merchant.id)}" style="cursor:pointer;">
          <img src="${escapeHtml(photo)}" alt="${escapeHtml(name)}" onerror="this.onerror=null;this.src='${FALLBACK_ART_DATA_URI}'" />
          <button
            type="button"
            class="card-bookmark-btn"
            data-action="toggle-save"
            data-merchant-id="${escapeHtml(merchant.id)}"
            aria-pressed="${isSaved ? "true" : "false"}"
            aria-label="${escapeHtml(isSaved ? tr(lang, "savedBtn") : tr(lang, "saveBtn"))}"
          >
            ${bookmarkSvg(isSaved)}
          </button>
        </div>
      </div>
      <div class="woven-band-trim" aria-hidden="true">${renderSaduStripSvg(640, 12)}</div>
      <div class="card-body">
        <div class="card-badge-row">
          <span class="pill-tag clay">${escapeHtml(town)}</span>
        </div>

        <h2 class="card-title" data-action="open-merchant" data-merchant-id="${escapeHtml(merchant.id)}" style="cursor:pointer;">${escapeHtml(name)}</h2>
        <p class="card-summary">${escapeHtml(story)}</p>

        ${youth ? `<div class="card-youth-note"><strong>${escapeHtml(tr(lang, "youthRole"))}:</strong> ${escapeHtml(youth)}</div>` : ""}

        <div class="card-actions">
          ${primaryCta}
          <button type="button" class="btn-secondary" data-action="open-merchant" data-merchant-id="${escapeHtml(merchant.id)}">
            ${escapeHtml(tr(lang, "storyBtn"))}
          </button>
        </div>
      </div>
    </article>
  `;
}
