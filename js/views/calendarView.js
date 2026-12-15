/**
 * Calendar view ("Upcoming events"):
 * - Mobile: tapping a date opens a pull-down bottom sheet of that day's events.
 * - Desktop: left month grid + right Selected Day (or full month) schedule.
 * - Host/Guide bio on every event + Free vs Paid (0% fee Direct Hold) reservation flow.
 */

import { tr } from "../i18n/translations.js";
import { buildEventWhatsAppUrl, isValidWhatsApp } from "../services/links.js";
import { attachPullDownToClose } from "../components/merchantPage.js";
import { FALLBACK_ART_DATA_URI, renderSaduStripSvg } from "../components/weavingPatterns.js";

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const MONTHS = {
  "2026-12": { year: 2026, month: 11, labelEn: "December 2026", labelAr: "ديسمبر 2026" },
  "2027-01": { year: 2027, month: 0, labelEn: "January 2027", labelAr: "يناير 2027" }
};

export function mountCalendarView({ container, daySlot, reserveSlot, events, store, showToast }) {
  function getRemainingSpots(ev, reservations) {
    const reserved = reservations.find((r) => r.eventId === ev.id);
    return Math.max(0, ev.spotsLeft - (reserved ? reserved.guests : 0));
  }

  function renderEventCard(ev, state) {
    const lang = state.lang;
    const title = lang === "ar" ? (ev.titleAr || ev.title) : ev.title;
    const loc = lang === "ar" ? (ev.locationAr || ev.location) : ev.location;
    const time = lang === "ar" ? (ev.timeAr || ev.time) : ev.time;
    const desc = lang === "ar" ? (ev.descriptionAr || ev.description) : ev.description;
    const guide = lang === "ar" ? (ev.youthGuideAr || ev.youthGuide) : ev.youthGuide;
    const guideBio = lang === "ar" ? (ev.guideBioAr || ev.guideBio) : ev.guideBio;
    const remaining = getRemainingSpots(ev, state.reservations);
    const existingRes = state.reservations.find((r) => r.eventId === ev.id);
    const typeLabel = ev.type === "gov" ? tr(lang, "govTour") : tr(lang, "merchantActivity");
    const badgeClass = ev.type === "gov" ? "clay" : "sage";

    return `
      <article class="woven-card">
        <div class="woven-photo-frame">
          <div class="woven-photo-inner">
            <img src="${escapeHtml(ev.photo)}" alt="${escapeHtml(title)}" onerror="this.onerror=null;this.src='${FALLBACK_ART_DATA_URI}'" />
          </div>
        </div>
        <div class="woven-band-trim" aria-hidden="true">${renderSaduStripSvg(520, 12)}</div>
        <div class="card-body">
          <div class="card-badge-row">
            <span class="pill-tag ${badgeClass}">${escapeHtml(typeLabel)}</span>
            <span class="pill-tag straw">${remaining}/${ev.capacity} ${escapeHtml(tr(lang, "spotsLeft"))}</span>
          </div>
          <h3 class="card-title">${escapeHtml(title)}</h3>
          <p class="card-meta">${escapeHtml(ev.date)} · ${escapeHtml(time)} · ${escapeHtml(loc)}</p>
          <p class="card-summary">${escapeHtml(desc)}</p>
          <div class="card-youth-note">
            <strong>${escapeHtml(tr(lang, "guideBioTitle"))} — ${escapeHtml(guide)}:</strong> ${escapeHtml(guideBio)}
          </div>
          <div class="event-card-footer">
            <span class="event-price">${ev.cost ? `${ev.cost} AED` : escapeHtml(tr(lang, "freeEntry"))}</span>
            ${
              existingRes
                ? `<button type="button" class="btn-secondary" data-action="go-saved">${escapeHtml(
                    existingRes.paymentStatus === "pending_direct" ? tr(lang, "pendingPayBadge") : tr(lang, "reservedBadge")
                  )}</button>`
                : `<button type="button" class="btn-primary" data-action="open-reserve" data-event-id="${escapeHtml(ev.id)}" ${remaining === 0 ? "disabled" : ""}>
                    ${escapeHtml(remaining === 0 ? tr(lang, "fullBadge") : tr(lang, "reserveSpot"))}
                  </button>`
            }
          </div>
        </div>
      </article>
    `;
  }

  function renderMonthPanel(state) {
    const lang = state.lang;
    const cfg = MONTHS[state.calendarMonth] || MONTHS["2026-12"];
    const firstDay = new Date(cfg.year, cfg.month, 1).getDay();
    const daysInMonth = new Date(cfg.year, cfg.month + 1, 0).getDate();
    const weekdays = lang === "ar" ? ["ح", "ن", "ث", "ر", "خ", "ج", "س"] : ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

    let cells = "";
    for (let i = 0; i < firstDay; i++) {
      cells += `<div class="day-cell is-empty"></div>`;
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${cfg.year}-${String(cfg.month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      const dayEvents = (state.events || events).filter(
        (e) => e.date === iso && (state.calendarFilter === "all" || e.type === state.calendarFilter)
      );
      const isSelected = state.selectedDate === iso;
      const dotsHtml = dayEvents
        .slice(0, 3)
        .map((e) => `<span class="day-dot ${e.type}"></span>`)
        .join("");

      cells += `
        <button type="button" class="day-cell ${dayEvents.length ? "has-events" : ""} ${isSelected ? "is-selected" : ""}" data-date="${iso}">
          <span>${d}</span>
          ${dotsHtml ? `<span class="day-dots">${dotsHtml}</span>` : ""}
        </button>
      `;
    }

    return `
      <aside class="month-panel">
        <div class="month-panel-head">
          <h2 class="month-panel-title">${escapeHtml(lang === "ar" ? cfg.labelAr : cfg.labelEn)}</h2>
          <div class="month-nav-btns">
            <button type="button" class="month-nav-btn" data-month="2026-12" aria-label="December 2026">&lsaquo;</button>
            <button type="button" class="month-nav-btn" data-month="2027-01" aria-label="January 2027">&rsaquo;</button>
          </div>
        </div>
        <div class="month-weekdays">${weekdays.map((w) => `<span>${w}</span>`).join("")}</div>
        <div class="month-days-grid">${cells}</div>
        <div class="calendar-legend">
          <span class="legend-item"><span class="day-dot gov"></span>${escapeHtml(tr(lang, "govTour"))}</span>
          <span class="legend-item"><span class="day-dot merchant"></span>${escapeHtml(tr(lang, "merchantActivity"))}</span>
        </div>
        <p class="mobile-tap-hint">${escapeHtml(tr(lang, "tapDateHint"))}</p>
      </aside>
    `;
  }

  function renderMobileDaySheet(state) {
    if (!daySlot) return;
    if (!state.mobileDaySheetDate) {
      daySlot.hidden = true;
      daySlot.innerHTML = "";
      return;
    }

    const lang = state.lang;
    const dayEvents = (state.events || events).filter(
      (ev) =>
        ev.date === state.mobileDaySheetDate &&
        (state.calendarFilter === "all" || ev.type === state.calendarFilter)
    );

    daySlot.hidden = false;
    daySlot.innerHTML = `
      <div class="modal-sheet" id="mobile-day-sheet" role="dialog" aria-modal="true" aria-label="${escapeHtml(state.mobileDaySheetDate)}">
        <div class="sheet-drag-bar" aria-hidden="true"><span class="sheet-drag-pill"></span></div>
        <div class="merchant-sheet-body">
          <h2 style="font-size:1.3rem; margin-bottom:12px;">${escapeHtml(tr(lang, "showingSelectedDay"))} ${escapeHtml(state.mobileDaySheetDate)}</h2>
          <div class="events-grid">
            ${
              dayEvents.length
                ? dayEvents.map((ev) => renderEventCard(ev, state)).join("")
                : `<p style="color:var(--ink-secondary);">${escapeHtml(tr(lang, "noEventsDay"))}</p>`
            }
          </div>
        </div>
      </div>
    `;

    attachPullDownToClose(daySlot.querySelector("#mobile-day-sheet"), () => store.closeMobileDaySheet());
  }

  function renderReserveModal(state) {
    if (!state.reserveEventId) {
      reserveSlot.hidden = true;
      reserveSlot.innerHTML = "";
      return;
    }

    const ev = (state.events || events).find((e) => e.id === state.reserveEventId);
    if (!ev) {
      reserveSlot.hidden = true;
      reserveSlot.innerHTML = "";
      return;
    }

    const lang = state.lang;
    const title = lang === "ar" ? (ev.titleAr || ev.title) : ev.title;
    const guide = lang === "ar" ? (ev.youthGuideAr || ev.youthGuide) : ev.youthGuide;
    const guideBio = lang === "ar" ? (ev.guideBioAr || ev.guideBio) : ev.guideBio;
    const remaining = getRemainingSpots(ev, state.reservations);
    const isPaid = ev.cost > 0;
    const lastRes = state.lastReservation?.eventId === ev.id ? state.lastReservation : null;

    let bodyHtml = "";
    if (lastRes) {
      const total = lastRes.guests * ev.cost;
      const waUrl = isValidWhatsApp(ev.whatsapp) ? buildEventWhatsAppUrl(ev, lastRes, lang) : "";
      bodyHtml = `
        <div class="booking-confirm-box">
          <span class="booking-code-pill">${escapeHtml(
            isPaid ? tr(lang, "holdSuccessTitle") : tr(lang, "freeSuccessTitle")
          )}: ${escapeHtml(lastRes.code)}</span>
          <h3 style="font-size:1.25rem; margin-bottom:6px;">${escapeHtml(title)}</h3>
          <p style="font-size:0.88rem; color:var(--ink-secondary); margin-bottom:12px;">
            ${escapeHtml(lastRes.name)} · ${lastRes.guests} ${escapeHtml(tr(lang, "guestCount"))} ${isPaid ? `· ${total} AED` : ""}
          </p>
          ${
            isPaid
              ? `
                <p style="font-size:0.84rem; color:var(--ink-primary); margin-bottom:12px;">${escapeHtml(tr(lang, "paidHoldNote"))}</p>
                <div style="display:flex; flex-direction:column; gap:8px;">
                  ${waUrl ? `<a class="btn-primary" href="${escapeHtml(waUrl)}" target="_blank" rel="noopener">${escapeHtml(tr(lang, "payWhatsappBtn"))}</a>` : ""}
                  <button type="button" class="btn-secondary" data-action="close-reserve">${escapeHtml(tr(lang, "payOnArrivalBtn"))}</button>
                </div>
              `
              : `<button type="button" class="btn-primary" style="width:100%;" data-action="close-reserve">${escapeHtml(tr(lang, "doneBtn"))}</button>`
          }
        </div>
      `;
    } else {
      bodyHtml = `
        <form class="reserve-form" id="reserve-form">
          <div class="form-field">
            <label for="res-name">${escapeHtml(tr(lang, "yourName"))}</label>
            <input id="res-name" type="text" required placeholder="e.g. Sara Al Mansoori" />
          </div>
          <div class="form-field">
            <label for="res-phone">${escapeHtml(tr(lang, "yourPhone"))}</label>
            <input id="res-phone" type="tel" required placeholder="+971 50 000 0000" />
          </div>
          <div class="form-field">
            <label for="res-guests">${escapeHtml(tr(lang, "guestCount"))}</label>
            <select id="res-guests">
              ${[1, 2, 3, 4].filter((n) => n <= Math.max(1, remaining)).map((n) => `<option value="${n}">${n}</option>`).join("")}
            </select>
          </div>
          ${
            isPaid
              ? `<div class="total-summary-box"><span>${escapeHtml(tr(lang, "totalLabel"))}</span><span id="res-total-aed">${ev.cost} AED</span></div>
                 <p style="font-size:0.78rem; color:var(--ink-secondary); margin:0;">${escapeHtml(tr(lang, "holdWindowNote"))}</p>`
              : ""
          }
          <button type="submit" class="btn-primary" style="width:100%; margin-top:4px;">
            ${escapeHtml(isPaid ? tr(lang, "holdPaidBtn") : tr(lang, "confirmFreeBtn"))}
          </button>
        </form>
      `;
    }

    reserveSlot.hidden = false;
    reserveSlot.innerHTML = `
      <div class="modal-sheet" id="reserve-sheet" role="dialog" aria-modal="true" aria-label="${escapeHtml(title)}">
        <div class="sheet-drag-bar" aria-hidden="true"><span class="sheet-drag-pill"></span></div>
        <div class="merchant-sheet-hero">
          <img src="${escapeHtml(ev.photo)}" alt="${escapeHtml(title)}" onerror="this.onerror=null;this.src='${FALLBACK_ART_DATA_URI}'" />
        </div>
        <div class="woven-band-trim" aria-hidden="true">${renderSaduStripSvg(720, 12)}</div>
        <div class="merchant-sheet-body">
          <span class="pill-tag straw" style="margin-bottom:8px;">${remaining}/${ev.capacity} ${escapeHtml(tr(lang, "spotsLeft"))}</span>
          <h2 style="font-size:1.45rem; margin-bottom:4px;">${escapeHtml(title)}</h2>
          <p class="card-meta">${escapeHtml(ev.date)} · ${escapeHtml(lang === "ar" ? ev.timeAr : ev.time)}</p>
          <div class="card-youth-note"><strong>${escapeHtml(tr(lang, "guideBioTitle"))} — ${escapeHtml(guide)}:</strong> ${escapeHtml(guideBio)}</div>
          ${bodyHtml}
        </div>
      </div>
    `;

    attachPullDownToClose(reserveSlot.querySelector("#reserve-sheet"), () => store.closeReserveModal());

    const guestsSelect = reserveSlot.querySelector("#res-guests");
    const totalEl = reserveSlot.querySelector("#res-total-aed");
    guestsSelect?.addEventListener("change", () => {
      if (totalEl) totalEl.textContent = `${Number(guestsSelect.value || 1) * ev.cost} AED`;
    });

    const form = reserveSlot.querySelector("#reserve-form");
    form?.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = reserveSlot.querySelector("#res-name")?.value || "";
      const phone = reserveSlot.querySelector("#res-phone")?.value || "";
      const guests = reserveSlot.querySelector("#res-guests")?.value || "1";
      store.addReservation({ eventId: ev.id, name, phone, guests, isPaid });
      showToast(lang === "ar" ? "تم تسجيل الحجز" : "Reservation saved");
    });
  }

  function render(state) {
    const lang = state.lang;
    const monthCfg = MONTHS[state.calendarMonth] || MONTHS["2026-12"];

    const visibleEvents = (state.events || events).filter((ev) => {
      if (state.calendarFilter !== "all" && ev.type !== state.calendarFilter) return false;
      if (state.selectedDate) return ev.date === state.selectedDate;
      return ev.date.startsWith(state.calendarMonth);
    });

    const filterBtns = [
      { id: "all", label: tr(lang, "filterAll") },
      { id: "gov", label: tr(lang, "filterGov") },
      { id: "merchant", label: tr(lang, "filterMerchant") }
    ]
      .map(
        (f) => `
        <button type="button" class="filter-button" data-cal-filter="${f.id}" aria-pressed="${state.calendarFilter === f.id ? "true" : "false"}">
          ${escapeHtml(f.label)}
        </button>
      `
      )
      .join("");

    const dayHeading = state.selectedDate
      ? `${tr(lang, "showingSelectedDay")} ${state.selectedDate}`
      : lang === "ar"
        ? monthCfg.labelAr
        : monthCfg.labelEn;

    const cardsHtml = visibleEvents.length
      ? visibleEvents.map((ev) => renderEventCard(ev, state)).join("")
      : `<div class="woven-card" style="padding:24px; text-align:center;"><p>${escapeHtml(tr(lang, "noEventsDay"))}</p></div>`;

    container.innerHTML = `
      <div class="view-header">
        <h1 id="calendar-heading" class="view-heading">${escapeHtml(tr(lang, "calendarHeading"))}</h1>
        <p class="view-subtitle">${escapeHtml(tr(lang, "calendarSub"))}</p>
      </div>
      <div class="filter-bar">${filterBtns}</div>
      <div class="calendar-layout">
        ${renderMonthPanel(state)}
        <div class="calendar-day-panel">
          <div class="calendar-day-header">
            <h2>${escapeHtml(dayHeading)}</h2>
            ${
              state.selectedDate
                ? `<button type="button" class="btn-secondary" style="min-height:36px; padding:5px 14px;" data-action="show-all-month">${escapeHtml(tr(lang, "showAllMonth"))}</button>`
                : ""
            }
          </div>
          <div class="events-grid">${cardsHtml}</div>
        </div>
      </div>
    `;

    renderMobileDaySheet(state);
    renderReserveModal(state);
  }

  function handleActionClick(event) {
    const filterBtn = event.target.closest("[data-cal-filter]");
    if (filterBtn) {
      store.setCalendarFilter(filterBtn.dataset.calFilter);
      return;
    }

    const monthBtn = event.target.closest("[data-month]");
    if (monthBtn) {
      store.setCalendarMonth(monthBtn.dataset.month);
      return;
    }

    const dayBtn = event.target.closest("[data-date]");
    if (dayBtn) {
      const isMobile = window.innerWidth < 900;
      store.setSelectedDate(dayBtn.dataset.date, { openMobileSheet: isMobile });
      return;
    }

    if (event.target.closest('[data-action="show-all-month"]')) {
      store.setSelectedDate(null);
      return;
    }

    const resBtn = event.target.closest('[data-action="open-reserve"]');
    if (resBtn) {
      store.openReserveModal(resBtn.dataset.eventId);
      return;
    }

    if (event.target.closest('[data-action="go-saved"]')) {
      store.closeMobileDaySheet();
      store.setActiveTab("saved");
    }
  }

  container.addEventListener("click", handleActionClick);
  daySlot?.addEventListener("click", (event) => {
    if (event.target === daySlot) {
      store.closeMobileDaySheet();
      return;
    }
    handleActionClick(event);
  });

  reserveSlot.addEventListener("click", (event) => {
    if (event.target === reserveSlot || event.target.closest('[data-action="close-reserve"]')) {
      store.closeReserveModal();
    }
  });

  render(store.getState());
  store.subscribe(render);
}
