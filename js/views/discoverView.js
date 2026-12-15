/**
 * Discover view: browseable woven-framed gallery of Al Dhafra makers.
 */

import { MERCHANT_CATEGORIES } from "../data/merchants.js";
import { tr } from "../i18n/translations.js";
import { renderMerchantCard } from "../components/merchantCard.js";

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function mountDiscoverView({ container, merchants, store, showToast }) {
  function getFiltered(category) {
    if (category === "all") return merchants;
    return merchants.filter((m) => m.category === category);
  }

  function render(state) {
    const lang = state.lang;
    const filtered = getFiltered(state.selectedCategory);

    const filterHtml = MERCHANT_CATEGORIES.map((cat) => {
      const label = lang === "ar" ? cat.labelAr : cat.labelEn;
      return `
        <button type="button" class="filter-button" data-category="${cat.id}" aria-pressed="${state.selectedCategory === cat.id ? "true" : "false"}">
          ${escapeHtml(label)}
        </button>
      `;
    }).join("");

    const galleryHtml = filtered.length
      ? filtered
          .map((merchant) =>
            renderMerchantCard(merchant, {
              isSaved: state.savedIds.includes(merchant.id),
              lang
            })
          )
          .join("")
      : `<div class="woven-card" style="padding:24px; text-align:center;"><p>No makers in this category yet.</p></div>`;

    container.innerHTML = `
      <div class="view-header">
        <h1 id="discover-heading" class="view-heading">${escapeHtml(tr(lang, "discoverHeading"))}</h1>
        <p class="view-subtitle">${escapeHtml(tr(lang, "discoverSub"))}</p>
      </div>
      <div class="filter-bar" role="group" aria-label="Filter makers">
        ${filterHtml}
      </div>
      <div class="discover-gallery">
        ${galleryHtml}
      </div>
    `;
  }

  container.addEventListener("click", (event) => {
    const catBtn = event.target.closest("[data-category]");
    if (catBtn) {
      store.setCategory(catBtn.dataset.category);
      return;
    }

    const saveBtn = event.target.closest('[data-action="toggle-save"]');
    if (saveBtn) {
      const nowSaved = store.toggleSaved(saveBtn.dataset.merchantId);
      const lang = store.getState().lang;
      showToast(
        nowSaved
          ? lang === "ar"
            ? "تم الحفظ في المحفوظات"
            : "Saved to your list"
          : lang === "ar"
            ? "تمت الإزالة من المحفوظات"
            : "Removed from saved"
      );
      return;
    }

    if (event.target.closest('[data-action="track-wa"]')) {
      store.trackWhatsAppClick();
      return;
    }

    if (event.target.closest("a")) {
      return;
    }

    const openBtn = event.target.closest('[data-action="open-merchant"]');
    if (openBtn) {
      store.openMerchantModal(openBtn.dataset.merchantId);
    }
  });

  render(store.getState());
  store.subscribe(render);
}
