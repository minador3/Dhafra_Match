/**
 * Upcoming Calendar events (Dec 2026 – Jan 2027) combining:
 * 1) Al Dhafra Festivals & Major Events
 * 2) Merchant-Hosted Activities at their own locations
 * Each includes a short Host/Guide bio.
 */

const WM = (file) => `https://commons.wikimedia.org/wiki/Special:FilePath/${file}?width=900`;

export const EVENTS = [
  {
    id: "evt-dhafra-fort-sunset",
    type: "gov",
    date: "2026-12-18",
    time: "4:00 PM – 8:00 PM",
    timeAr: "4:00 م – 8:00 م",
    title: "Al Dhafra Camel & Heritage Festival — Opening Souq",
    titleAr: "مهرجان الظفرة للإبل والتراث — السوق الافتتاحي",
    location: "Festival Grounds, Madinat Zayed",
    locationAr: "أرض المهرجان، مدينة زايد",
    organizer: "Al Dhafra Festival & Heritage Village",
    organizerAr: "مهرجان الظفرة والقرية التراثية",
    youthGuide: "Sultan (22, Madinat Zayed)",
    youthGuideAr: "سلطان (22 عاماً، مدينة زايد)",
    guideBio:
      "Festival Welcome Host — Sultan greets arriving visitors at the traditional souq gate and connects them with local Al Dhafra makers.",
    guideBioAr:
      "مضيف المهرجان — يستقبل سلطان الزوار عند بوابة السوق الشعبي ويربطهم بمنتجي الظفرة المحليين.",
    capacity: 25,
    spotsLeft: 9,
    cost: 0,
    lat: 23.6215,
    lng: 53.7192,
    whatsapp: "",
    description:
      "Opening evening of the Al Dhafra Festival featuring camel beauty parades, traditional Bedouin souq stalls, and live Al Ayyala performances.",
    descriptionAr:
      "الأمسية الافتتاحية لمهرجان الظفرة بمسيرات الإبل وأكشاك السوق التراثي وعروض العيالة الحية.",
    photo: WM("Umm_Hosn_Fort.jpg")
  },
  {
    id: "evt-liwa-dates-harvest",
    type: "merchant",
    merchantId: "ADF-001",
    date: "2026-12-19",
    time: "9:00 AM – 11:00 AM",
    timeAr: "9:00 ص – 11:00 ص",
    title: "Liwa Dates Oasis Tasting & Packing",
    titleAr: "تذوق وتعبئة تمور ليوا في الواحة",
    location: "Muzairah, Liwa",
    locationAr: "مزيرعة، ليوا",
    organizer: "Liwa Dates Factory",
    organizerAr: "مصنع تمور ليوا",
    youthGuide: "Zayed (21, Liwa)",
    youthGuideAr: "زايد (21 عاماً، ليوا)",
    guideBio:
      "Hosted by the Liwa Dates team with Zayed (21), who walks guests through traditional oasis date grading and cardamom coffee pairing.",
    guideBioAr:
      "باستضافة فريق تمور ليوا مع زايد (21 عاماً)، الذي يعرّف الزوار على فرز التمور التقليدي وتقديمها مع القهوة بالهيل.",
    capacity: 10,
    spotsLeft: 5,
    cost: 45,
    lat: 23.1338,
    lng: 53.7824,
    whatsapp: "971505270251",
    description:
      "Behind-the-scenes morning tasting of Khalas, Khudri, and Sagai dates with fresh Arabic coffee and a take-home box.",
    descriptionAr:
      "صباح تذوق لتمور الخلاص والخضري والصقعي مع القهوة العربية الطازجة وصندوق هدايا للمنزل.",
    photo: WM("AlAinOasis_HarvestedDates.jpg")
  },
  {
    id: "evt-sadu-weaving-circle",
    type: "merchant",
    merchantId: "ADF-010",
    date: "2026-12-20",
    time: "10:30 AM – 12:30 PM",
    timeAr: "10:30 ص – 12:30 م",
    title: "Al Sadu & Khoos Weaving Workshop",
    titleAr: "ورشة حياكة السدو وسف الخوص",
    location: "Madinat Zayed Heritage Majlis",
    locationAr: "مجلس التراث، مدينة زايد",
    organizer: "Al Ghadeer & Sougha Artisans",
    organizerAr: "حرفيات الغدير وصوغة",
    youthGuide: "Mariam (22, Madinat Zayed)",
    youthGuideAr: "مريم (22 عاماً، مدينة زايد)",
    guideBio:
      "Led by master weavers from Al Ghadeer alongside Mariam (22), who translates Bedouin geometric motifs for small groups.",
    guideBioAr:
      "بقيادة حرفيات الغدير وبمرافقة مريم (22 عاماً)، التي تشرح دلالات النقوش البدوية الهندسية للمجموعات الصغيرة.",
    capacity: 8,
    spotsLeft: 3,
    cost: 90,
    lat: 23.664,
    lng: 53.676,
    whatsapp: "",
    description:
      "Hands-on Bedouin ground-loom and palm-frond weaving session hosted by Emirati craftswomen.",
    descriptionAr:
      "جلسة تطبيقية لحياكة النول البدوي وسف الخوص باستضافة الحرفيات الإماراتيات.",
    photo: WM("Bedouin_woman_weaving.jpg")
  },
  {
    id: "evt-tel-moreeb-stargaze",
    type: "gov",
    date: "2026-12-25",
    time: "4:00 PM – 9:00 PM",
    timeAr: "4:00 م – 9:00 م",
    title: "Liwa International Festival — Tel Moreeb Hill Climb",
    titleAr: "مهرجان ليوا الدولي — تحدي صعود تل مرعب",
    location: "Moreeb Dune, Liwa",
    locationAr: "تل مرعب، ليوا",
    organizer: "Liwa International Festival",
    organizerAr: "مهرجان ليوا الدولي",
    youthGuide: "Saif (23, Liwa)",
    youthGuideAr: "سيف (23 عاماً، ليوا)",
    guideBio:
      "Festival Zone Coordinator — Saif guides guests between the 300m dune viewing stands and the Liwa Village artisan pavilions.",
    guideBioAr:
      "منسق منطقة المهرجان — يرافق سيف الزوار بين مدرجات تل مرعب وأجنحة الحرفيين في قرية ليوا.",
    capacity: 30,
    spotsLeft: 11,
    cost: 0,
    lat: 22.9796,
    lng: 53.7863,
    whatsapp: "",
    description:
      "Flagship motorsport hill-climb finals at the 300m Tel Moreeb dune, paired with evening desert camp dining and Liwa Village market.",
    descriptionAr:
      "نهائيات تحدي صعود تل مرعب بارتفاع 300 متر مع مخيمات الضيافة المسائية وسوق قرية ليوا.",
    photo: WM("Moreeb001.jpg")
  },
  {
    id: "evt-mirfa-mangrove-harbor",
    type: "merchant",
    merchantId: "ADF-029",
    date: "2026-12-26",
    time: "8:00 AM – 11:00 AM",
    timeAr: "8:00 ص – 11:00 ص",
    title: "Al Mirfa Mangroves & Port Fish Lunch",
    titleAr: "قرم المرفأ وغداء سوق الميناء",
    location: "Al Mirfa Bay & Fish Market",
    locationAr: "خليج المرفأ وسوق السمك",
    organizer: "Al Mirfa Port Guides",
    organizerAr: "مرشدو ميناء المرفأ",
    youthGuide: "Rashid (23, Al Mirfa)",
    youthGuideAr: "راشد (23 عاماً، المرفأ)",
    guideBio:
      "Guided by Rashid (23), a certified coastal kayak leader from Al Mirfa who partners with port fishermen for fresh grilled lunches.",
    guideBioAr:
      "بقيادة راشد (23 عاماً)، مدرب كاياك معتمد من المرفأ يتعاون مع صيادي الميناء لتقديم غداء السمك الطازج.",
    capacity: 10,
    spotsLeft: 5,
    cost: 120,
    lat: 24.1045,
    lng: 53.4832,
    whatsapp: "",
    description:
      "Morning coastal mangrove paddle followed by fresh Gulf hammour and safi grilled to order at Al Mirfa Fish Market.",
    descriptionAr:
      "جولة تجديف صباحية في قنوات القرم يليها غداء سمك هامور وصافي مشوي طازج في سوق الميناء.",
    photo: WM("Delma_island_mangrove.jpg")
  },
  {
    id: "evt-liwa-forts-morning",
    type: "gov",
    date: "2027-01-09",
    time: "9:00 AM – 1:00 PM",
    timeAr: "9:00 ص – 1:00 م",
    title: "Liwa Date & Honey Winter Souq",
    titleAr: "سوق ليوا الشتوي للتمور والعسل",
    location: "Mezaira'a Oasis, Liwa",
    locationAr: "واحة مزيرعة، ليوا",
    organizer: "Liwa Oasis Farmers & Makers",
    organizerAr: "مزارعو ومنتجو واحة ليوا",
    youthGuide: "Zayed (21, Liwa)",
    youthGuideAr: "زايد (21 عاماً، ليوا)",
    guideBio:
      "Co-hosted with Zayed (21), who introduces visitors to Liwa's seasonal date auctions, Sidr honey tastings, and oasis farm stands.",
    guideBioAr:
      "بمشاركة زايد (21 عاماً)، الذي يعرّف الزوار على مزادات التمور الموسمية وتذوق عسل السدر وأكشاك المزارع.",
    capacity: 20,
    spotsLeft: 9,
    cost: 0,
    lat: 23.1362,
    lng: 53.7915,
    whatsapp: "",
    description:
      "Post-festival winter oasis gathering featuring Khalas and Dabbas date auctions, local honey tasting, and live coffee roasting.",
    descriptionAr:
      "تجمع شتوي في الواحة يضم مزادات تمور الخلاص والدباس وتذوق العسل المحلي وتحميص القهوة.",
    photo: WM("Qutuf_Fort.jpg")
  },
  {
    id: "evt-delma-pearl-trail",
    type: "gov",
    date: "2027-01-16",
    time: "10:00 AM – 3:00 PM",
    timeAr: "10:00 ص – 3:00 م",
    title: "Delma Traditional Dhow Sailing & Pearl Regatta",
    titleAr: "سباق دلما للمحامل الشراعية التراثية",
    location: "Delma Island Harbor",
    locationAr: "ميناء جزيرة دلما",
    organizer: "Delma Maritime & Heritage Festival",
    organizerAr: "مهرجان دلما البحري والتراثي",
    youthGuide: "Fatima (24, Delma Island)",
    youthGuideAr: "فاطمة (24 عاماً، جزيرة دلما)",
    guideBio:
      "Hosted by Fatima (24), who coordinates ferry arrivals with harbor-side craft stalls and traditional pearl-diving showcases.",
    guideBioAr:
      "باستضافة فاطمة (24 عاماً)، التي تنسق وصول العبارات مع أكشاك الحرف البحرية وعروض الغوص التراثية.",
    capacity: 24,
    spotsLeft: 10,
    cost: 0,
    lat: 24.4925,
    lng: 52.3095,
    whatsapp: "",
    description:
      "Traditional 60ft dhow sailing finish at Delma Harbor alongside pearl-diving heritage exhibits and island seafood stalls.",
    descriptionAr:
      "ختام سباق المحامل الشراعية التراثية فئة 60 قدماً في ميناء دلما مع معارض اللؤلؤ وأكشاك المأكولات البحرية.",
    photo: WM("Delma_museum_building.jpg")
  }
];
