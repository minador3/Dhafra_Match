/**
 * Pure domain dataset for Al Dhafra farms, artisans, and family businesses.
 * Zero DOM or framework dependencies.
 */

export const CATEGORIES = [
  { id: "all", label: "All producers" },
  { id: "dates-farms", label: "Dates & farms" },
  { id: "honey-food", label: "Honey & food" },
  { id: "handcrafts", label: "Handcrafts" },
  { id: "family-hosting", label: "Family hosting" }
];

export const PRODUCERS = [
  {
    id: "liwa-heritage-grove",
    name: "Al Liwa Heritage Date Grove",
    category: "dates-farms",
    area: "Mezaira'a, Liwa",
    coords: [23.1362, 53.7824],
    products: ["Khalas dates", "Cold-pressed date syrup", "Stuffed date gift boxes"],
    postVisitOption: "Ships chilled across the UAE via WhatsApp order",
    nextHarvest: "Summer Khalas harvest opens in July",
    summary: "A third-generation family oasis farm cultivating shaded Khalas and Dabbas palms, pressing small-batch date syrup for visitors and year-round home delivery.",
    whatsapp: "971500001101"
  },
  {
    id: "ghayathi-sidr-apiary",
    name: "Ghayathi Desert Sidr Apiary",
    category: "honey-food",
    area: "Ghayathi",
    coords: [23.8421, 52.8054],
    products: ["Raw Sidr honey", "Samar blossom honey", "Beeswax balm"],
    postVisitOption: "Courier delivery across Abu Dhabi and Dubai",
    nextHarvest: "Autumn Sidr extraction begins in November",
    summary: "Mobile desert hives moved seasonally between wild Sidr and Samar trees across western Al Dhafra, bottled unfiltered by a young local beekeeper.",
    whatsapp: "971500001102"
  },
  {
    id: "madinat-zayed-sadu-collective",
    name: "Al Dhafra Sadu & Palm Studio",
    category: "handcrafts",
    area: "Madinat Zayed",
    coords: [23.6522, 53.7058],
    products: ["Handwoven Sadu runners", "Khoos palm baskets", "Custom camel-wool cushions"],
    postVisitOption: "Made-to-order shipping after your trip",
    nextHarvest: "New winter wool dye batch ready in January",
    summary: "Neighborhood women artisans weaving traditional geometric Sadu textiles and braided date-palm baskets, taking custom room commissions after visitors return home.",
    whatsapp: "971500001103"
  },
  {
    id: "qasr-al-sarab-family-majlis",
    name: "Umm Al Hisn Family Kitchen & Majlis",
    category: "family-hosting",
    area: "Hameem Road, Liwa",
    coords: [23.0215, 54.1422],
    products: ["Emirati spice blends (Bzar)", "Aged ghee (Smen)", "Private farm dinner"],
    postVisitOption: "Spices and Smen jars shipped year-round",
    nextHarvest: "Fresh roasted Bzar spice batch every month",
    summary: "Hosts small-group courtyard dinners on a working desert farm and jars family-recipe Bzar spice mixes and clarified butter so guests can cook the dishes at home.",
    whatsapp: "971500001104"
  },
  {
    id: "mirfa-coastal-salt-kitchen",
    name: "Al Mirfa Sea Salt & Fish Pantry",
    category: "honey-food",
    area: "Al Mirfa",
    coords: [24.1014, 53.4892],
    products: ["Sun-dried sea salt", "Spiced fish rub", "Smoked Gulf roe"],
    postVisitOption: "Weekend UAE parcel dispatch via WhatsApp",
    nextHarvest: "Spring coastal salt harvest in March",
    summary: "Coastal family workshop harvesting mineral-rich Arabian Gulf sea salt and blending traditional seafood marinades for travelers who want a taste of Al Mirfa at home.",
    whatsapp: "971500001105"
  },
  {
    id: "dalma-island-fig-orchard",
    name: "Dalma Island Fig & Citrus Garden",
    category: "dates-farms",
    area: "Dalma Island",
    coords: [24.5072, 52.3114],
    products: ["Sun-dried island figs", "Dried black limes (Loomi)", "Fig leaf tea"],
    postVisitOption: "Ferry-to-courier delivery anywhere in the UAE",
    nextHarvest: "Late-spring island fig drying in May",
    summary: "Historic freshwater-well orchard on Dalma Island producing sweet sun-cured figs and aromatic dried limes available for post-visit parcel orders.",
    whatsapp: "971500001106"
  }
];
