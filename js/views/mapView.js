/**
 * Map view: isolates all Leaflet map rendering, pins, and synced horizontal producer strip.
 */

import { renderProducerCard } from "../components/producerCard.js";
import { buildDirectionsUrl } from "../services/whatsapp.js";

export function mountMapView({ container, producers, store, showToast }) {
  let mapInstance = null;
  const markersById = new Map();

  container.innerHTML = `
    <div class="view-header">
      <h1 id="map-heading" class="view-heading">Explore across Al Dhafra</h1>
      <p class="view-subtitle">Visit farms, apiaries, and family kitchens beyond the festival grounds.</p>
    </div>

    <div id="dhafra-map-canvas" class="map-canvas-frame" role="region" aria-label="Map of Al Dhafra producers"></div>

    <div class="map-strip-header">
      <h2 class="map-strip-title" id="map-selected-area">Liwa &amp; Al Dhafra</h2>
      <a id="map-directions-link" class="map-directions-link" href="#" target="_blank" rel="noopener noreferrer">
        Open in Google Maps
      </a>
    </div>

    <div id="map-producer-carousel" class="map-carousel"></div>
  `;

  const mapCanvas = container.querySelector("#dhafra-map-canvas");
  const carouselEl = container.querySelector("#map-producer-carousel");
  const areaTitleEl = container.querySelector("#map-selected-area");
  const directionsLinkEl = container.querySelector("#map-directions-link");

  function initLeafletMap() {
    if (mapInstance || typeof window.L === "undefined") {
      if (typeof window.L === "undefined") {
        mapCanvas.innerHTML = `<div class="map-fallback">Interactive map tiles require an internet connection. Browse all locations in the strip below.</div>`;
      }
      return;
    }

    mapInstance = window.L.map(mapCanvas, {
      center: [23.65, 53.55],
      zoom: 7,
      zoomControl: true
    });

    window.L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", {
      attribution: "&copy; OpenStreetMap contributors &copy; CARTO",
      maxZoom: 18
    }).addTo(mapInstance);

    producers.forEach((producer, idx) => {
      const icon = window.L.divIcon({
        className: "",
        html: `<div class="dhafra-pin" data-pin-id="${producer.id}">${idx + 1}</div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14]
      });

      const marker = window.L.marker(producer.coords, { icon }).addTo(mapInstance);
      marker.on("click", () => {
        store.selectMapProducer(producer.id);
      });
      markersById.set(producer.id, marker);
    });
  }

  function syncPinsAndFocus(selectedId, shouldFly) {
    markersById.forEach((marker, id) => {
      const el = marker.getElement();
      const pin = el?.querySelector(".dhafra-pin");
      if (pin) {
        pin.classList.toggle("is-selected", id === selectedId);
      }
    });

    const selectedProducer = producers.find((item) => item.id === selectedId) || producers[0];
    if (!selectedProducer) return;

    areaTitleEl.textContent = selectedProducer.area;
    directionsLinkEl.href = buildDirectionsUrl(selectedProducer);

    if (mapInstance && shouldFly) {
      mapInstance.flyTo(selectedProducer.coords, 9, { duration: 0.45 });
    }
  }

  function renderCarousel(state) {
    const selectedId = state.selectedMapProducerId || producers[0]?.id;

    carouselEl.innerHTML = producers
      .map((producer) => {
        const isActive = producer.id === selectedId;
        const isSaved = state.savedIds.includes(producer.id);
        return `
          <div class="map-carousel-item${isActive ? " is-active" : ""}" data-carousel-id="${producer.id}">
            ${renderProducerCard(producer, { isSaved, compact: true, headingTag: "h3" })}
          </div>
        `;
      })
      .join("");

    syncPinsAndFocus(selectedId, false);
  }

  carouselEl.addEventListener("click", (event) => {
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
      return;
    }

    const cardItem = event.target.closest("[data-carousel-id]");
    if (cardItem) {
      const producerId = cardItem.dataset.carouselId;
      store.selectMapProducer(producerId);
      syncPinsAndFocus(producerId, true);
    }
  });

  initLeafletMap();
  renderCarousel(store.getState());

  let previousTab = store.getState().activeTab;
  let previousSelectedId = store.getState().selectedMapProducerId;

  store.subscribe((state) => {
    renderCarousel(state);

    if (state.activeTab === "map" && previousTab !== "map") {
      initLeafletMap();
      if (mapInstance) {
        window.setTimeout(() => {
          mapInstance.invalidateSize();
          syncPinsAndFocus(state.selectedMapProducerId, true);
        }, 60);
      }
    } else if (state.selectedMapProducerId !== previousSelectedId) {
      syncPinsAndFocus(state.selectedMapProducerId, true);
      const targetCard = carouselEl.querySelector(`[data-carousel-id="${state.selectedMapProducerId}"]`);
      targetCard?.scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
    }

    previousTab = state.activeTab;
    previousSelectedId = state.selectedMapProducerId;
  });
}
