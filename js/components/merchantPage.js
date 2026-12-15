/**
 * Merchant Story Sheet (also opens via QR deep-link ?merchant=<id>).
 * Pull-down-to-close on touch, backdrop/Esc on desktop, Share button next to title.
 */

import { tr } from "../i18n/translations.js";
import {
  buildMapsUrl,
  buildMerchantStandUrl,
  buildWhatsAppUrl,
  isValidWhatsApp
} from "../services/links.js";
import { FALLBACK_ART_DATA_URI, renderSaduStripSvg } from "./weavingPatterns.js";

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function shareIconSvg() {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/>
    <polyline points="16 6 12 2 8 6"/>
    <line x1="12" y1="2" x2="12" y2="15"/>
  </svg>`;
}

export function attachPullDownToClose(sheet, onClose) {
  if (!sheet) return;
  let startY = 0;
  let dy = 0;
  let pulling = false;

  sheet.addEventListener(
    "touchstart",
    (e) => {
      if (sheet.scrollTop <= 0) {
        startY = e.touches[0].clientY;
        dy = 0;
        pulling = true;
        sheet.style.transition = "none";
      }
    },
    { passive: true }
  );

  sheet.addEventListener(
    "touchmove",
    (e) => {
      if (!pulling) return;
      dy = e.touches[0].clientY - startY;
      if (dy > 0 && sheet.scrollTop <= 0) {
        sheet.style.transform = `translateY(${dy}px)`;
      }
    },
    { passive: true }
  );

  sheet.addEventListener("touchend", () => {
    if (!pulling) return;
    pulling = false;
    sheet.style.transition = "transform 200ms cubic-bezier(0.22, 1, 0.36, 1)";
    if (dy > 95) {
      onClose();
    } else {
      sheet.style.transform = "";
    }
  });
}

export function mountMerchantPage({ slot, merchants, events, store, showToast }) {
  function render(state) {
    if (!state.activeMerchantId) {
      slot.hidden = true;
      slot.innerHTML = "";
      return;
    }

    const merchant = merchants.find((m) => m.id === state.activeMerchantId);
    if (!merchant) {
      slot.hidden = true;
      slot.innerHTML = "";
      return;
    }

    const lang = state.lang;
    const isSaved = state.savedIds.includes(merchant.id);
    const name = lang === "ar" ? (merchant.nameAr || merchant.name) : merchant.name;
    const town = lang === "ar" ? (merchant.townAr || merchant.town) : merchant.town;
    const story = lang === "ar" ? (merchant.storyAr || merchant.story) : merchant.story;
    const schedule = lang === "ar" ? (merchant.scheduleAr || merchant.schedule) : merchant.schedule;
    const youth = lang === "ar" ? (merchant.youthHostAr || merchant.youthHost) : merchant.youthHost;
    const specialties = lang === "ar" ? (merchant.specialtiesAr || merchant.specialties) : merchant.specialties;
    const photos = merchant.photos?.length ? merchant.photos : [FALLBACK_ART_DATA_URI];
    const photo1 = photos[0] || FALLBACK_ART_DATA_URI;
    const photo2 = photos[1] || photo1;
    const photo3 = photos[2] || photo2;

    const hasWa = isValidWhatsApp(merchant.whatsapp);
    const waUrl = hasWa ? buildWhatsAppUrl(merchant, { mode: "visit", lang }) : "";
    const standUrl = buildMerchantStandUrl(merchant.id);
    const hostedEvents = (state.events || events).filter((e) => e.merchantId === merchant.id);

    const inlinePhoto = (src, alt) => `
      <figure class="sheet-inline-photo">
        <div class="sheet-inline-photo-inner">
          <img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}" onerror="this.onerror=null;this.src='${FALLBACK_ART_DATA_URI}'" />
        </div>
        <div class="woven-band-trim" aria-hidden="true">${renderSaduStripSvg(640, 10)}</div>
      </figure>
    `;

    slot.hidden = false;
    slot.innerHTML = `
      <div class="modal-sheet" id="merchant-sheet" role="dialog" aria-modal="true" aria-label="${escapeHtml(name)}">
        <div class="sheet-drag-bar" aria-hidden="true"><span class="sheet-drag-pill"></span></div>
        <div class="merchant-sheet-hero">
          <img src="${escapeHtml(photo1)}" alt="${escapeHtml(name)}" onerror="this.onerror=null;this.src='${FALLBACK_ART_DATA_URI}'" />
        </div>
        <div class="woven-band-trim" aria-hidden="true">${renderSaduStripSvg(720, 12)}</div>
        <div class="merchant-sheet-body">
          <div class="card-badge-row">
            <span class="pill-tag clay">${escapeHtml(town)}</span>
            <div style="display:flex; align-items:center; gap:8px;">
              <button type="button" class="icon-action-btn" data-action="share-merchant" data-url="${escapeHtml(standUrl)}" data-title="${escapeHtml(name)}" aria-label="${escapeHtml(tr(lang, "shareBtn"))}">
                ${shareIconSvg()}
              </button>
              <button type="button" class="btn-secondary" style="min-height:36px; padding:4px 14px;" data-action="toggle-save" data-merchant-id="${escapeHtml(merchant.id)}">
                ${escapeHtml(isSaved ? tr(lang, "savedBtn") : tr(lang, "saveBtn"))}
              </button>
            </div>
          </div>

          <h2 style="font-size:1.55rem; margin-bottom:4px;">${escapeHtml(name)}</h2>
          <p class="card-meta" style="margin-bottom:14px;">${escapeHtml(schedule)}</p>

          ${youth ? `<div class="card-youth-note" style="margin-bottom:16px;"><strong>${escapeHtml(tr(lang, "youthRole"))}:</strong> ${escapeHtml(youth)}</div>` : ""}

          <h3 style="font-size:1.06rem; margin-bottom:6px;">${escapeHtml(tr(lang, "ourStory"))}</h3>
          <p style="font-size:0.94rem; color:var(--ink-secondary); line-height:1.6; margin-bottom:16px;">${escapeHtml(story)}</p>

          ${inlinePhoto(photo2, `${name} — ${specialties[0] || ""}`)}

          <h3 style="font-size:1.02rem; margin-bottom:8px;">${escapeHtml(tr(lang, "specialties"))}</h3>
          <ul class="sheet-specialties-list">
            ${specialties.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}
          </ul>

          ${inlinePhoto(photo3, `${name} — ${town}`)}

          <div style="display:flex; flex-wrap:wrap; gap:8px;">
            ${hasWa ? `<a class="btn-primary" style="flex:1; min-width:180px;" href="${escapeHtml(waUrl)}" target="_blank" rel="noopener" data-action="track-wa">${escapeHtml(tr(lang, "whatsappBtn"))}</a>` : ""}
            ${merchant.website ? `<a class="btn-secondary" href="${escapeHtml(merchant.website)}" target="_blank" rel="noopener">${escapeHtml(tr(lang, "websiteBtn"))}</a>` : ""}
            ${merchant.phone ? `<a class="btn-secondary" href="tel:${escapeHtml(merchant.phone)}">${escapeHtml(tr(lang, "callBtn"))}</a>` : ""}
            <a class="btn-secondary" href="${escapeHtml(buildMapsUrl(merchant))}" target="_blank" rel="noopener">${escapeHtml(tr(lang, "mapsBtn"))}</a>
          </div>

          ${
            hostedEvents.length
              ? `
                <div class="woven-divider" aria-hidden="true">${renderSaduStripSvg(700, 14)}</div>
                <h3 style="font-size:1.05rem; margin-bottom:8px;">${escapeHtml(tr(lang, "hostedActivities"))}</h3>
                ${hostedEvents
                  .map((ev) => {
                    const evTitle = lang === "ar" ? (ev.titleAr || ev.title) : ev.title;
                    return `
                      <div class="saved-item-card" style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
                        <div>
                          <strong style="font-size:0.94rem;">${escapeHtml(evTitle)}</strong>
                          <div style="font-size:0.8rem; color:var(--ink-secondary);">${escapeHtml(ev.date)} · ${escapeHtml(lang === "ar" ? ev.timeAr : ev.time)}</div>
                        </div>
                        <button type="button" class="btn-clay" style="min-height:38px; padding:6px 14px;" data-action="jump-reserve" data-event-id="${escapeHtml(ev.id)}">
                          ${escapeHtml(tr(lang, "reserveSpot"))}
                        </button>
                      </div>
                    `;
                  })
                  .join("")}
              `
              : ""
          }
        </div>
      </div>
    `;

    attachPullDownToClose(slot.querySelector("#merchant-sheet"), () => store.closeMerchantModal());
  }

  slot.addEventListener("click", (event) => {
    if (event.target === slot) {
      store.closeMerchantModal();
      return;
    }

    const saveBtn = event.target.closest('[data-action="toggle-save"]');
    if (saveBtn) {
      const nowSaved = store.toggleSaved(saveBtn.dataset.merchantId);
      showToast(nowSaved ? "Saved for post-visit orders" : "Removed from saved");
      return;
    }

    if (event.target.closest('[data-action="track-wa"]')) {
      store.trackWhatsAppClick();
      return;
    }

    const jumpBtn = event.target.closest('[data-action="jump-reserve"]');
    if (jumpBtn) {
      const evId = jumpBtn.dataset.eventId;
      store.closeMerchantModal();
      store.setActiveTab("calendar");
      store.openReserveModal(evId);
      return;
    }

    const shareBtn = event.target.closest('[data-action="share-merchant"]');
    if (shareBtn) {
      const url = shareBtn.dataset.url;
      const title = shareBtn.dataset.title;
      if (navigator.share) {
        navigator.share({ title, url }).catch(() => {});
      } else {
        navigator.clipboard?.writeText(url).catch(() => {});
        showToast(tr(store.getState().lang, "shareCopied"));
      }
    }
  });

  render(store.getState());
  store.subscribe(render);
}
