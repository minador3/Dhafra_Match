/**
 * Merchant Operations Console (Responsive Option 3):
 * - Desktop (>= 900px): Left sidebar + 4-KPI strip + Guest Sign-Ups table + Events, Harvest Alerts, & QR Stand Kit.
 * - Mobile (< 900px): Horizontal pill nav + 2x2 KPIs + tap-friendly booking cards (zero horizontal scroll).
 */

import { tr } from "../i18n/translations.js";
import { buildMerchantStandUrl, buildStandQrSvg } from "../services/links.js";

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function mountMerchantPortalView({ container, merchants, store, showToast }) {
  let showAddForm = false;

  function renderSignupsSection(state, host, lang) {
    const allEvents = state.events || [];
    const rows = state.reservations
      .map((res) => ({
        res,
        ev: allEvents.find((e) => e.id === res.eventId)
      }))
      .filter((item) => Boolean(item.ev));

    const filtered = rows.filter(({ res }) => {
      if (state.signupFilter === "confirmed") {
        return res.paymentStatus === "confirmed_free" || res.paymentStatus === "confirmed_paid";
      }
      if (state.signupFilter === "held") {
        return res.paymentStatus === "pending_direct";
      }
      return true;
    });

    const filterBar = `
      <div class="mp-filter-pills">
        <button type="button" class="filter-button" data-signup-filter="all" aria-pressed="${state.signupFilter === "all"}">All (${rows.length})</button>
        <button type="button" class="filter-button" data-signup-filter="confirmed" aria-pressed="${state.signupFilter === "confirmed"}">${escapeHtml(tr(lang, "mpConfirmedBadge"))}</button>
        <button type="button" class="filter-button" data-signup-filter="held" aria-pressed="${state.signupFilter === "held"}">${escapeHtml(tr(lang, "mpHeldBadge"))}</button>
      </div>
    `;

    if (!filtered.length) {
      return `
        <div class="mp-panel">
          <div class="mp-panel-head">
            <h2>${escapeHtml(tr(lang, "mpNavSignups"))}</h2>
            ${filterBar}
          </div>
          <p class="mp-empty-note">
            ${
              lang === "ar"
                ? "لا توجد حجوزات بعد. جرّب حجز مقعد من تبويب التقويم في عرض الزائر ليظهر هنا فوراً."
                : "No guest sign-ups yet. Reserve a spot in the Calendar tab (Visitor View) and it will appear here live."
            }
          </p>
        </div>
      `;
    }

    const bodyRows = filtered
      .map(({ res, ev }) => {
        const evTitle = lang === "ar" ? (ev.titleAr || ev.title) : ev.title;
        const isHeld = res.paymentStatus === "pending_direct";
        const badgeClass = isHeld ? "clay" : "sage";
        const statusText = isHeld ? tr(lang, "mpHeldBadge") : tr(lang, "mpConfirmedBadge");
        const total = ev.cost > 0 ? `${res.guests * ev.cost} AED` : tr(lang, "freeEntry");

        return `
          <tr>
            <td data-label="Code"><strong>${escapeHtml(res.code || "DHF-1001")}</strong></td>
            <td data-label="Guest">
              <div>${escapeHtml(res.name)}</div>
              <span class="mp-subtext">${escapeHtml(res.phone)} · ${res.guests} guest(s)</span>
            </td>
            <td data-label="Event">
              <div>${escapeHtml(evTitle)}</div>
              <span class="mp-subtext">${escapeHtml(ev.date)} · ${escapeHtml(total)}</span>
            </td>
            <td data-label="Status"><span class="pill-tag ${badgeClass}">${escapeHtml(statusText)}</span></td>
            <td data-label="Actions">
              <div class="mp-row-actions">
                ${
                  isHeld
                    ? `<button type="button" class="btn-primary mp-btn-sm" data-action="mp-confirm" data-event-id="${escapeHtml(ev.id)}">${escapeHtml(tr(lang, "mpConfirmPaid"))}</button>`
                    : ""
                }
                <button type="button" class="btn-secondary mp-btn-sm" data-action="mp-release" data-event-id="${escapeHtml(ev.id)}">${escapeHtml(tr(lang, "mpReleaseSpot"))}</button>
              </div>
            </td>
          </tr>
        `;
      })
      .join("");

    return `
      <div class="mp-panel">
        <div class="mp-panel-head">
          <h2>${escapeHtml(tr(lang, "mpNavSignups"))}</h2>
          ${filterBar}
        </div>
        <div class="mp-table-wrap">
          <table class="mp-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Guest</th>
                <th>Event</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>${bodyRows}</tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderEventsSection(state, host, lang) {
    const allEvents = state.events || [];
    const hostEvents = allEvents.filter((e) => e.merchantId === host.id || e.type === "merchant");

    const addFormHtml = showAddForm
      ? `
        <form class="mp-add-form" id="mp-add-event-form">
          <div class="mp-form-grid">
            <div class="form-field">
              <label for="mp-ev-title">Activity Title</label>
              <input id="mp-ev-title" type="text" required placeholder="e.g. Sunset Date Tasting & Farm Walk" />
            </div>
            <div class="form-field">
              <label for="mp-ev-date">Date</label>
              <input id="mp-ev-date" type="date" required value="2026-12-22" />
            </div>
            <div class="form-field">
              <label for="mp-ev-time">Time Window</label>
              <input id="mp-ev-time" type="text" required value="4:00 PM – 6:00 PM" />
            </div>
            <div class="form-field">
              <label for="mp-ev-cost">Price (AED, 0 = Free)</label>
              <input id="mp-ev-cost" type="number" min="0" value="60" />
            </div>
            <div class="form-field">
              <label for="mp-ev-cap">Capacity (Spots)</label>
              <input id="mp-ev-cap" type="number" min="1" max="50" value="10" />
            </div>
            <div class="form-field">
              <label for="mp-ev-desc">Short Description</label>
              <input id="mp-ev-desc" type="text" placeholder="Guided farm walk & tasting with local youth co-host" />
            </div>
          </div>
          <div style="display:flex; gap:8px; justify-content:flex-end; margin-top:12px;">
            <button type="button" class="btn-secondary" data-action="mp-cancel-add">Cancel</button>
            <button type="submit" class="btn-clay">Publish to Calendar</button>
          </div>
        </form>
      `
      : "";

    const listHtml = hostEvents
      .map((ev) => {
        const evTitle = lang === "ar" ? (ev.titleAr || ev.title) : ev.title;
        const booked = state.reservations.find((r) => r.eventId === ev.id)?.guests || 0;
        const remaining = Math.max(0, ev.spotsLeft - booked);
        return `
          <div class="mp-event-row">
            <div>
              <strong>${escapeHtml(evTitle)}</strong>
              <div class="mp-subtext">${escapeHtml(ev.date)} · ${escapeHtml(lang === "ar" ? ev.timeAr : ev.time)} · ${escapeHtml(ev.organizer)}</div>
            </div>
            <div class="mp-row-actions">
              <span class="pill-tag straw">${remaining}/${ev.capacity} left</span>
              <span class="pill-tag sage">${ev.cost ? `${ev.cost} AED` : tr(lang, "freeEntry")}</span>
              <button type="button" class="btn-secondary mp-btn-sm" data-action="mp-remove-event" data-event-id="${escapeHtml(ev.id)}">Remove</button>
            </div>
          </div>
        `;
      })
      .join("");

    return `
      <div class="mp-panel">
        <div class="mp-panel-head">
          <h2>${escapeHtml(tr(lang, "mpNavEvents"))}</h2>
          <button type="button" class="btn-clay mp-btn-sm" data-action="mp-toggle-add">${escapeHtml(tr(lang, "mpAddActivity"))}</button>
        </div>
        ${addFormHtml}
        <div class="mp-event-list">${listHtml || `<p class="mp-empty-note">No merchant activities listed yet.</p>`}</div>
      </div>
    `;
  }

  function renderAlertsSection(state, host, lang) {
    const currentAlert =
      state.merchantAlertOverrides[host.id] ?? (lang === "ar" ? host.harvestAlertAr || host.harvestAlert : host.harvestAlert);

    return `
      <div class="mp-panel">
        <div class="mp-panel-head">
          <h2>${escapeHtml(tr(lang, "mpNavAlerts"))}</h2>
          <span class="pill-tag sage">${state.savedIds.includes(host.id) ? "Subscribed by visitor" : "Ready to broadcast"}</span>
        </div>
        <form id="mp-alert-form" class="reserve-form">
          <div class="form-field">
            <label for="mp-alert-text">Seasonal Harvest Message (shown to saved visitors)</label>
            <textarea id="mp-alert-text" rows="3" class="mp-textarea">${escapeHtml(currentAlert)}</textarea>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="submit" class="btn-clay">${escapeHtml(tr(lang, "mpPublishAlert"))}</button>
            <button type="button" class="btn-secondary" data-action="mp-preview-saved">Preview in Saved View</button>
          </div>
        </form>
      </div>
    `;
  }

  function renderQrSection(host) {
    const standUrl = buildMerchantStandUrl(host.id);
    return `
      <div class="mp-panel">
        <div class="mp-panel-head">
          <h2>${escapeHtml(host.name)} — Stand QR Kit</h2>
        </div>
        <div class="mp-qr-card">
          <div class="mp-qr-box">${buildStandQrSvg(host.id)}</div>
          <div>
            <h3 style="font-size:1.1rem; margin-bottom:6px;">Scan to Save &amp; Message Directly</h3>
            <p class="mp-subtext" style="margin-bottom:10px;">Place this QR at your farm gate, shop counter, or Liwa Festival stand so visitors open your 3-photo Maker Card with zero app install.</p>
            <code class="mp-url-code">${escapeHtml(standUrl)}</code>
            <div style="display:flex; flex-wrap:wrap; gap:8px; margin-top:12px;">
              <button type="button" class="btn-primary mp-btn-sm" data-action="mp-copy-qr" data-url="${escapeHtml(standUrl)}">Copy Maker Link</button>
              <button type="button" class="btn-secondary mp-btn-sm" data-action="mp-open-card" data-merchant-id="${escapeHtml(host.id)}">Preview Maker Card</button>
              <button type="button" class="btn-secondary mp-btn-sm" data-action="mp-print-qr">Print Stand Card</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function render(state) {
    const lang = state.lang;
    const host = merchants.find((m) => m.id === state.activeHostMerchantId) || merchants[0];
    const allEvents = state.events || [];
    const totalSpotsLeft = allEvents.reduce((acc, ev) => {
      const booked = state.reservations.find((r) => r.eventId === ev.id)?.guests || 0;
      return acc + Math.max(0, ev.spotsLeft - booked);
    }, 0);
    const heldCount = state.reservations.filter((r) => r.paymentStatus === "pending_direct").length;
    const confirmedCount = state.reservations.length - heldCount;

    const navItems = [
      { id: "overview", label: tr(lang, "mpNavOverview") },
      { id: "signups", label: tr(lang, "mpNavSignups") },
      { id: "events", label: tr(lang, "mpNavEvents") },
      { id: "alerts", label: tr(lang, "mpNavAlerts") },
      { id: "qr", label: tr(lang, "mpNavQr") }
    ];

    const makerOptions = merchants
      .map(
        (m) =>
          `<option value="${escapeHtml(m.id)}" ${m.id === host.id ? "selected" : ""}>${escapeHtml(
            lang === "ar" ? m.nameAr || m.name : m.name
          )}</option>`
      )
      .join("");

    let mainContent = "";
    if (state.merchantSection === "overview") {
      mainContent = `
        ${renderSignupsSection(state, host, lang)}
        ${renderEventsSection(state, host, lang)}
      `;
    } else if (state.merchantSection === "signups") {
      mainContent = renderSignupsSection(state, host, lang);
    } else if (state.merchantSection === "events") {
      mainContent = renderEventsSection(state, host, lang);
    } else if (state.merchantSection === "alerts") {
      mainContent = renderAlertsSection(state, host, lang);
    } else if (state.merchantSection === "qr") {
      mainContent = renderQrSection(host);
    }

    container.innerHTML = `
      <div class="mp-layout">
        <aside class="mp-sidebar" aria-label="Merchant console navigation">
          <div class="mp-host-badge">
            <label for="mp-maker-select" class="mp-subtext" style="display:block; margin-bottom:4px;">${escapeHtml(tr(lang, "mpSwitchMaker"))}</label>
            <select id="mp-maker-select" class="mp-maker-select">${makerOptions}</select>
          </div>
          <nav class="mp-nav">
            ${navItems
              .map(
                (item) => `
              <button type="button" class="mp-nav-btn" data-mp-section="${item.id}" aria-current="${
                state.merchantSection === item.id ? "page" : "false"
              }">
                ${escapeHtml(item.label)}
              </button>
            `
              )
              .join("")}
          </nav>
        </aside>

        <div class="mp-main">
          <div class="mp-top-bar">
            <div>
              <h1 id="merchant-portal-heading" class="view-heading">${escapeHtml(tr(lang, "mpHeading"))}</h1>
              <p class="view-subtitle">${escapeHtml(tr(lang, "mpSub"))}</p>
            </div>
            <button type="button" class="btn-clay" data-action="mp-quick-add">${escapeHtml(tr(lang, "mpAddActivity"))}</button>
          </div>

          <div class="mp-kpi-grid">
            <div class="impact-metric">
              <strong>${state.reservations.length}</strong>
              <span>${escapeHtml(tr(lang, "mpNavSignups"))}</span>
            </div>
            <div class="impact-metric">
              <strong>${totalSpotsLeft}</strong>
              <span>${escapeHtml(tr(lang, "spotsLeft"))}</span>
            </div>
            <div class="impact-metric">
              <strong>${confirmedCount} / ${heldCount}</strong>
              <span>Confirmed / Held</span>
            </div>
            <div class="impact-metric">
              <strong>0%</strong>
              <span>${escapeHtml(tr(lang, "impactFee"))}</span>
            </div>
          </div>

          ${mainContent}
        </div>
      </div>
    `;

    container.querySelector("#mp-maker-select")?.addEventListener("change", (e) => {
      store.setActiveHostMerchant(e.target.value);
    });

    container.querySelector("#mp-add-event-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const title = container.querySelector("#mp-ev-title")?.value || "";
      const date = container.querySelector("#mp-ev-date")?.value || "2026-12-22";
      const time = container.querySelector("#mp-ev-time")?.value || "";
      const cost = container.querySelector("#mp-ev-cost")?.value || "0";
      const capacity = container.querySelector("#mp-ev-cap")?.value || "10";
      const description = container.querySelector("#mp-ev-desc")?.value || "";
      store.addMerchantEvent({
        merchantId: host.id,
        title,
        date,
        time,
        cost,
        capacity,
        description
      });
      showAddForm = false;
      showToast("Activity published to Calendar");
    });

    container.querySelector("#mp-alert-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const text = container.querySelector("#mp-alert-text")?.value || "";
      store.updateMerchantAlert(host.id, text);
      showToast("Harvest alert updated");
    });
  }

  container.addEventListener("click", (event) => {
    const navBtn = event.target.closest("[data-mp-section]");
    if (navBtn) {
      store.setMerchantSection(navBtn.dataset.mpSection);
      return;
    }

    const filterBtn = event.target.closest("[data-signup-filter]");
    if (filterBtn) {
      store.setSignupFilter(filterBtn.dataset.signupFilter);
      return;
    }

    if (event.target.closest('[data-action="mp-quick-add"]')) {
      showAddForm = true;
      store.setMerchantSection("events");
      return;
    }

    if (event.target.closest('[data-action="mp-toggle-add"]')) {
      showAddForm = !showAddForm;
      render(store.getState());
      return;
    }

    if (event.target.closest('[data-action="mp-cancel-add"]')) {
      showAddForm = false;
      render(store.getState());
      return;
    }

    const confirmBtn = event.target.closest('[data-action="mp-confirm"]');
    if (confirmBtn) {
      store.confirmReservationPayment(confirmBtn.dataset.eventId);
      showToast("Payment confirmed");
      return;
    }

    const releaseBtn = event.target.closest('[data-action="mp-release"]');
    if (releaseBtn) {
      store.cancelReservation(releaseBtn.dataset.eventId);
      showToast("Spot released back to Calendar");
      return;
    }

    const removeEvBtn = event.target.closest('[data-action="mp-remove-event"]');
    if (removeEvBtn) {
      store.removeMerchantEvent(removeEvBtn.dataset.eventId);
      showToast("Activity removed from Calendar");
      return;
    }

    if (event.target.closest('[data-action="mp-preview-saved"]')) {
      const st = store.getState();
      if (!st.savedIds.includes(st.activeHostMerchantId)) {
        store.toggleSaved(st.activeHostMerchantId);
      }
      store.setPreviewAlertMerchant(st.activeHostMerchantId);
      store.setActiveTab("saved");
      return;
    }

    const copyBtn = event.target.closest('[data-action="mp-copy-qr"]');
    if (copyBtn) {
      navigator.clipboard?.writeText(copyBtn.dataset.url).catch(() => {});
      showToast("Maker QR link copied");
      return;
    }

    const openCardBtn = event.target.closest('[data-action="mp-open-card"]');
    if (openCardBtn) {
      store.openMerchantModal(openCardBtn.dataset.merchantId);
      return;
    }

    if (event.target.closest('[data-action="mp-print-qr"]')) {
      window.print();
    }
  });

  render(store.getState());
  store.subscribe(render);
}
