/**
 * Composition root for Dhafra Roots.
 * Wires Serene Desert Weaving UI, EN/AR switching, ?merchant=<id> deep-links,
 * Visitor Mode (Discover, Calendar, Saved), and Merchant Operations Console.
 */

import { MERCHANTS } from "./data/merchants.js";
import { EVENTS } from "./data/events.js";
import { createStore } from "./state/store.js";
import { tr } from "./i18n/translations.js";
import { renderBrandEmblemSvg, renderSaduStripSvg } from "./components/weavingPatterns.js";
import { mountMerchantPage } from "./components/merchantPage.js";
import { mountDiscoverView } from "./views/discoverView.js";
import { mountCalendarView } from "./views/calendarView.js";
import { mountSavedView } from "./views/savedView.js";
import { mountMerchantPortalView } from "./views/merchantPortalView.js";

const store = createStore(MERCHANTS, EVENTS);

const viewElements = {
  discover: document.getElementById("view-discover"),
  calendar: document.getElementById("view-calendar"),
  saved: document.getElementById("view-saved"),
  merchant: document.getElementById("view-merchant")
};

const allTabButtons = Array.from(document.querySelectorAll("[data-tab]"));
const desktopNav = document.querySelector(".desktop-nav");
const mobileBottomNav = document.querySelector(".bottom-nav");
const navSavedCount = document.getElementById("nav-saved-count");
const desktopSavedCount = document.getElementById("desktop-saved-count");
const headerSavedSummary = document.getElementById("header-saved-summary");
const alertBannerSlot = document.getElementById("alert-banner-slot");
const merchantModalSlot = document.getElementById("merchant-modal-slot");
const dayModalSlot = document.getElementById("day-modal-slot");
const reserveModalSlot = document.getElementById("reserve-modal-slot");
const toastRegion = document.getElementById("toast-region");
const portalToggleBtn = document.getElementById("portal-toggle-btn");
const langToggleBtn = document.getElementById("lang-toggle-btn");
const brandResetLink = document.querySelector("[data-nav-reset]");
const headerSaduStrip = document.getElementById("header-sadu-strip");
const brandEmblem = document.getElementById("brand-emblem");

let toastTimer = null;

function showToast(message) {
  if (!toastRegion) return;
  toastRegion.innerHTML = `<div class="toast-message">${message}</div>`;
  const toastEl = toastRegion.firstElementChild;
  window.requestAnimationFrame(() => toastEl?.classList.add("is-visible"));
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toastEl?.classList.remove("is-visible"), 2400);
}

function renderStaticWeaving() {
  if (headerSaduStrip) {
    headerSaduStrip.innerHTML = renderSaduStripSvg(Math.max(1200, window.innerWidth), 14);
  }
  if (brandEmblem) {
    brandEmblem.innerHTML = renderBrandEmblemSvg();
  }
}

function syncChrome(state) {
  const lang = state.lang;
  const isMerchant = state.portalMode === "merchant";
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.dataset.i18n;
    if (key) el.textContent = tr(lang, key);
  });

  if (langToggleBtn) {
    langToggleBtn.textContent = lang === "en" ? "عربي" : "EN";
  }

  if (portalToggleBtn) {
    portalToggleBtn.textContent = isMerchant ? tr(lang, "visitorViewBtn") : tr(lang, "merchantPortalBtn");
    portalToggleBtn.setAttribute("aria-pressed", isMerchant ? "true" : "false");
  }

  if (desktopNav) desktopNav.hidden = isMerchant;
  if (mobileBottomNav) mobileBottomNav.hidden = isMerchant;

  Object.entries(viewElements).forEach(([key, section]) => {
    if (!section) return;
    if (key === "merchant") {
      section.hidden = !isMerchant;
    } else {
      section.hidden = isMerchant || state.activeTab !== key;
    }
  });

  allTabButtons.forEach((btn) => {
    btn.setAttribute("aria-selected", !isMerchant && btn.dataset.tab === state.activeTab ? "true" : "false");
  });

  const totalBadge = state.savedIds.length + state.reservations.length;
  [navSavedCount, desktopSavedCount].forEach((badge) => {
    if (!badge) return;
    badge.hidden = totalBadge === 0;
    badge.textContent = String(totalBadge);
  });

  if (headerSavedSummary) {
    headerSavedSummary.textContent = isMerchant
      ? lang === "ar"
        ? "وضع التاجر"
        : "Merchant mode"
      : totalBadge > 0
        ? lang === "ar"
          ? `${totalBadge} محفوظات`
          : `${totalBadge} saved`
        : lang === "ar"
          ? "مباشر من الظفرة"
          : "Al Dhafra direct";
  }
}

allTabButtons.forEach((btn) => {
  btn.addEventListener("click", () => store.setActiveTab(btn.dataset.tab));
});

portalToggleBtn?.addEventListener("click", () => store.togglePortalMode());
langToggleBtn?.addEventListener("click", () => store.toggleLang());

brandResetLink?.addEventListener("click", (e) => {
  e.preventDefault();
  store.setPortalMode("visitor");
  store.setCategory("all");
  store.setActiveTab("discover");
});

renderStaticWeaving();
window.addEventListener("resize", renderStaticWeaving);

mountDiscoverView({
  container: viewElements.discover,
  merchants: MERCHANTS,
  store,
  showToast
});

mountCalendarView({
  container: viewElements.calendar,
  daySlot: dayModalSlot,
  reserveSlot: reserveModalSlot,
  events: EVENTS,
  store,
  showToast
});

mountSavedView({
  container: viewElements.saved,
  alertSlot: alertBannerSlot,
  merchants: MERCHANTS,
  events: EVENTS,
  store,
  showToast
});

mountMerchantPortalView({
  container: viewElements.merchant,
  merchants: MERCHANTS,
  store,
  showToast
});

mountMerchantPage({
  slot: merchantModalSlot,
  merchants: MERCHANTS,
  events: EVENTS,
  store,
  showToast
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  const st = store.getState();
  if (st.reserveEventId) {
    store.closeReserveModal();
  } else if (st.mobileDaySheetDate) {
    store.closeMobileDaySheet();
  } else if (st.activeMerchantId) {
    store.closeMerchantModal();
  }
});

// Support direct maker or merchant portal deep-links
const params = new URLSearchParams(window.location.search);
const qrMerchant = params.get("merchant");
if (qrMerchant) {
  store.openMerchantModal(qrMerchant);
}
if (params.get("view") === "merchant") {
  store.setPortalMode("merchant");
}

syncChrome(store.getState());
store.subscribe(syncChrome);
