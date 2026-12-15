/**
 * Saved view: post-visit WhatsApp reorders, seasonal harvest alerts,
 * reserved off-season visits, and Community Impact strip.
 */

import { tr } from "../i18n/translations.js";
import { buildEventWhatsAppUrl, buildWhatsAppUrl, isValidWhatsApp } from "../services/links.js";

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function mountSavedView({ container, alertSlot, merchants, events, store, showToast }) {
  function renderAlertBanner(state) {
    if (!alertSlot || !state.previewAlertMerchantId) {
      if (alertSlot) alertSlot.innerHTML = "";
      return;
    }

    const m = merchants.find((item) => item.id === state.previewAlertMerchantId);
    if (!m) {
      alertSlot.innerHTML = "";
      return;
    }

    const lang = state.lang;
    const name = lang === "ar" ? (m.nameAr || m.name) : m.name;
    const msg = state.merchantAlertOverrides?.[m.id] ?? (lang === "ar" ? (m.harvestAlertAr || m.harvestAlert) : m.harvestAlert);
    const waUrl = isValidWhatsApp(m.whatsapp) ? buildWhatsAppUrl(m, { mode: "reorder", lang }) : "";

    alertSlot.innerHTML = `
      <div class="alert-banner">
        <div>
          <strong style="display:block; font-size:0.9rem;">${escapeHtml(name)}</strong>
          <span style="font-size:0.84rem; color:var(--ink-secondary);">${escapeHtml(msg)}</span>
        </div>
        <div style="display:flex; gap:8px;">
          ${waUrl ? `<a class="btn-primary" style="min-height:36px; padding:6px 14px;" href="${escapeHtml(waUrl)}" target="_blank" rel="noopener">${escapeHtml(tr(lang, "reorderWhatsapp"))}</a>` : ""}
          <button type="button" class="btn-secondary" style="min-height:36px; padding:6px 12px;" data-action="dismiss-alert">${escapeHtml(tr(lang, "closeBtn"))}</button>
        </div>
      </div>
    `;
  }

  function render(state) {
    renderAlertBanner(state);
    const lang = state.lang;
    const savedMerchants = state.savedIds
      .map((id) => merchants.find((m) => m.id === id))
      .filter(Boolean);

    const reservedItems = state.reservations
      .map((res) => ({
        res,
        ev: (state.events || events).find((e) => e.id === res.eventId)
      }))
      .filter((item) => Boolean(item.ev));

    const merchantsHtml = savedMerchants.length
      ? savedMerchants
          .map((m) => {
            const name = lang === "ar" ? (m.nameAr || m.name) : m.name;
            const town = lang === "ar" ? (m.townAr || m.town) : m.town;
            const alertText = state.merchantAlertOverrides?.[m.id] ?? (lang === "ar" ? (m.harvestAlertAr || m.harvestAlert) : m.harvestAlert);
            const hasWa = isValidWhatsApp(m.whatsapp);
            const waUrl = hasWa ? buildWhatsAppUrl(m, { mode: "reorder", lang }) : "";
            const alertOn = state.alertEnabledIds.includes(m.id);

            return `
              <div class="saved-item-card">
                <div class="saved-item-top">
                  <div>
                    <h3>${escapeHtml(name)}</h3>
                    <span style="font-size:0.8rem; color:var(--ink-secondary);">${escapeHtml(town)}</span>
                  </div>
                  <button type="button" class="btn-secondary" style="min-height:32px; padding:4px 10px; font-size:0.75rem;" data-action="unsave-merchant" data-merchant-id="${escapeHtml(m.id)}">
                    &times;
                  </button>
                </div>
                <p style="font-size:0.83rem; color:var(--ink-secondary); margin-bottom:10px;">${escapeHtml(alertText)}</p>
                <div style="display:flex; flex-wrap:wrap; gap:8px;">
                  ${
                    hasWa
                      ? `<a class="btn-primary" style="min-height:38px; padding:6px 14px; font-size:0.82rem;" href="${escapeHtml(waUrl)}" target="_blank" rel="noopener" data-action="track-wa">${escapeHtml(tr(lang, "reorderWhatsapp"))}</a>`
                      : m.website
                        ? `<a class="btn-primary" style="min-height:38px; padding:6px 14px; font-size:0.82rem;" href="${escapeHtml(m.website)}" target="_blank" rel="noopener">${escapeHtml(tr(lang, "websiteBtn"))}</a>`
                        : ""
                  }
                  <button type="button" class="btn-secondary" style="min-height:38px; padding:6px 12px; font-size:0.8rem;" data-action="preview-alert" data-merchant-id="${escapeHtml(m.id)}">
                    ${escapeHtml(tr(lang, "previewAlertBtn"))}
                  </button>
                  <button type="button" class="btn-secondary" style="min-height:38px; padding:6px 12px; font-size:0.8rem;" data-action="toggle-alert" data-merchant-id="${escapeHtml(m.id)}">
                    ${escapeHtml(tr(lang, "harvestAlertsLabel"))}: ${alertOn ? "ON" : "OFF"}
                  </button>
                </div>
              </div>
            `;
          })
          .join("")
      : `<p style="font-size:0.88rem; color:var(--ink-muted); margin-top:10px;">${escapeHtml(tr(lang, "noSavedMerchants"))}</p>`;

    const reservationsHtml = reservedItems.length
      ? reservedItems
          .map(({ res, ev }) => {
            const title = lang === "ar" ? (ev.titleAr || ev.title) : ev.title;
            const time = lang === "ar" ? (ev.timeAr || ev.time) : ev.time;
            const isPendingDirect = res.paymentStatus === "pending_direct";
            const totalAed = ev.cost > 0 ? res.guests * ev.cost : 0;
            const guestWord = lang === "ar" ? "ضيوف" : res.guests === 1 ? "guest" : "guests";
            const statusLabel = res.paymentStatus === "confirmed_paid" ? tr(lang, "mpConfirmedBadge") : isPendingDirect ? tr(lang, "pendingPayBadge") : tr(lang, "reservedBadge");
            const statusClass = isPendingDirect ? "clay" : "sage";
            const waUrl = isValidWhatsApp(ev.whatsapp) ? buildEventWhatsAppUrl(ev, res, lang) : "";
            return `
              <div class="saved-item-card">
                <div class="saved-item-top">
                  <div>
                    <h3>${escapeHtml(title)}</h3>
                    <span style="font-size:0.8rem; color:var(--ink-secondary);">
                      ${escapeHtml(ev.date)} · ${escapeHtml(time)} · ${res.guests} ${escapeHtml(guestWord)}${totalAed > 0 ? ` · ${totalAed} AED` : ` · ${escapeHtml(tr(lang, "freeEntry"))}`}
                    </span>
                    ${res.code ? `<div style="margin-top:4px;"><span class="pill-tag straw">${escapeHtml(res.code)}</span></div>` : ""}
                  </div>
                  <span class="pill-tag ${statusClass}">${escapeHtml(statusLabel)}</span>
                </div>
                ${isPendingDirect ? `<p style="font-size:0.78rem; color:var(--ink-secondary); margin-bottom:8px;">${escapeHtml(tr(lang, "holdWindowNote"))}</p>` : ""}
                <div style="display:flex; flex-wrap:wrap; gap:8px; margin-top:8px;">
                  ${waUrl ? `<a class="btn-primary" style="min-height:38px; padding:6px 14px; font-size:0.82rem;" href="${escapeHtml(waUrl)}" target="_blank" rel="noopener" data-action="track-wa">${escapeHtml(isPendingDirect ? tr(lang, "payWhatsappBtn") : tr(lang, "whatsappOrganizer"))}</a>` : ""}
                  <button type="button" class="btn-secondary" style="min-height:38px; padding:6px 12px; font-size:0.8rem;" data-action="cancel-res" data-event-id="${escapeHtml(ev.id)}">
                    ${escapeHtml(tr(lang, "cancelReserve"))}
                  </button>
                </div>
              </div>
            `;
          })
          .join("")
      : `<p style="font-size:0.88rem; color:var(--ink-muted); margin-top:10px;">${escapeHtml(tr(lang, "noReservedEvents"))}</p>`;

    container.innerHTML = `
      <div class="view-header" style="display:flex; justify-content:space-between; align-items:flex-end; flex-wrap:wrap; gap:12px;">
        <div>
          <h1 id="saved-heading" class="view-heading">${escapeHtml(tr(lang, "savedHeading"))}</h1>
          <p class="view-subtitle">${escapeHtml(tr(lang, "savedSub"))}</p>
        </div>
        <button type="button" class="btn-secondary" style="min-height:36px; padding:6px 14px; font-size:0.78rem;" data-action="reset-demo">
          ${escapeHtml(tr(lang, "resetDemo"))}
        </button>
      </div>

      <div class="impact-strip">
        <div class="impact-metric">
          <strong>${savedMerchants.length}</strong>
          <span>${escapeHtml(tr(lang, "impactMerchants"))}</span>
        </div>
        <div class="impact-metric">
          <strong>${reservedItems.length}</strong>
          <span>${escapeHtml(tr(lang, "impactVisits"))}</span>
        </div>
        <div class="impact-metric">
          <strong>0%</strong>
          <span>${escapeHtml(tr(lang, "impactFee"))}</span>
        </div>
      </div>

      <div class="saved-grid">
        <section class="saved-section-box">
          <h2>${escapeHtml(tr(lang, "savedMerchantsTitle"))}</h2>
          <form id="email-alert-form" style="display:flex; gap:8px; margin-top:10px;">
            <input type="email" id="subscriber-email" value="${escapeHtml(state.subscriberEmail)}" placeholder="${escapeHtml(tr(lang, "emailPlaceholder"))}" style="flex:1; min-height:40px; padding:6px 12px; border-radius:999px; border:1px solid var(--border-woven); background:var(--bg-canvas);" />
            <button type="submit" class="btn-secondary" style="min-height:40px; padding:6px 14px;">${escapeHtml(tr(lang, "saveEmailBtn"))}</button>
          </form>
          ${merchantsHtml}
        </section>

        <section class="saved-section-box">
          <h2>${escapeHtml(tr(lang, "savedEventsTitle"))}</h2>
          ${reservationsHtml}
        </section>
      </div>
    `;

    container.querySelector("#email-alert-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = container.querySelector("#subscriber-email")?.value || "";
      store.setSubscriberEmail(val);
      showToast(lang === "ar" ? "تم حفظ بريد تنبيهات الحصاد" : "Harvest alert email saved");
    });
  }

  alertSlot?.addEventListener("click", (event) => {
    if (event.target.closest('[data-action="dismiss-alert"]')) {
      store.setPreviewAlertMerchant(null);
    }
  });

  container.addEventListener("click", (event) => {
    const unsave = event.target.closest('[data-action="unsave-merchant"]');
    if (unsave) {
      store.toggleSaved(unsave.dataset.merchantId);
      return;
    }

    const preview = event.target.closest('[data-action="preview-alert"]');
    if (preview) {
      store.setPreviewAlertMerchant(preview.dataset.merchantId);
      return;
    }

    const toggle = event.target.closest('[data-action="toggle-alert"]');
    if (toggle) {
      store.toggleHarvestAlert(toggle.dataset.merchantId);
      return;
    }

    const cancel = event.target.closest('[data-action="cancel-res"]');
    if (cancel) {
      store.cancelReservation(cancel.dataset.eventId);
      showToast("Reservation cancelled");
      return;
    }

    if (event.target.closest('[data-action="track-wa"]')) {
      store.trackWhatsAppClick();
      return;
    }

    if (event.target.closest('[data-action="reset-demo"]')) {
      store.resetDemo();
      showToast("Demo state reset");
    }
  });

  render(store.getState());
  store.subscribe(render);
}
