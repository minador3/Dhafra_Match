# Dhafra Match — Swipe-to-Plan AI Trip Builder for Al Dhafra

**Track 2: Community** | Solo Hackathon Project

## Overview
Every year, hundreds of thousands of visitors travel to Al Dhafra for the Liwa International Festival—yet most experience only the main festival grounds and leave without discovering surrounding family farms, heritage workshops, coastal towns, or local businesses.

**Dhafra Match** is a mobile-first Progressive Web App (PWA) that turns trip planning in Al Dhafra into an intuitive card-swiping experience. Visitors enter their interests, budget, duration, and mode of transport, swipe right or left on curated local activities across categories, and receive an **AI-optimized itinerary** ordered by geographic proximity, budget, and best time of day—complete with direct WhatsApp contact links and shareable trip plans.

---

## Who Gains & What They Gain (Community Impact)
1. **Local Farms, Artisans & Family Businesses:** Often overshadowed by major festival venues, community-run date farms, *Al Sadu* weaving workshops, and family eateries are woven directly into every user's swipe deck alongside iconic landmarks (*Tel Moreeb*, *Al Dhafra Fort*), driving zero-commission visitor traffic year-round.
2. **Al Dhafra Youth (18–25):** Paid opportunities as **Field Scouts** (onboarding rural farms/businesses with photos, GPS pins, and details) and **Bilingual Co-Hosts / Guides** paired with local stops.
3. **Visitors:** Effortless, personalized multi-stop itineraries that adapt to weather/time-of-day and keep them exploring Al Dhafra longer.

---

## How It Works (User Journey)
1. **Trip Preferences:** User selects interests (*Culture & Heritage*, *Nature & Dunes*, *Local Farms & Food*, *Coast & Sea*), trip duration, estimated budget, and transport mode (*4x4*, *Sedan*, or *Local Youth Driver/Guide*).
2. **Swipe Discovery Deck:** Card-by-card swiping (Right = Add to Trip, Left = Skip) blending headline landmarks with community-owned gems across Liwa, Madinat Zayed, Mirfa, Ghayathi, and Delma Island.
3. **AI Route & Timing Optimization:** Clusters matched locations by geographic distance to minimize backtracking, schedules stops at optimal times (e.g., morning farms, afternoon indoor workshops, sunset dunes), and checks total estimated cost against the user's budget.
4. **Direct Action & Sharing:** Generates a shareable trip link with 1-click pre-filled WhatsApp booking/inquiry buttons for each local vendor.

---

## System Architecture
- **Frontend (Check-in 2 Prototype):** Mobile-first responsive web app (`index.html`) featuring interactive preference selection, swipeable activity deck, proximity/time-of-day itinerary generation, and WhatsApp deep-links.
- **Backend & Database (Planned Full Build):**
  - **Database & Auth (Supabase):** Stores `locations`, `user_preferences`, `saved_itineraries`, and `vendor_lead_clicks` (to measure real demand routed to local businesses).
  - **3-Tier Location Onboarding:**
    1. *Al Dhafra Youth Field Scouts* submit verified rural farms, workshops, and hidden gems via a mobile onboarding form.
    2. *Local Business Owners* submit or update seasonal availability (e.g., harvest dates, workshop hours).
    3. *Admin Moderation Queue* verifies listings before publishing.
  - **AI Routing Engine:** Combines Haversine/OSRM distance clustering + time-of-day scheduling rules + LLM itinerary summary generation.

---

## Proof That It Works
- **Live Interactive Prototype:** End-to-end flow demonstrating preference filtering, card swiping, automated stop ordering, and pre-filled WhatsApp vendor deep-links.
- **Measurable Local Impact:** Every WhatsApp contact click and saved itinerary logs regional demand metrics (leads per town, community vs. landmark ratio, and estimated AED spent locally).
