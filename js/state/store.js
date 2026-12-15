/**
 * Central pub/sub store with localStorage persistence.
 * Powers both Visitor Mode (Discover, Calendar, Saved) and Merchant Operations Console.
 */

const STORAGE_KEY = "dhafra_roots_v4_state";

function loadPersisted() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY) || window.localStorage.getItem("dhafra_match_v3_state");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function savePersisted(state) {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        lang: state.lang,
        savedIds: state.savedIds,
        alertEnabledIds: state.alertEnabledIds,
        subscriberEmail: state.subscriberEmail,
        reservations: state.reservations,
        customEvents: state.customEvents,
        removedEventIds: state.removedEventIds,
        merchantAlertOverrides: state.merchantAlertOverrides,
        activeHostMerchantId: state.activeHostMerchantId
      })
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function createStore(merchants, baseEvents) {
  const persisted = loadPersisted();

  const state = {
    lang: persisted?.lang === "ar" ? "ar" : "en",
    portalMode: "visitor",
    merchantSection: "overview",
    activeHostMerchantId:
      typeof persisted?.activeHostMerchantId === "string" && merchants.some((m) => m.id === persisted.activeHostMerchantId)
        ? persisted.activeHostMerchantId
        : merchants[0]?.id || "ADF-001",
    signupFilter: "all",
    activeTab: "discover",
    selectedCategory: "all",
    calendarFilter: "all",
    calendarMonth: "2026-12",
    selectedDate: "2026-12-18",
    mobileDaySheetDate: null,
    savedIds: Array.isArray(persisted?.savedIds) ? persisted.savedIds : [],
    alertEnabledIds: Array.isArray(persisted?.alertEnabledIds) ? persisted.alertEnabledIds : [],
    subscriberEmail: typeof persisted?.subscriberEmail === "string" ? persisted.subscriberEmail : "",
    reservations: Array.isArray(persisted?.reservations) ? persisted.reservations : [],
    customEvents: Array.isArray(persisted?.customEvents) ? persisted.customEvents : [],
    removedEventIds: Array.isArray(persisted?.removedEventIds) ? persisted.removedEventIds : [],
    merchantAlertOverrides:
      persisted?.merchantAlertOverrides && typeof persisted.merchantAlertOverrides === "object"
        ? persisted.merchantAlertOverrides
        : {},
    whatsappClicks: typeof persisted?.whatsappClicks === "number" ? persisted.whatsappClicks : 0,
    activeMerchantId: null,
    reserveEventId: null,
    lastReservation: null,
    previewAlertMerchantId: null
  };

  const listeners = new Set();

  function getEvents() {
    const activeBase = baseEvents.filter((e) => !state.removedEventIds.includes(e.id));
    return [...state.customEvents, ...activeBase];
  }

  function getState() {
    return {
      ...state,
      savedIds: [...state.savedIds],
      alertEnabledIds: [...state.alertEnabledIds],
      reservations: state.reservations.map((r) => ({ ...r })),
      customEvents: state.customEvents.map((e) => ({ ...e })),
      removedEventIds: [...state.removedEventIds],
      merchantAlertOverrides: { ...state.merchantAlertOverrides },
      events: getEvents()
    };
  }

  function notify() {
    savePersisted(state);
    const snapshot = getState();
    for (const listener of listeners) {
      listener(snapshot);
    }
  }

  function subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  function toggleLang() {
    state.lang = state.lang === "en" ? "ar" : "en";
    notify();
  }

  function togglePortalMode() {
    state.portalMode = state.portalMode === "visitor" ? "merchant" : "visitor";
    notify();
  }

  function setPortalMode(mode) {
    if (mode !== "visitor" && mode !== "merchant") return;
    state.portalMode = mode;
    notify();
  }

  function setMerchantSection(section) {
    state.merchantSection = section;
    notify();
  }

  function setActiveHostMerchant(merchantId) {
    if (!merchants.some((m) => m.id === merchantId)) return;
    state.activeHostMerchantId = merchantId;
    notify();
  }

  function setSignupFilter(filter) {
    state.signupFilter = filter;
    notify();
  }

  function setActiveTab(tab) {
    state.portalMode = "visitor";
    state.activeTab = tab;
    notify();
  }

  function setCategory(cat) {
    state.selectedCategory = cat;
    notify();
  }

  function setCalendarFilter(filter) {
    state.calendarFilter = filter;
    notify();
  }

  function setCalendarMonth(monthStr) {
    state.calendarMonth = monthStr;
    const firstInMonth = getEvents().find((e) => e.date.startsWith(monthStr));
    state.selectedDate = firstInMonth ? firstInMonth.date : null;
    state.mobileDaySheetDate = null;
    notify();
  }

  function setSelectedDate(dateStr, { openMobileSheet = false } = {}) {
    state.selectedDate = dateStr;
    if (openMobileSheet && dateStr) {
      state.mobileDaySheetDate = dateStr;
    }
    notify();
  }

  function closeMobileDaySheet() {
    if (!state.mobileDaySheetDate) return;
    state.mobileDaySheetDate = null;
    notify();
  }

  function openMerchantModal(merchantId) {
    if (!merchants.some((m) => m.id === merchantId)) return;
    state.activeMerchantId = merchantId;
    notify();
  }

  function closeMerchantModal() {
    if (!state.activeMerchantId) return;
    state.activeMerchantId = null;
    notify();
  }

  function openReserveModal(eventId) {
    if (!getEvents().some((e) => e.id === eventId)) return;
    state.mobileDaySheetDate = null;
    state.lastReservation = null;
    state.reserveEventId = eventId;
    notify();
  }

  function closeReserveModal() {
    if (!state.reserveEventId && !state.lastReservation) return;
    state.reserveEventId = null;
    state.lastReservation = null;
    notify();
  }

  function toggleSaved(merchantId) {
    const exists = state.savedIds.includes(merchantId);
    if (exists) {
      state.savedIds = state.savedIds.filter((id) => id !== merchantId);
      state.alertEnabledIds = state.alertEnabledIds.filter((id) => id !== merchantId);
    } else {
      state.savedIds = [...state.savedIds, merchantId];
      if (!state.alertEnabledIds.includes(merchantId)) {
        state.alertEnabledIds = [...state.alertEnabledIds, merchantId];
      }
    }
    notify();
    return !exists;
  }

  function toggleHarvestAlert(merchantId) {
    const exists = state.alertEnabledIds.includes(merchantId);
    state.alertEnabledIds = exists
      ? state.alertEnabledIds.filter((id) => id !== merchantId)
      : [...state.alertEnabledIds, merchantId];
    notify();
    return !exists;
  }

  function setSubscriberEmail(email) {
    state.subscriberEmail = email.trim();
    notify();
  }

  function setPreviewAlertMerchant(merchantId) {
    state.previewAlertMerchantId = merchantId;
    notify();
  }

  function addReservation({ eventId, name, phone, guests, isPaid }) {
    const code = `DHF-${String(Math.floor(1000 + Math.random() * 9000))}`;
    const record = {
      eventId,
      code,
      name: name.trim(),
      phone: phone.trim(),
      guests: Math.max(1, Number(guests) || 1),
      paymentStatus: isPaid ? "pending_direct" : "confirmed_free",
      createdAt: new Date().toISOString()
    };
    state.reservations = [
      record,
      ...state.reservations.filter((r) => r.eventId !== eventId)
    ];
    state.lastReservation = record;
    notify();
    return record;
  }

  function confirmReservationPayment(eventId) {
    state.reservations = state.reservations.map((r) =>
      r.eventId === eventId ? { ...r, paymentStatus: "confirmed_paid" } : r
    );
    notify();
  }

  function cancelReservation(eventId) {
    state.reservations = state.reservations.filter((r) => r.eventId !== eventId);
    notify();
  }

  function addMerchantEvent({ merchantId, title, date, time, cost, capacity, description }) {
    const host = merchants.find((m) => m.id === merchantId) || merchants[0];
    const id = `evt-custom-${Date.now()}`;
    const cap = Math.max(1, Number(capacity) || 10);
    const newEv = {
      id,
      type: "merchant",
      merchantId: host.id,
      date,
      time: time || "10:00 AM – 12:00 PM",
      timeAr: time || "10:00 ص – 12:00 م",
      title: title.trim(),
      titleAr: title.trim(),
      location: host.town,
      locationAr: host.townAr || host.town,
      organizer: host.name,
      organizerAr: host.nameAr || host.name,
      youthGuide: host.youthHost || "Local Youth Co-Host",
      youthGuideAr: host.youthHostAr || host.youthHost || "مرافق شبابي محلي",
      guideBio: host.youthHost || `Hosted directly by ${host.name}.`,
      guideBioAr: host.youthHostAr || `باستضافة مباشرة من ${host.nameAr || host.name}.`,
      capacity: cap,
      spotsLeft: cap,
      cost: Math.max(0, Number(cost) || 0),
      lat: host.lat,
      lng: host.lng,
      whatsapp: host.whatsapp || "",
      description: description?.trim() || `Hands-on local session hosted by ${host.name}.`,
      descriptionAr: description?.trim() || `نشاط محلي مباشر باستضافة ${host.nameAr || host.name}.`,
      photo: host.photos?.[0] || "./assets/photos/adf-001.jpg"
    };
    state.customEvents = [newEv, ...state.customEvents];
    state.selectedDate = date;
    notify();
    return newEv;
  }

  function removeMerchantEvent(eventId) {
    if (state.customEvents.some((e) => e.id === eventId)) {
      state.customEvents = state.customEvents.filter((e) => e.id !== eventId);
    } else if (!state.removedEventIds.includes(eventId)) {
      state.removedEventIds = [...state.removedEventIds, eventId];
    }
    state.reservations = state.reservations.filter((r) => r.eventId !== eventId);
    notify();
  }

  function updateMerchantAlert(merchantId, text) {
    state.merchantAlertOverrides = {
      ...state.merchantAlertOverrides,
      [merchantId]: text.trim()
    };
    notify();
  }

  function trackWhatsAppClick() {
    state.whatsappClicks += 1;
    notify();
  }

  function resetDemo() {
    state.savedIds = [];
    state.alertEnabledIds = [];
    state.reservations = [];
    state.customEvents = [];
    state.removedEventIds = [];
    state.merchantAlertOverrides = {};
    state.whatsappClicks = 0;
    state.previewAlertMerchantId = null;
    state.selectedDate = "2026-12-18";
    state.mobileDaySheetDate = null;
    notify();
  }

  return {
    getState,
    subscribe,
    toggleLang,
    togglePortalMode,
    setPortalMode,
    setMerchantSection,
    setActiveHostMerchant,
    setSignupFilter,
    setActiveTab,
    setCategory,
    setCalendarFilter,
    setCalendarMonth,
    setSelectedDate,
    closeMobileDaySheet,
    openMerchantModal,
    closeMerchantModal,
    openReserveModal,
    closeReserveModal,
    toggleSaved,
    toggleHarvestAlert,
    setSubscriberEmail,
    setPreviewAlertMerchant,
    addReservation,
    confirmReservationPayment,
    cancelReservation,
    addMerchantEvent,
    removeMerchantEvent,
    updateMerchantAlert,
    trackWhatsAppClick,
    resetDemo
  };
}
