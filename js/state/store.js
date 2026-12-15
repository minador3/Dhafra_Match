/**
 * Central pub/sub store with localStorage persistence.
 */

const STORAGE_KEY = "dhafra_match_v3_state";

function loadPersisted() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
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
        whatsappClicks: state.whatsappClicks
      })
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function createStore(merchants, events) {
  const persisted = loadPersisted();

  const state = {
    lang: persisted?.lang === "ar" ? "ar" : "en",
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
    whatsappClicks: typeof persisted?.whatsappClicks === "number" ? persisted.whatsappClicks : 0,
    activeMerchantId: null,
    reserveEventId: null,
    lastReservation: null,
    previewAlertMerchantId: null
  };

  const listeners = new Set();

  function getState() {
    return {
      ...state,
      savedIds: [...state.savedIds],
      alertEnabledIds: [...state.alertEnabledIds],
      reservations: state.reservations.map((r) => ({ ...r }))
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

  function setActiveTab(tab) {
    if (state.activeTab === tab) return;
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
    const firstInMonth = events.find((e) => e.date.startsWith(monthStr));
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
    if (!events.some((e) => e.id === eventId)) return;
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

  function cancelReservation(eventId) {
    state.reservations = state.reservations.filter((r) => r.eventId !== eventId);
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
    cancelReservation,
    trackWhatsAppClick,
    resetDemo
  };
}
