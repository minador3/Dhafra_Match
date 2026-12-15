# Dhafra Roots

A modular, mobile-first web application that connects visitors directly with Al Dhafra farms, beekeepers, artisans, and family kitchens during their visit and keeps repeat orders going afterward via WhatsApp and seasonal harvest alerts.

## Project Structure

```text
dhafra-match/
├── index.html                  # Thin semantic DOM shell and mount points
├── css/
│   ├── tokens.css              # Palette, typography, spacing, and motion tokens
│   ├── base.css                # Reset, mobile shell frame, sticky header, 3-tab nav
│   ├── components.css          # Shared Producer Card, filter buttons, WhatsApp CTA
│   └── views.css               # Match deck, Map + carousel, and Saved view layouts
└── js/
    ├── app.js                  # Composition root wiring store, tabs, and views
    ├── data/
    │   └── producers.js        # Pure dataset of Al Dhafra producers
    ├── state/
    │   └── store.js            # Central pub/sub store with localStorage persistence
    ├── services/
    │   └── whatsapp.js         # Pure WhatsApp visit/reorder and map URL builders
    ├── components/
    │   ├── producerArt.js      # Bespoke inline SVG illustrations per category
    │   └── producerCard.js     # Reusable card component shared across Match and Map
    └── views/
        ├── matchView.js        # Category filters and swipeable/browsable deck
        ├── mapView.js          # Leaflet map isolated from other views
        └── savedView.js        # Post-visit WhatsApp reorders and harvest alerts
```

## Running Locally

Because the JavaScript modules use native `<script type="module">`, serve the folder over a local HTTP server rather than opening `index.html` via `file://`:

```bash
cd dhafra-match
python3 -m http.server 8080
```

Then open `http://localhost:8080` in your browser.
