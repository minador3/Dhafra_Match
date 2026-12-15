/**
 * Upcoming Calendar events (Dec 2026 – Jan 2027) combining:
 * 1) Government / Heritage Organized Visits
 * 2) Merchant-Hosted Activities at their own locations
 * Each includes a short Host/Guide bio.
 */

const WM = (file) => `https://commons.wikimedia.org/wiki/Special:FilePath/${file}?width=900`;

export const EVENTS = [
  {
    id: "evt-dhafra-fort-sunset",
    type: "gov",
    date: "2026-12-18",
    time: "4:30 PM – 6:30 PM",
    timeAr: "4:30 م – 6:30 م",
    title: "Al Dhafra Fort Sunset Walk",
    titleAr: "جولة الغروب في حصن الظفرة",
    location: "Sayh Al Surra, Madinat Zayed",
    locationAr: "سيح السرة، مدينة زايد",
    organizer: "DCT Heritage Guides & Youth Stewards",
    organizerAr: "مرشدو التراث والشباب المحليون",
    youthGuide: "Sultan (22, Madinat Zayed)",
    youthGuideAr: "سلطان (22 عاماً، مدينة زايد)",
    guideBio:
      "Assigned by Al Dhafra Cultural Guides — Sultan grew up in Madinat Zayed and shares oral histories of desert watchtowers and tribal gatherings.",
    guideBioAr:
      "مكلّف من مرشدي الظفرة الثقافيين — نشأ سلطان في مدينة زايد ويشارك الزوار حكايات الأبراج الطينية وتاريخ المجالس.",
    capacity: 12,
    spotsLeft: 4,
    cost: 0,
    lat: 23.6215,
    lng: 53.7192,
    whatsapp: "",
    description:
      "Guided walking tour through Al Dhafra Fort at golden hour, exploring tribal gathering history and mudbrick architecture.",
    descriptionAr:
      "جولة مشي مسائية وقت الغروب في حصن الظفرة لاستكشاف تاريخ القبائل والعمارة الطينية التقليدية.",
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
    time: "5:00 PM – 8:00 PM",
    timeAr: "5:00 م – 8:00 م",
    title: "Tel Moreeb & Liwa Village Stargazing",
    titleAr: "رصد النجوم في تل مرعب وقرية ليوا",
    location: "Moreeb Road, Liwa",
    locationAr: "طريق مرعب، ليوا",
    organizer: "Liwa Winter Festival Program",
    organizerAr: "برنامج مهرجان ليوا الشتوي",
    youthGuide: "Saif (23, Liwa)",
    youthGuideAr: "سيف (23 عاماً، ليوا)",
    guideBio:
      "Coordinated by Saif (23), a licensed Liwa desert steward who guides evening star navigation and Bedouin sky lore.",
    guideBioAr:
      "بتنسيق سيف (23 عاماً)، مرشد صحراوي مرخص من ليوا يقود أمسيات رصد النجوم وحكايات السماء البدوية.",
    capacity: 15,
    spotsLeft: 6,
    cost: 0,
    lat: 22.9796,
    lng: 53.7863,
    whatsapp: "",
    description:
      "Paved-road access to the base of the 300m Tel Moreeb dune for sunset ridge views and winter desert stargazing.",
    descriptionAr:
      "وصول عبر الطريق المعبد إلى قاعدة كثيب تل مرعب بارتفاع 300 متر لمشاهدة الغروب ورصد النجوم.",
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
    time: "8:30 AM – 10:30 AM",
    timeAr: "8:30 ص – 10:30 ص",
    title: "Historic Forts of Liwa Trail",
    titleAr: "مسار قلاع ليوا التاريخية",
    location: "Mezaira'a, Dhafeer & Qutuf",
    locationAr: "مزيرعة والظفير وقطوف",
    organizer: "Abu Dhabi Culture · Al Dhafra",
    organizerAr: "ثقافة أبوظبي · الظفرة",
    youthGuide: "Zayed (21, Liwa)",
    youthGuideAr: "زايد (21 عاماً، ليوا)",
    guideBio:
      "Led by cultural heritage docents alongside Zayed (21), connecting three 19th-century forts across the Liwa crescent.",
    guideBioAr:
      "بإشراف مرشدي التراث الثقافي مع زايد (21 عاماً)، في مسار يربط ثلاث قلاع تاريخية في هلال ليوا.",
    capacity: 14,
    spotsLeft: 9,
    cost: 0,
    lat: 23.1362,
    lng: 53.7915,
    whatsapp: "",
    description:
      "Post-festival winter morning route connecting three 19th-century mudbrick watchtowers guarding Liwa's freshwater wells.",
    descriptionAr:
      "جولة شتوية بعد المهرجان تربط ثلاث قلاع طينية من القرن التاسع عشر شُيّدت لحماية آبار ليوا.",
    photo: WM("Qutuf_Fort.jpg")
  },
  {
    id: "evt-delma-pearl-trail",
    type: "gov",
    date: "2027-01-16",
    time: "10:00 AM – 1:00 PM",
    timeAr: "10:00 ص – 1:00 م",
    title: "Delma Pearl Merchant Trail & Museum",
    titleAr: "مسار تجارة اللؤلؤ ومتحف دلما",
    location: "Delma Island",
    locationAr: "جزيرة دلما",
    organizer: "Delma Island Cultural Guides",
    organizerAr: "مرشدو جزيرة دلما الثقافيون",
    youthGuide: "Fatima (24, Delma Island)",
    youthGuideAr: "فاطمة (24 عاماً، جزيرة دلما)",
    guideBio:
      "Hosted by Fatima (24), an island historian who coordinates ferry arrivals with walking tours of coral-stone merchant homes.",
    guideBioAr:
      "باستضافة فاطمة (24 عاماً)، مؤرخة محلية من الجزيرة تنسق مواعيد العبارة مع جولات البيوت المرجانية.",
    capacity: 12,
    spotsLeft: 7,
    cost: 0,
    lat: 24.4925,
    lng: 52.3095,
    whatsapp: "",
    description:
      "Explore coral-stone Bait Al Muraikhi and three historic island mosques, aligned with the morning ferry from Jebel Dhanna.",
    descriptionAr:
      "استكشف بيت المريخي المرجاني وثلاثة مساجد تاريخية في الجزيرة بالتزامن مع عبارة الصباح.",
    photo: WM("Delma_museum_building.jpg")
  }
];
