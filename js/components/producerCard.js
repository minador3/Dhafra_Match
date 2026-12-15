/**
 * Reusable Producer Card component shared across Match and Map views.
 * Keeps card layout, accessibility, and direct WhatsApp actions consistent.
 */

import { buildVisitWhatsAppUrl } from "../services/whatsapp.js";
import { createProducerIllustration } from "./producerArt.js";

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function renderProducerCard(producer, { isSaved = false, compact = false, headingTag = "h2" } = {}) {
  const whatsappUrl = buildVisitWhatsAppUrl(producer);
  const productsText = (producer.products || []).join(", ");
  const compactClass = compact ? " producer-card--compact" : "";
  const saveLabel = isSaved ? "Saved" : "Save";

  return `
    <article class="producer-card${compactClass}" data-producer-id="${escapeHtml(producer.id)}">
      ${compact ? "" : `<div class="producer-visual">${createProducerIllustration(producer)}</div>`}
      <div class="producer-body">
        <${headingTag} class="producer-title">${escapeHtml(producer.name)}</${headingTag}>
        <p class="producer-summary">${escapeHtml(producer.summary)}</p>

        <dl class="producer-details">
          <div class="producer-detail-row">
            <dt>Location</dt>
            <dd>${escapeHtml(producer.area)}</dd>
          </div>
          <div class="producer-detail-row">
            <dt>Products</dt>
            <dd>${escapeHtml(productsText)}</dd>
          </div>
          <div class="producer-detail-row">
            <dt>After your visit</dt>
            <dd>${escapeHtml(producer.postVisitOption)}</dd>
          </div>
        </dl>

        <div class="producer-actions">
          <a
            href="${escapeHtml(whatsappUrl)}"
            target="_blank"
            rel="noopener noreferrer"
            class="btn-primary"
          >
            Message on WhatsApp
          </a>
          <button
            type="button"
            class="btn-secondary"
            data-action="toggle-save"
            data-producer-id="${escapeHtml(producer.id)}"
            aria-pressed="${isSaved ? "true" : "false"}"
          >
            ${saveLabel}
          </button>
        </div>
      </div>
    </article>
  `;
}
