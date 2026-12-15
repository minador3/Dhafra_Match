/**
 * Merchant Operations Console (Responsive Option 3):
 * - Requires Merchant Sign-In so each maker only accesses their own events, sign-ups, alerts, and QR kit.
 * - Desktop (>= 900px): Left sidebar + 4-KPI strip + Guest Sign-Ups table.
 * - Mobile (< 900px): Horizontal pill nav + 2x2 KPIs + tap-friendly booking cards.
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

  function renderLoginView(lang) {
    const quickDemos = merchants.slice(0, 3);
    return `
      <div class="mp-login-wrap">
        <div class="mp-login-card">
          <span class="pill-tag clay" style="margin-bottom:10px;">${escapeHtml(tr(lang, "merchantPortalBtn"))}</span>
          <h1 id="merchant-portal-heading" class="view-heading" style="font-size:1.7rem;">
            ${lang === "ar" ? "تسجيل دخول التاجر" : "Maker Sign-In"}
          </h1>
          <p class="view-subtitle" style="margin-bottom:18px;">
            ${
              lang === "ar"
                ? "سجّل الدخول برمز المتجر لإدارة فعالياتك وحجوزات ضيوفك وبطاقة QR الخاصة بك فقط."
                : "Sign in with your Maker ID to manage only your own activities, guest sign-ups, harvest alerts, and QR stand kit."
            }
          </p>

          <form id="mp-login-form" class="reserve-form">
            <div class="form-field">
              <label for="mp-login-id">${lang === "ar" ? "رمز التاجر (مثال: ADF-001)" : "Maker ID (e.g. ADF-001)"}</label>
              <input id="mp-login-id" type="text" required placeholder="ADF-001" value="ADF-001" />
            </div>
            <div class="form-field">
              <label for="mp-login-pin">${lang === "ar" ? "الرمز السري للعرض التجريبي" : "Demo PIN"}</label>
              <input id="mp-login-pin" type="password" required value="1234" />
            </div>
            <button type="submit" class="btn-primary" style="width:100%;">
              ${lang === "ar" ? "دخول إلى لوحة التحكم" : "Sign In to My Console"}
            </button>
          </form>

          <div class="mp-demo-accounts">
            <span class="mp-subtext" style="display:block; margin-bottom:8px;">
              ${lang === "ar" ? "دخول سريع للتجربة:" : "Quick demo sign-in:"}
            </span>
            <div style="display:flex; flex-wrap:wrap; gap:8px;">
              ${quickDemos
                .map(
                  (m) => `
                <button type="button" class="btn-secondary mp-btn-sm" data-action="mp-quick-login" data-merchant-id="${escapeHtml(m.id)}">
                  ${escapeHtml(m.id)} · ${escapeHtml(lang === "ar" ? m.nameAr || m.name : m.name)}
                </button>
              `
                )
                .join("")}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderSignupsSection(state, host, lang) {
    const allEvents = state.events || [];
    const hostEventIds = new Set(allEvents.filter((e) => e.merchantId === host.id).map((e) => e.id));
    const rows = state.reservations
      .filter((res) => hostEventIds.has(res.eventId))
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
                ? "لا توجد حجوزات لفعالياتك بعد. جرّب حجز مقعد لإحدى فعاليات هذا المتجر من التقويم."
                : "No guest sign-ups for your activities yet. Reserve one of your events in the Calendar tab to see it here."
            }
          </p>
        </div>
      `;
    }

    const lblCode = lang === "ar" ? "الرمز" : "Code";
    const lblName = lang === "ar" ? "اسم الضيف" : "Guest Name";
    const lblPhone = lang === "ar" ? "رقم الهاتف" : "Phone";
    const lblVisitors = lang === "ar" ? "عدد الزوار" : "Visitors";
    const lblEvent = lang === "ar" ? "الفعالية" : "Event";
    const lblStatus = lang === "ar" ? "الحالة" : "Status";
    const lblActions = lang === "ar" ? "الإجراءات" : "Actions";

    const bodyRows = filtered
      .map(({ res, ev }) => {
        const evTitle = lang === "ar" ? (ev.titleAr || ev.title) : ev.title;
        const isHeld = res.paymentStatus === "pending_direct";
        const badgeClass = isHeld ? "clay" : "sage";
        const statusText = isHeld ? tr(lang, "mpHeldBadge") : tr(lang, "mpConfirmedBadge");
        const total = ev.cost > 0 ? `${res.guests * ev.cost} AED` : tr(lang, "freeEntry");
        const cleanTel = String(res.phone || "").replace(/[^+\d]/g, "");

        return `
          <tr>
            <td data-label="${lblCode}"><strong>${escapeHtml(res.code || "DHF-1001")}</strong></td>
            <td data-label="${lblName}"><strong>${escapeHtml(res.name)}</strong></td>
            <td data-label="${lblPhone}"><a class="mp-phone-link" href="tel:${escapeHtml(cleanTel)}">${escapeHtml(res.phone)}</a></td>
            <td data-label="${lblVisitors}"><span class="pill-tag straw">${res.guests}</span></td>
            <td data-label="${lblEvent}">
              <div>${escapeHtml(evTitle)}</div>
              <span class="mp-subtext">${escapeHtml(ev.date)} · ${escapeHtml(total)}</span>
            </td>
            <td data-label="${lblStatus}"><span class="pill-tag ${badgeClass}">${escapeHtml(statusText)}</span></td>
            <td data-label="${lblActions}">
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
        <p class="mp-subtext" style="margin-bottom:10px;">
          ${escapeHtml(tr(lang, "holdWindowNote"))}
        </p>
        <div class="mp-table-wrap">
          <table class="mp-table">
            <thead>
              <tr>
                <th>${lblCode}</th>
                <th>${lblName}</th>
                <th>${lblPhone}</th>
                <th>${lblVisitors}</th>
                <th>${lblEvent}</th>
                <th>${lblStatus}</th>
                <th>${lblActions}</th>
              </tr>
            </thead>
            <tbody>${bodyRows}</tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderEventsSection(state, host, lang) {
    const hostEvents = (state.events || []).filter((e) => e.merchantId === host.id);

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
        const evReservations = state.reservations.filter((r) => r.eventId === ev.id);
        const booked = evReservations.reduce((sum, r) => sum + (Number(r.guests) || 0), 0);
        const remaining = Math.max(0, ev.spotsLeft - booked);
        const visitorWord = lang === "ar" ? "زوار" : "visitors";
        const guestChips = evReservations
          .map((r) => {
            const label = r.guests === 1 && lang !== "ar" ? "visitor" : visitorWord;
            return `<span class="mp-guest-chip"><strong>${escapeHtml(r.name)}</strong> · ${escapeHtml(r.phone)} · ${r.guests} ${label}</span>`;
          })
          .join("");
        const guestsHtml = evReservations.length ? `<div class="mp-event-guests">${guestChips}</div>` : "";
        return `
          <div class="mp-event-row">
            <div style="flex:1; min-width:220px;">
              <strong>${escapeHtml(evTitle)}</strong>
              <div class="mp-subtext">${escapeHtml(ev.date)} · ${escapeHtml(lang === "ar" ? ev.timeAr : ev.time)}</div>
              ${guestsHtml}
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
        </div>
        ${addFormHtml}
        <div class="mp-event-list">${listHtml || `<p class="mp-empty-note">You haven't added any activities yet. Click "+ Add Activity" above to publish one.</p>`}</div>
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

    if (!state.loggedInMerchantId) {
      container.innerHTML = renderLoginView(lang);
      container.querySelector("#mp-login-form")?.addEventListener("submit", (e) => {
        e.preventDefault();
        const idInput = container.querySelector("#mp-login-id")?.value || "";
        const ok = store.loginMerchant(idInput);
        if (!ok) {
          showToast(lang === "ar" ? "رمز التاجر غير موجود" : "Maker ID not found (try ADF-001)");
        }
      });
      return;
    }

    const host = merchants.find((m) => m.id === state.loggedInMerchantId);
    if (!host) {
      store.logoutMerchant();
      return;
    }

    const hostEvents = (state.events || []).filter((e) => e.merchantId === host.id);
    const hostEventIds = new Set(hostEvents.map((e) => e.id));
    const hostReservations = state.reservations.filter((r) => hostEventIds.has(r.eventId));

    const totalSpotsLeft = hostEvents.reduce((acc, ev) => {
      const booked = hostReservations.find((r) => r.eventId === ev.id)?.guests || 0;
      return acc + Math.max(0, ev.spotsLeft - booked);
    }, 0);
    const heldCount = hostReservations.filter((r) => r.paymentStatus === "pending_direct").length;
    const confirmedCount = hostReservations.length - heldCount;

    const navItems = [
      { id: "overview", label: tr(lang, "mpNavOverview") },
      { id: "signups", label: tr(lang, "mpNavSignups") },
      { id: "events", label: tr(lang, "mpNavEvents") },
      { id: "alerts", label: tr(lang, "mpNavAlerts") },
      { id: "qr", label: tr(lang, "mpNavQr") }
    ];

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

    const hostName = lang === "ar" ? host.nameAr || host.name : host.name;
    const hostTown = lang === "ar" ? host.townAr || host.town : host.town;

    container.innerHTML = `
      <div class="mp-layout">
        <aside class="mp-sidebar" aria-label="Merchant console navigation">
          <div class="mp-host-badge">
            <strong style="display:block; font-size:0.95rem;">${escapeHtml(hostName)}</strong>
            <span class="mp-subtext" style="display:block; margin-bottom:8px;">${escapeHtml(host.id)} · ${escapeHtml(hostTown)}</span>
            <button type="button" class="btn-secondary mp-btn-sm" style="width:100%; margin-bottom:10px;" data-action="mp-logout">
              ${lang === "ar" ? "تسجيل الخروج" : "Sign Out"}
            </button>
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
              <strong>${hostReservations.length}</strong>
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
    const quickLogin = event.target.closest('[data-action="mp-quick-login"]');
    if (quickLogin) {
      store.loginMerchant(quickLogin.dataset.merchantId);
      return;
    }

    if (event.target.closest('[data-action="mp-logout"]')) {
      showAddForm = false;
      store.logoutMerchant();
      return;
    }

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
      showAddForm = !showAddForm;
      store.setMerchantSection("events");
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
      if (st.loggedInMerchantId) {
        if (!st.savedIds.includes(st.loggedInMerchantId)) {
          store.toggleSaved(st.loggedInMerchantId);
        }
        store.setPreviewAlertMerchant(st.loggedInMerchantId);
      }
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
