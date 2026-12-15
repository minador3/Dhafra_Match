/**
 * Match view: category filter bar + swipeable/browsable producer discovery deck.
 */

import { CATEGORIES } from "../data/producers.js";
import { renderProducerCard } from "../components/producerCard.js";

export function mountMatchView({ container, producers, store, showToast }) {
  let dragStartX = 0;
  let dragDeltaX = 0;
  let isDragging = false;

  function getFilteredProducers(category) {
    if (category === "all") return producers;
    return producers.filter((item) => item.category === category);
  }

  function render(state) {
    const filtered = getFilteredProducers(state.selectedCategory);
    const total = filtered.length;
    const currentIndex = total > 0 ? state.deckIndex % total : 0;
    const currentProducer = filtered[currentIndex] || null;

    const filterButtonsHtml = CATEGORIES.map(
      (cat) => `
        <button
          type="button"
          class="filter-button"
          data-category="${cat.id}"
          aria-pressed="${state.selectedCategory === cat.id ? "true" : "false"}"
        >
          ${cat.label}
        </button>
      `
    ).join("");

    const deckHtml = currentProducer
      ? `
        <div class="deck-stage" id="deck-stage">
          <div class="deck-card-wrapper" id="deck-card-wrapper">
            ${renderProducerCard(currentProducer, {
              isSaved: state.savedIds.includes(currentProducer.id),
              compact: false,
              headingTag: "h2"
            })}
          </div>
        </div>
        <div class="deck-footer">
          <span class="deck-progress">${currentIndex + 1} of ${total} producers</span>
          <div class="deck-nav-controls">
            <button type="button" class="deck-step-btn" data-deck-step="-1" ${total <= 1 ? "disabled" : ""}>
              Previous
            </button>
            <button type="button" class="deck-step-btn" data-deck-step="1" ${total <= 1 ? "disabled" : ""}>
              Next
            </button>
          </div>
        </div>
      `
      : `
        <div class="empty-state-card">
          <h2 class="empty-state-title">No producers in this category yet</h2>
          <p class="empty-state-copy">Switch back to all producers to explore farms, beekeepers, and family workshops across Al Dhafra.</p>
          <div>
            <button type="button" class="btn-primary" data-category="all">Show all producers</button>
          </div>
        </div>
      `;

    container.innerHTML = `
      <div class="view-header">
        <h1 id="match-heading" class="view-heading">Meet Al Dhafra producers</h1>
        <p class="view-subtitle">Connect directly with local farms and family workshops on WhatsApp, with zero middleman fees.</p>
      </div>

      <div class="filter-bar" role="group" aria-label="Filter producers by specialty">
        ${filterButtonsHtml}
      </div>

      ${deckHtml}
    `;

    attachSwipeHandlers(total, currentProducer);
  }

  function attachSwipeHandlers(total, currentProducer) {
    const wrapper = container.querySelector("#deck-card-wrapper");
    if (!wrapper || !currentProducer || total <= 1) return;

    wrapper.addEventListener("pointerdown", (event) => {
      if (event.target.closest("a, button")) return;
      isDragging = true;
      dragStartX = event.clientX;
      dragDeltaX = 0;
      wrapper.classList.add("is-dragging");
      wrapper.setPointerCapture(event.pointerId);
    });

    wrapper.addEventListener("pointermove", (event) => {
      if (!isDragging) return;
      dragDeltaX = event.clientX - dragStartX;
      const rotation = Math.max(-6, Math.min(6, dragDeltaX * 0.03));
      const opacity = Math.max(0.65, 1 - Math.abs(dragDeltaX) / 480);
      wrapper.style.transform = `translateX(${dragDeltaX}px) rotate(${rotation}deg)`;
      wrapper.style.opacity = String(opacity);
    });

    const endDrag = () => {
      if (!isDragging) return;
      isDragging = false;
      wrapper.classList.remove("is-dragging");

      const threshold = 75;
      const state = store.getState();

      if (dragDeltaX <= -threshold) {
        store.setDeckIndex(state.deckIndex + 1, total);
      } else if (dragDeltaX >= threshold) {
        if (!state.savedIds.includes(currentProducer.id)) {
          store.toggleSaved(currentProducer.id);
          showToast(`Saved ${currentProducer.name} for post-visit orders`);
        }
        store.setDeckIndex(state.deckIndex + 1, total);
      } else {
        wrapper.style.transform = "";
        wrapper.style.opacity = "";
      }
    };

    wrapper.addEventListener("pointerup", endDrag);
    wrapper.addEventListener("pointercancel", endDrag);
  }

  container.addEventListener("click", (event) => {
    const categoryBtn = event.target.closest("[data-category]");
    if (categoryBtn) {
      store.setCategory(categoryBtn.dataset.category);
      return;
    }

    const stepBtn = event.target.closest("[data-deck-step]");
    if (stepBtn) {
      const state = store.getState();
      const total = getFilteredProducers(state.selectedCategory).length;
      const delta = Number(stepBtn.dataset.deckStep || 0);
      store.setDeckIndex(state.deckIndex + delta, total);
      return;
    }

    const saveBtn = event.target.closest('[data-action="toggle-save"]');
    if (saveBtn) {
      const producerId = saveBtn.dataset.producerId;
      const producer = producers.find((item) => item.id === producerId);
      const nowSaved = store.toggleSaved(producerId);
      if (producer) {
        showToast(
          nowSaved
            ? `Saved ${producer.name} to your post-visit list`
            : `Removed ${producer.name} from saved`
        );
      }
    }
  });

  render(store.getState());
  store.subscribe(render);
}
