// The Nepali version of every page. The build makes the English page first and
// then replaces its text with the words below. "#" stands for a number.
// After changing English text, run "npm run build": it lists what has no Nepali yet.
import { links } from "./pages.js";
import { digits, translate, WORDS } from "./ne-browser.js";

const GREETING = "नमस्ते, म मानसरोवर गेस्ट हाउसमा बस्ने बारे सोध्न चाहन्छु।";

// Sentences with a link inside, because the word order changes in Nepali
const sentences = (site) => {
  const { tel } = links(site);
  const phone = `<a href="${tel}">${site.phones[0]}</a>`;
  const phones = (and) => site.phones.map((p) => `<a href="tel:+977${p}">${p}</a>`).join(and);
  const mail = `<a href="mailto:${site.email}">${site.email}</a>`;
  return [
    ['Mansarovar <span>Guest House</span>', 'मानसरोवर <span>गेस्ट हाउस</span>'],
    [`served fresh beside the river. Call ${phone} for today's prices.`, `नदी किनारमै ताजा पस्किन्छौं। आजको मूल्यका लागि ${phone} मा फोन गर्नुहोस्।`],
    ["Hearty khana, hot tea and cold drinks, ", "मीठो खाना, तातो चिया र चिसो पेय, "],
    [`Call ${phones(" and ")} with your date and the number of people. We can arrange rooms and meals for your group at the same time.`, `मिति र मानिसको संख्या लिएर ${phones(" वा ")} मा फोन गर्नुहोस्। तपाईंको समूहका लागि कोठा र खानाको व्यवस्था पनि सँगै मिलाउन सक्छौं।`],
    ['No payment now. By sending this you agree to our <a href="/terms/">terms</a> and <a href="/privacy/">privacy policy</a>.', 'अहिले केही तिर्नु पर्दैन। यो पठाएर तपाईं हाम्रा <a href="/terms/">सर्त</a> र <a href="/privacy/">गोपनीयता नीति</a> मा सहमत हुनुहुन्छ।'],
    [`Prefer to talk? Call ${phones(" and ")}, or <a `, `कुरा गर्न चाहनुहुन्छ? ${phones(" वा ")} मा फोन गर्नुहोस्, वा <a `],
    ['>send a WhatsApp message</a>.', '>WhatsApp मा सन्देश पठाउनुहोस्</a>।'],
    ['Already sent a request? <a href="/booking/status/">Check your booking</a>.', 'अनुरोध पठाइसक्नुभयो? <a href="/booking/status/">आफ्नो बुकिङ हेर्नुहोस्</a>।'],
    [`If yours is not here, call ${phone}.`, `तपाईंको प्रश्न यहाँ नभए ${phone} मा फोन गर्नुहोस्।`],
    ['See <a href="/business/">Business details</a> for how to reach the proprietor.', 'सञ्चालकलाई सम्पर्क गर्ने तरिका <a href="/business/">व्यवसायको विवरण</a> मा छ।'],
    [`You can also call us or write to ${mail} with your booking reference. The proprietor reads every complaint.`, `बुकिङ नम्बरसहित हामीलाई फोन गर्न वा ${mail} मा लेख्न पनि सक्नुहुन्छ। सञ्चालक आफैंले हरेक गुनासो पढ्नुहुन्छ।`],
    ["If something is not right, please tell us during your stay so we can fix it. ", "केही ठीक नलागे कृपया बसाइकै बेला भन्नुहोस्, हामी सुधार गर्नेछौं। "],
    ['The link may be old. You can go back to the <a href="/">home page</a> or <a href="/contact/">contact us</a>.', 'लिङ्क पुरानो हुन सक्छ। <a href="/">गृहपृष्ठ</a> मा फर्कनुहोस् वा <a href="/contact/">हामीलाई सम्पर्क गर्नुहोस्</a>।'],
    ["<span>Check-in</span>", "<span>आउने मिति <small>अंग्रेजी मिति (ई.सं.)</small></span>"],
    ["<span>Start date</span>", "<span>सुरु हुने मिति <small>अंग्रेजी मिति (ई.सं.)</small></span>"],
    ['This is an enquiry, not a booking. We will call you to agree on the dates and price. See our <a href="/privacy/">privacy policy</a>.', 'यो सोधपुछ मात्र हो, बुकिङ होइन। मिति र मूल्य मिलाउन हामी फोन गर्नेछौं। हाम्रो <a href="/privacy/">गोपनीयता नीति</a> हेर्नुहोस्।'],
    ["<span>Check-out</span>", "<span>जाने मिति <small>अंग्रेजी मिति (ई.सं.)</small></span>"],
  ];
};

const TEXT = {
  ...WORDS,
  "Mansarovar Guest House": "मानसरोवर गेस्ट हाउस",
  "Chhedagad-#, Managhat, Jajarkot, Karnali Province, Nepal": "छेडागाड-#, जाजरकोट, कर्णाली प्रदेश, नेपाल",
  "Prem Khatri": "प्रेम खत्री",

  // Every page
  "Skip to content": "मुख्य सामग्रीमा जानुहोस्",
  "Food menu": "खानाको मेनु",
  "Facilities": "सुविधा",
  "Things to do": "के गर्ने",
  "About": "हाम्रो बारे",
  "Contact": "सम्पर्क",
  "Dark mode": "डार्क मोड",
  "Book now": "बुक गर्नुहोस्",
  "Main": "मुख्य",
  "Talk to us": "कुरा गर्नुहोस्",
  "Email": "इमेल",
  "Explore": "हेर्नुहोस्",
  "Your stay": "तपाईंको बसाइ",
  "Book your stay": "कोठा बुक गर्नुहोस्",
  "Check your booking": "आफ्नो बुकिङ हेर्नुहोस्",
  "Questions": "प्रश्नहरू",
  "Privacy": "गोपनीयता",
  "Terms": "सर्तहरू",
  "Business details": "व्यवसायको विवरण",
  "Footer": "पृष्ठको अन्त्य",
  "Booking and policies": "बुकिङ र नीति",
  "Quick contact": "छिटो सम्पर्क",
  "Call": "फोन",
  "Book": "बुक",
  "Ask Mansarovar": "मानसरोवरलाई सोध्नुहोस्",
  "Your question": "तपाईंको प्रश्न",
  "Type your question": "प्रश्न लेख्नुहोस्",
  "Send": "पठाउनुहोस्",
  "AI helper for adults. It can make mistakes. Please do not share private details.": "यो वयस्कका लागि एआई सहायक हो। यसले गल्ती गर्न सक्छ। कृपया निजी विवरण नलेख्नुहोस्।",
  "Breadcrumb": "पृष्ठको बाटो",
  "Home": "गृहपृष्ठ",
  "WhatsApp us": "WhatsApp गर्नुहोस्",
  "Website": "वेबसाइट",
  "Open in Google Maps": "Google Maps मा हेर्नुहोस्",
  "We would love to host you": "तपाईंको स्वागत गर्न पाउँदा हामी खुसी हुनेछौं",
  "Share your dates and we will call you to confirm your stay. No online payment needed.": "आफ्ना मिति पठाउनुहोस्, हामी फोन गरेर बसाइ पक्का गर्नेछौं। अनलाइन केही तिर्नु पर्दैन।",
  "Mansarovar Guest House, a two-storey yellow building with red timber posts, a balcony and its Nepali signboard, with forested hills behind": "मानसरोवर गेस्ट हाउस: रातो काठका खम्बा, बार्दली र नेपाली साइनबोर्ड भएको दुई तले पहेंलो भवन, पछाडि हरियो वन",
  "The village seen from the hillside above, with houses among green terraced fields beside a river": "माथि डाँडाबाट देखिएको गाउँ, नदी किनारका हरिया गरा खेतबीच घरहरू",

  // Home
  "Mansarovar Guest House | Peaceful riverside stay in Chhedagad, Jajarkot": "मानसरोवर गेस्ट हाउस | छेडागाड, जाजरकोटमा नदी किनारको शान्त बसाइ",
  "A beautiful, peaceful riverside guest house in Chhedagad-#, Managhat, Jajarkot. Five rooms, Nepali meals, Wi-Fi and a seminar hall. Request your booking online.": "छेडागाड-#, जाजरकोटमा नदी किनारको सुन्दर र शान्त गेस्ट हाउस। पाँच कोठा, नेपाली खाना, Wi-Fi र सेमिनार हल। अनलाइन बुकिङ अनुरोध पठाउनुहोस्।",
  "A peaceful riverside stay in Chhedagad": "छेडागाडमा नदी किनारको शान्त बसाइ",
  "Relax, refresh and feel at home, beside the river and surrounded by green hills.": "नदी किनार र हरिया डाँडाको काखमा आराम गर्नुहोस्, ताजा हुनुहोस्, घर जस्तै महसुस गर्नुहोस्।",
  "Welcome to Mansarovar Guest House": "मानसरोवर गेस्ट हाउसमा स्वागत छ",
  "Mansarovar is a beautiful and peaceful retreat in Managhat, Chhedagad-#, Jajarkot. Surrounded by green hills and set beside the river, we offer comfortable rooms, delicious meals and warm Nepali hospitality.": "मानसरोवर जाजरकोटको छेडागाड-# मा रहेको सुन्दर र शान्त ठाउँ हो। हरिया डाँडाले घेरिएको नदी किनारमा हामी आरामदायी कोठा, स्वादिलो खाना र न्यानो नेपाली आतिथ्य दिन्छौं।",
  "Whether you are visiting with family, coming for work or simply here to relax, you will always feel at home.": "परिवारसँग घुम्न आउनुहोस्, कामले आउनुहोस् वा आराम गर्न, यहाँ सधैं घर जस्तै लाग्नेछ।",
  "years of service": "वर्षको सेवा",
  "For more than # years, we have welcomed guests to our home by the river.": "# वर्षभन्दा बढी समयदेखि हामी नदी किनारको हाम्रो घरमा पाहुनाको स्वागत गर्दै आएका छौं।",
  "We have been in service for more than # years, and we still look after every guest like family.": "हामी # वर्षभन्दा बढी समयदेखि सेवामा छौं, र आज पनि हरेक पाहुनालाई परिवार जस्तै स्याहार गर्छौं।",
  "Our story and welcome": "हाम्रो बारे थप",
  "Rest well in our rooms": "हाम्रा कोठामा ढुक्कले आराम गर्नुहोस्",
  "# comfortable rooms with clean shared bathrooms, ready for families, friends and solo travellers.": "परिवार, साथीभाइ र एक्लै यात्रा गर्ने सबैका लागि सफा साझा बाथरुमसहितका # वटा आरामदायी कोठा।",
  "Shared clean bathroom": "सफा साझा बाथरुम",
  "Wi-Fi access": "Wi-Fi सुविधा",
  "CCTV security": "सीसीटीभी सुरक्षा",
  "Peaceful surroundings": "शान्त वातावरण",
  "See room details": "कोठाको विवरण हेर्नुहोस्",
  "Fresh food with a river view": "नदी हेर्दै ताजा खाना",
  "Sit in our open dining space, watch the river and enjoy a meal cooked fresh for you. Choose a veg, chicken, fish or egg khana set, or something lighter like momo and chowmein.": "हाम्रो खुला भोजनस्थलमा बसेर नदी हेर्दै तपाईंकै लागि पकाएको ताजा खानाको स्वाद लिनुहोस्। भेज, कुखुरा, माछा वा अण्डाको खाना सेट रोज्नुहोस्, वा मोमो र चाउमिन जस्ता हल्का खाजा।",
  "See our food menu": "खानाको मेनु हेर्नुहोस्",
  "Discover our beautiful valley": "हाम्रो सुन्दर उपत्यका",
  "Green terraced fields, a clear river and hills on every side.": "हरिया गरा खेत, सफा नदी र चारैतिर डाँडा।",
  "What you can do here": "यहाँ के गर्न सकिन्छ",
  "Everything for an easy stay": "सहज बसाइका लागि सबै कुरा",
  "All facilities": "सबै सुविधा",
  "What our guests say": "हाम्रा पाहुना के भन्छन्",
  "Only guests who booked here and finished their stay can write a review.": "यहाँ बुक गरी बसाइ सकेका पाहुनाले मात्र समीक्षा लेख्न सक्छन्।",
  "Easy to find, happy to welcome you": "सजिलै भेटिने ठाउँ, स्वागतका लागि तयार",
  "More questions": "थप प्रश्न",

  // About
  "About us | Mansarovar Guest House, Jajarkot": "हाम्रो बारे | मानसरोवर गेस्ट हाउस, जाजरकोट",
  "Mansarovar Guest House is a beautiful, peaceful riverside guest house in Managhat, Chhedagad-#, Jajarkot, Karnali Province, Nepal.": "मानसरोवर गेस्ट हाउस कर्णाली प्रदेश, जाजरकोटको छेडागाड-# मा नदी किनारको सुन्दर र शान्त गेस्ट हाउस हो।",
  "About us": "हाम्रो बारे",
  "A beautiful, peaceful place to stay by the river in Managhat, in the centre of Chhedagad municipality.": "छेडागाड नगरपालिकाको केन्द्रमा, नदी किनारको सुन्दर र शान्त बस्ने ठाउँ।",
  "Photo edited to show the guest house as it looks today.": "गेस्ट हाउस अहिले जस्तो देखिन्छ त्यस्तै देखाउन तस्बिर सम्पादन गरिएको छ।",
  "Every guest is family": "हरेक पाहुना परिवार हुन्",
  "Whether you are here for office work, a family trip, a training in our hall or a quiet break by the river, we want you to feel at home from the first Namaste.": "कार्यालयको काम, पारिवारिक घुमघाम, हाम्रो हलमा तालिम वा नदी किनारमा आराम, जे कामले आउनुभए पनि पहिलो नमस्तेदेखि नै घर जस्तै लागोस् भन्ने हाम्रो चाहना छ।",
  "Settle into one of our # comfortable rooms, enjoy fresh Nepali meals, and find everyday items in our attached shop.": "हाम्रा # वटा आरामदायी कोठामध्ये एकमा बस्नुहोस्, ताजा नेपाली खाना खानुहोस् र दैनिक सामान सँगैको पसलमा पाउनुहोस्।",
  "Send us your dates and one of us will call you personally to welcome you and confirm your stay.": "आफ्ना मिति पठाउनुहोस्, हामीमध्ये कोही आफैंले फोन गरेर तपाईंको बसाइ पक्का गर्नेछौं।",

  // Rooms
  "Rooms | Mansarovar Guest House, Chhedagad": "कोठा | मानसरोवर गेस्ट हाउस, छेडागाड",
  "Five comfortable rooms with clean shared bathrooms, Wi-Fi and CCTV security in Chhedagad-#, Jajarkot. Request a booking online.": "छेडागाड-#, जाजरकोटमा सफा साझा बाथरुम, Wi-Fi र सीसीटीभी सुरक्षासहितका पाँच आरामदायी कोठा। अनलाइन बुकिङ अनुरोध पठाउनुहोस्।",
  "# comfortable, peaceful rooms where families, friends and solo travellers can truly rest.": "परिवार, साथीभाइ र एक्लै यात्रा गर्ने सबैले ढुक्कले आराम गर्न सक्ने # वटा शान्त र आरामदायी कोठा।",
  "What every room includes": "हरेक कोठामा के पाइन्छ",
  "We confirm the price with you before you accept the booking.": "बुकिङ पक्का गर्नुअघि हामी तपाईंलाई मूल्य बताउँछौं।",
  "Request a room": "कोठाको अनुरोध गर्नुहोस्",
  "Good to know": "जानिराख्नुहोस्",
  "Our bathrooms are shared between rooms, and we keep them clean.": "बाथरुम साझा छन्, र हामी सफा राख्छौं।",
  "Coming together? Groups can request all # rooms in one booking.": "समूहमा आउँदै हुनुहुन्छ? एउटै बुकिङमा सबै # कोठा माग्न सकिन्छ।",
  "Tell us about small children, older guests or a late arrival in the notes, so everything is ready when you arrive.": "साना बालबालिका, ज्येष्ठ नागरिक वा ढिलो आइपुग्ने भए टिप्पणीमा लेख्नुहोस्, हामी सबै तयार राख्नेछौं।",

  // Facilities
  "Facilities | Mansarovar Guest House, Jajarkot": "सुविधा | मानसरोवर गेस्ट हाउस, जाजरकोट",
  "Riverside dining, seminar hall, Wi-Fi, CCTV security and an attached shop at Mansarovar Guest House in Chhedagad, Jajarkot.": "छेडागाड, जाजरकोटको मानसरोवर गेस्ट हाउसमा नदी किनारको भोजनस्थल, सेमिनार हल, Wi-Fi, सीसीटीभी सुरक्षा र सँगै पसल।",
  "Thoughtful comforts to make your stay easy and happy.": "तपाईंको बसाइ सहज र रमाइलो बनाउने सुविधाहरू।",
  "Five Comfortable Rooms": "पाँच आरामदायी कोठा",
  "Peaceful rooms with clean shared bathrooms, lovely for families, groups and solo travellers.": "सफा साझा बाथरुमसहितका शान्त कोठा, परिवार, समूह र एक्लै यात्रा गर्ने सबैका लागि उपयुक्त।",
  "Riverside Dining": "नदी किनारमा भोजन",
  "Enjoy fresh food in our open dining space while the river flows by.": "खुला भोजनस्थलमा बगिरहेको नदी हेर्दै ताजा खाना खानुहोस्।",
  "Seminar Hall": "सेमिनार हल",
  "A welcoming hall for your meetings, trainings and gatherings.": "बैठक, तालिम र भेटघाटका लागि उपयुक्त हल।",
  "Wi-Fi and CCTV": "Wi-Fi र सीसीटीभी",
  "Stay connected, and rest easy with CCTV security.": "इन्टरनेटमा जोडिइरहनुहोस्, सीसीटीभी सुरक्षामा ढुक्क बस्नुहोस्।",
  "Attached Shop": "सँगै पसल",
  "Everyday items close at hand, right inside the guest house.": "दैनिक चाहिने सामान गेस्ट हाउसमै पाइन्छ।",
  "Central Location": "केन्द्रमै",
  "In the municipality centre, so your work and official visits are close by.": "नगरपालिकाको केन्द्रमै भएकाले कार्यालयको काम नजिकै हुन्छ।",
  "Planning a meeting or training?": "बैठक वा तालिम गर्दै हुनुहुन्छ?",
  "Send us a message": "हामीलाई सन्देश पठाउनुहोस्",

  "Send a group enquiry": "समूहका लागि सोध्नुहोस्",

  // Groups
  "Groups, seminars and trainings | Mansarovar Guest House, Jajarkot": "समूह, सेमिनार र तालिम | मानसरोवर गेस्ट हाउस, जाजरकोट",
  "Plan a seminar, training, meeting or group stay in Chhedagad, Jajarkot. Hall, rooms and riverside meals in one place. Send your enquiry online.": "छेडागाड, जाजरकोटमा सेमिनार, तालिम, बैठक वा समूह बसाइको योजना बनाउनुहोस्। हल, कोठा र नदी किनारको खाना एकै ठाउँमा। अनलाइन सोध्नुहोस्।",
  "Groups and seminars": "समूह र सेमिनार",
  "Hall, rooms and fresh meals in one place, beside the river. Tell us your plan and we will call you.": "नदी किनारमै हल, कोठा र ताजा खाना एकै ठाउँमा। आफ्नो योजना बताउनुहोस्, हामी फोन गर्नेछौं।",
  "Your plan": "तपाईंको योजना",
  "Type of group": "कार्यक्रमको प्रकार",
  "Training": "तालिम",
  "Number of days": "कति दिन",
  "Number of people": "कति जना",
  "What do you need?": "के के चाहिन्छ?",
  "Hall": "हल",
  "Meals": "खाना",
  "Office or organisation": "कार्यालय वा संस्था",
  "Send group enquiry": "अनुरोध पठाउनुहोस्",
  "We have # rooms with shared bathrooms, a hall for your programme and open riverside dining.": "हामीसँग साझा बाथरुमसहितका # वटा कोठा, कार्यक्रमका लागि हल र नदी किनारको खुला भोजनस्थल छ।",

  // Food
  "Food and drinks menu | Mansarovar Guest House, Chhedagad": "खाना र पेयको मेनु | मानसरोवर गेस्ट हाउस, छेडागाड",
  "Khana sets, roti tarkari, momo, chowmein, snacks and drinks, served in an open riverside dining space in Chhedagad, Jajarkot.": "छेडागाड, जाजरकोटमा नदी किनारको खुला भोजनस्थलमा खाना सेट, रोटी तरकारी, मोमो, चाउमिन, खाजा र पेय।",
  "Food and drinks": "खाना र पेय",

  // Things to do
  "Things to do in Chhedagad | Mansarovar Guest House": "छेडागाडमा के गर्ने | मानसरोवर गेस्ट हाउस",
  "Campfires, river fishing and swimming beside Mansarovar Guest House in the village of Chhedagad-#, Jajarkot, Karnali Province.": "कर्णाली प्रदेश, जाजरकोटको छेडागाड-# मा मानसरोवर गेस्ट हाउससँगै क्याम्पफायर, नदीमा माछा मार्ने र पौडी खेल्ने रमाइलो।",
  "Sunny days by the river, warm evenings around the fire.": "दिनभर नदी किनारको घाम, साँझ आगोको न्यानो।",
  "Campfire Nights": "क्याम्पफायरको साँझ",
  "Share stories and laughter around a warm fire under the evening sky.": "खुला आकाशमुनि न्यानो आगो वरिपरि बसेर गफगाफ र हाँसो बाँड्नुहोस्।",
  "River Fishing": "नदीमा माछा मार्ने",
  "Spend a relaxed day fishing in the river right beside us.": "सँगैको नदीमा माछा मार्दै फुर्सदको दिन बिताउनुहोस्।",
  "River Swimming": "नदीमा पौडी",
  "Cool off in the fresh, natural river.": "ताजा प्राकृतिक नदीमा शीतल हुनुहोस्।",
  "Short or Long Stays": "छोटो वा लामो बसाइ",
  "Come for a weekend or stay longer. You are always welcome.": "एक-दुई दिन आउनुहोस् वा लामो समय बस्नुहोस्। तपाईंलाई सधैं स्वागत छ।",
  "Rivers change quickly, especially after rain. Ask us about the water before you swim or fish, and keep children close.": "नदीको बहाव छिटो बदलिन्छ, विशेष गरी पानी परेपछि। पौडी खेल्नु वा माछा मार्नुअघि पानीको अवस्था हामीलाई सोध्नुहोस्, र बालबालिकालाई नजिकै राख्नुहोस्।",

  // Booking
  "Book your stay | Mansarovar Guest House": "कोठा बुक गर्नुहोस् | मानसरोवर गेस्ट हाउस",
  "Send a booking request to Mansarovar Guest House in Chhedagad, Jajarkot. We call you to confirm. No online payment.": "छेडागाड, जाजरकोटको मानसरोवर गेस्ट हाउसमा बुकिङ अनुरोध पठाउनुहोस्। हामी फोन गरेर पक्का गर्छौं। अनलाइन भुक्तानी छैन।",
  "We are excited to welcome you. Send your request, and we will check that a room is free and call you to confirm.": "तपाईंको स्वागत गर्न हामी उत्सुक छौं। अनुरोध पठाउनुहोस्, कोठा खाली छ कि छैन हेरेर हामी फोन गरी पक्का गर्नेछौं।",
  "One guest fewer": "एक जना घटाउनुहोस्",
  "One more guest": "एक जना थप्नुहोस्",
  "Reason for your visit": "आउनुको कारण",
  "Holiday or vacation": "बिदा वा घुमघाम",
  "Municipality or office work": "नगरपालिका वा कार्यालयको काम",
  "Seminar or meeting": "सेमिनार वा बैठक",
  "Family or group visit": "परिवार वा समूह",
  "Other": "अन्य",
  "Your details": "तपाईंको विवरण",
  "Full name": "पूरा नाम",
  "Phone number": "फोन नम्बर",
  "optional": "ऐच्छिक",
  "Notes": "टिप्पणी",
  "optional: arrival time, food, children": "ऐच्छिक: आइपुग्ने समय, खाना, बालबालिका",
  "Send booking request": "बुकिङ अनुरोध पठाउनुहोस्",
  "The form needs JavaScript. Please call # to book.": "यो फारमलाई JavaScript चाहिन्छ। बुक गर्न कृपया # मा फोन गर्नुहोस्।",
  "Booking summary": "बुकिङको सारांश",
  "What happens next": "त्यसपछि के हुन्छ",
  "You send the request.": "तपाईं अनुरोध पठाउनुहुन्छ।",
  "We check that a room is free and call you.": "कोठा खाली छ कि छैन हेरेर हामी फोन गर्छौं।",
  "Your stay is confirmed. Come and relax!": "बसाइ पक्का भयो। आउनुहोस्, आराम गर्नुहोस्!",
  "One last tap:": "अन्तिम एक ट्याप:",
  "send your booking to us on WhatsApp, and we can answer you faster.": "आफ्नो बुकिङ WhatsApp मा पठाउनुहोस्, हामी अझ छिटो जवाफ दिन सक्छौं।",
  "Send on WhatsApp": "WhatsApp मा पठाउनुहोस्",
  "Save or print": "सेभ वा प्रिन्ट",
  "Check your booking | Mansarovar Guest House": "आफ्नो बुकिङ हेर्नुहोस् | मानसरोवर गेस्ट हाउस",
  "Check the status of your booking request at Mansarovar Guest House with your reference and phone number.": "बुकिङ नम्बर र फोन नम्बर राखेर मानसरोवर गेस्ट हाउसको आफ्नो बुकिङ अनुरोधको अवस्था हेर्नुहोस्।",
  "Use the reference we gave you and the phone number you booked with.": "हामीले दिएको बुकिङ नम्बर र बुक गर्दा दिएको फोन नम्बर राख्नुहोस्।",
  "Check booking": "बुकिङ हेर्नुहोस्",
  "How was your stay?": "तपाईंको बसाइ कस्तो रह्यो?",
  "Your stars": "तपाईंले दिने तारा",
  "Your name": "तपाईंको नाम",
  "shown with the review": "समीक्षासँगै देखिन्छ",
  "Your review": "तपाईंको समीक्षा",
  "Send review": "समीक्षा पठाउनुहोस्",

  // Contact
  "Contact and directions | Mansarovar Guest House": "सम्पर्क र बाटो | मानसरोवर गेस्ट हाउस",
  "Call #, send a WhatsApp message or find Mansarovar Guest House in Chhedagad-#, Managhat, Jajarkot, Nepal.": "# मा फोन वा WhatsApp गर्नुहोस्। मानसरोवर गेस्ट हाउस, छेडागाड-#, जाजरकोट, नेपाल।",
  "Contact and directions": "सम्पर्क र बाटो",
  "Namaste! We are happy to help. Call or WhatsApp us for the quickest reply.": "नमस्ते! सहयोग गर्न पाउँदा हामी खुसी हुन्छौं। छिटो जवाफका लागि फोन वा WhatsApp गर्नुहोस्।",
  "and": "र",
  "Address": "ठेगाना",
  "Directions": "बाटो",
  ". If you are not sure of the way, call us and we will guide you.": "। बाटो थाहा नभए फोन गर्नुहोस्, हामी बताइदिनेछौं।",
  "Send a message": "सन्देश पठाउनुहोस्",
  "Subject": "विषय",
  "Message": "सन्देश",
  "Send message": "सन्देश पठाउनुहोस्",
  "News and offers": "समाचार र अफर",
  "We write only when there is a festival, an event or a seasonal discount.": "चाडपर्व, कार्यक्रम वा मौसमी छुट हुँदा मात्र हामी इमेल पठाउँछौं।",
  "Subscribe": "सदस्य बन्नुहोस्",

  // Questions
  "Questions and answers | Mansarovar Guest House": "प्रश्न र उत्तर | मानसरोवर गेस्ट हाउस",
  "Answers about booking, rooms, prices, Wi-Fi, meals and meetings at Mansarovar Guest House in Chhedagad, Jajarkot.": "छेडागाड, जाजरकोटको मानसरोवर गेस्ट हाउसको बुकिङ, कोठा, मूल्य, Wi-Fi, खाना र बैठकबारे उत्तर।",
  "Questions and answers": "प्रश्न र उत्तर",
  "Is my booking confirmed as soon as I send the form?": "फारम पठाउनेबित्तिकै मेरो बुकिङ पक्का हुन्छ?",
  "No. The form sends us a request. We check that a room is free and call you on the number you give. Your stay is confirmed only when we tell you so.": "हुँदैन। फारमले हामीलाई अनुरोध मात्र पठाउँछ। कोठा खाली छ कि छैन हेरेर हामी तपाईंले दिनुभएको नम्बरमा फोन गर्छौं। हामीले पक्का भयो भनेपछि मात्र बसाइ पक्का हुन्छ।",
  "How many rooms do you have?": "कति वटा कोठा छन्?",
  "We have # rooms. They use shared bathrooms, which we keep clean.": "हामीसँग # वटा कोठा छन्। बाथरुम साझा छन्, र हामी सफा राख्छौं।",
  "How much does a room cost?": "कोठाको मूल्य कति हो?",
  "Please call or send a WhatsApp message to # for the current rate. We will tell you the price before you confirm.": "अहिलेको मूल्यका लागि # मा फोन वा WhatsApp गर्नुहोस्। पक्का गर्नुअघि हामी मूल्य बताउँछौं।",
  "Do I have to pay online?": "अनलाइन तिर्नु पर्छ?",
  "No. This website never asks for card or bank details.": "पर्दैन। यो वेबसाइटले कहिल्यै कार्ड वा बैंकको विवरण माग्दैन।",
  "Is there Wi-Fi?": "Wi-Fi छ?",
  "Yes. Guests can use our Wi-Fi, and the property has CCTV security.": "छ। पाहुनाले हाम्रो Wi-Fi चलाउन सक्नुहुन्छ, र सीसीटीभी सुरक्षा पनि छ।",
  "Can I eat at the guest house?": "गेस्ट हाउसमै खाना पाइन्छ?",
  "Yes. We serve khana sets, roti tarkari, snacks, momo, chowmein, fried rice, and hot and cold drinks.": "पाइन्छ। खाना सेट, रोटी तरकारी, खाजा, मोमो, चाउमिन, फ्राइड राइस, र तातो तथा चिसो पेय पाइन्छ।",
  "Can you host a meeting or training?": "बैठक वा तालिम गर्न मिल्छ?",
  "Yes. We have a hall for meetings, trainings and gatherings. Call us with your date and the number of people.": "मिल्छ। बैठक, तालिम र भेटघाटका लागि हल छ। मिति र मानिसको संख्या लिएर फोन गर्नुहोस्।",
  "How do I change or cancel a request?": "अनुरोध कसरी बदल्ने वा रद्द गर्ने?",
  "Call us or send a WhatsApp message with your booking reference. Please tell us as early as you can.": "बुकिङ नम्बरसहित फोन वा WhatsApp गर्नुहोस्। कृपया सकेसम्म चाँडै खबर गर्नुहोस्।",

  // Privacy
  "Privacy policy | Mansarovar Guest House": "गोपनीयता नीति | मानसरोवर गेस्ट हाउस",
  "What personal information Mansarovar Guest House collects through this website and how it is used.": "मानसरोवर गेस्ट हाउसले यो वेबसाइटबाट कस्तो व्यक्तिगत विवरण लिन्छ र कसरी प्रयोग गर्छ।",
  "Privacy policy": "गोपनीयता नीति",
  "What we collect through this website, and why.": "यो वेबसाइटबाट हामी के विवरण लिन्छौं, र किन।",
  "What we collect": "हामी के लिन्छौं",
  "When you request a booking: your name, phone number, dates, number of guests and rooms, reason for your visit, and your email and notes if you add them. When you send a message or a group enquiry, or subscribe: the details you type into that form.": "बुकिङ अनुरोध गर्दा: तपाईंको नाम, फोन नम्बर, मिति, पाहुना र कोठाको संख्या, आउनुको कारण, र तपाईंले लेख्नुभए इमेल र टिप्पणी। सन्देश वा समूहको अनुरोध पठाउँदा, वा सदस्य बन्दा: त्यो फारममा तपाईंले लेख्नुभएको विवरण।",
  "How we use it": "कसरी प्रयोग गर्छौं",
  "We use it to answer you, arrange your stay and keep a record of bookings. If you subscribe, we use your email to send news and offers. We do not sell your information.": "तपाईंलाई जवाफ दिन, बसाइ मिलाउन र बुकिङको अभिलेख राख्न। सदस्य बन्नुभए समाचार र अफर पठाउन तपाईंको इमेल प्रयोग गर्छौं। हामी तपाईंको विवरण बेच्दैनौं।",
  "Where it is kept": "कहाँ राखिन्छ",
  "Records are stored in a password-protected online database that only guest house staff and the people who maintain this website can open. Companies that host the website, the database and our email alerts process the information for us.": "विवरण पासवर्डले सुरक्षित अनलाइन डाटाबेसमा राखिन्छ। गेस्ट हाउसका कर्मचारी र यो वेबसाइट सम्हाल्ने व्यक्तिले मात्र खोल्न सक्छन्। वेबसाइट, डाटाबेस र इमेल सूचना चलाउने कम्पनीहरूले हाम्रा लागि यो विवरण प्रशोधन गर्छन्।",
  "The chat helper": "च्याट सहायक",
  "Questions you type in the chat window may be answered by Google Gemini, an AI service. We remove phone numbers and email addresses first, and we do not save the chat. Google may keep and review the messages to improve its products, so please do not type private details. If you are in Europe, your messages are not sent to Google.": "च्याटमा लेखिएका प्रश्नको जवाफ Google Gemini नामक एआई सेवाले दिन सक्छ। हामी पहिले फोन नम्बर र इमेल ठेगाना हटाउँछौं, र च्याट सेभ गर्दैनौं। Google ले आफ्ना सेवा सुधार्न सन्देश राख्न र हेर्न सक्छ, त्यसैले कृपया निजी विवरण नलेख्नुहोस्। तपाईं युरोपमा हुनुहुन्छ भने सन्देश Google लाई पठाइँदैन।",
  "Reviews": "समीक्षा",
  "If you write a review after your stay, we show your stars, your words, the name you typed and the month of your stay on this website. Ask us at any time to remove it.": "बसाइपछि समीक्षा लेख्नुभए हामी तपाईंले दिएको तारा, तपाईंका शब्द, तपाईंले लेखेको नाम र बसेको महिना यो वेबसाइटमा देखाउँछौं। हटाउन जुनसुकै बेला भन्न सक्नुहुन्छ।",
  "On your device": "तपाईंको फोन वा कम्प्युटरमा",
  "While you fill in the booking form, your browser keeps a temporary copy so you do not lose it if the connection drops. It is removed when the request is sent or you close the tab. If you choose dark or light mode, your browser remembers it. This website has no advertising or tracking cookies.": "बुकिङ फारम भर्दा इन्टरनेट गए पनि विवरण नहराओस् भनेर तपाईंको ब्राउजरले अस्थायी प्रति राख्छ। अनुरोध पठाएपछि वा ट्याब बन्द गरेपछि त्यो हट्छ। डार्क वा लाइट मोड छान्नुभए ब्राउजरले त्यो सम्झिन्छ। यो वेबसाइटमा विज्ञापन वा ट्र्याकिङ कुकी छैन।",
  "How long we keep it": "कति समय राख्छौं",
  "We keep booking records for as long as we need them to run the guest house and meet our tax and legal duties. We delete messages when they are no longer needed.": "गेस्ट हाउस चलाउन र कर तथा कानुनी दायित्व पूरा गर्न चाहिएसम्म बुकिङको अभिलेख राख्छौं। सन्देश नचाहिएपछि मेटाउँछौं।",
  "Seeing or removing your details": "आफ्नो विवरण हेर्न वा हटाउन",
  "Call or message us on # to see, correct or delete your information, or to stop our emails.": "आफ्नो विवरण हेर्न, सच्याउन वा मेटाउन, वा हाम्रा इमेल रोक्न # मा फोन वा सन्देश गर्नुहोस्।",

  // Terms
  "Terms and conditions | Mansarovar Guest House": "सर्त तथा नियम | मानसरोवर गेस्ट हाउस",
  "Terms for using this website and sending a booking request to Mansarovar Guest House.": "यो वेबसाइट प्रयोग गर्ने र मानसरोवर गेस्ट हाउसमा बुकिङ अनुरोध पठाउने सर्तहरू।",
  "Terms and conditions": "सर्त तथा नियम",
  "Simple terms for this website and for booking requests.": "यो वेबसाइट र बुकिङ अनुरोधका सरल सर्तहरू।",
  "Booking requests": "बुकिङ अनुरोध",
  "The booking form sends a request. It is not a confirmed reservation. Your stay is confirmed only after we contact you and accept it.": "बुकिङ फारमले अनुरोध पठाउँछ। यो पक्का भएको बुकिङ होइन। हामीले तपाईंलाई सम्पर्क गरी स्वीकार गरेपछि मात्र बसाइ पक्का हुन्छ।",
  "Prices": "मूल्य",
  "Prices on this website can change. The price that applies is the one we confirm with you.": "यो वेबसाइटका मूल्य बदलिन सक्छन्। हामीले तपाईंसँग पक्का गरेको मूल्य नै लागू हुन्छ।",
  "Payment": "भुक्तानी",
  "We do not take payment through this website, and we never ask for card or bank details in a form here.": "हामी यो वेबसाइटबाट भुक्तानी लिँदैनौं, र यहाँको फारममा कहिल्यै कार्ड वा बैंकको विवरण माग्दैनौं।",
  "Changes and cancellation": "परिवर्तन र रद्द",
  "If your plans change, call or message us as early as you can with your booking reference. Ask us about any cancellation terms when we confirm your stay.": "योजना बदलिए बुकिङ नम्बरसहित सकेसम्म चाँडै फोन वा सन्देश गर्नुहोस्। रद्द गर्ने सर्तबारे बसाइ पक्का गर्दा सोध्नुहोस्।",
  "Complaints": "गुनासो",
  "Law": "कानुन",
  "These terms follow the laws of Nepal.": "यी सर्तमा नेपालको कानुन लागू हुन्छ।",
  "Please give a correct name and a phone number we can reach. We may not be able to hold a room if we cannot contact you.": "कृपया सही नाम र सम्पर्क हुने फोन नम्बर दिनुहोस्। सम्पर्क हुन नसके हामी कोठा राखिदिन नसक्न सक्छौं।",

  // Business details and lost page
  "Business details and complaints | Mansarovar Guest House": "व्यवसायको विवरण र गुनासो | मानसरोवर गेस्ट हाउस",
  "Who runs Mansarovar Guest House, how to reach us, and how to make a complaint.": "मानसरोवर गेस्ट हाउस कसले चलाउँछ, कसरी सम्पर्क गर्ने र गुनासो कसरी गर्ने।",
  "Who we are, and how to tell us if something is not right.": "हामी को हौं, र केही ठीक नलागे कसरी भन्ने।",
  "Business": "व्यवसाय",
  "Proprietor": "सञ्चालक",
  "Registration": "दर्ता नम्बर",
  "PAN": "प्यान नम्बर",
  "Page not found | Mansarovar Guest House": "पृष्ठ भेटिएन | मानसरोवर गेस्ट हाउस",
  "This page does not exist.": "यो पृष्ठ छैन।",
  "Page not found": "पृष्ठ भेटिएन",
  "We could not find that page": "त्यो पृष्ठ भेटिएन",

  "© # Mansarovar Guest House": "© # मानसरोवर गेस्ट हाउस",

  // For search engines
  "Riverside dining": "नदी किनारमा भोजन",
  "Seminar hall": "सेमिनार हल",
  "Shop": "पसल",
};

// Names, addresses and codes that stay the same in Nepali
const SAME = /^(Google Maps|WhatsApp|Facebook|Instagram|Wi-Fi|MansarovarGuestHouse(Nepal)?|MG-1A2B3C|\S+@\S+|English)$/;
const decode = (text) => text.replace(/&copy;/g, "©").replace(/&minus;/g, "−").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
const encode = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Managhat is left out of the Nepali address: the sign board does not have it, so
// its Nepali spelling is not confirmed yet.
export function toNepali(site, page, all, english, missing = new Set()) {
  const say = (text) => {
    const words = decode(text).trim();
    if (!words) return text;
    const found = translate(TEXT, words);
    if (found == null) {
      if (/[A-Za-z]{2}/.test(words) && !/[\u0900-\u097F]/.test(words) && !SAME.test(words)) missing.add(words);
      return /^\d{1,6}\+?$/.test(words) ? text.replace(words, digits(words)) : text;
    }
    return text.replace(text.trim(), () => encode(found));
  };
  const sayData = (value) => {
    if (Array.isArray(value)) return value.map(sayData);
    if (value && typeof value === "object") {
      return Object.fromEntries(Object.entries(value).map(([key, v]) =>
        [key, typeof v === "string" && (key === "name" || key === "text") ? translate(TEXT, v) ?? v : key === "item" ? v.replace(site.url, `${site.url}/ne`) : sayData(v)]));
    }
    return value;
  };

  let html = english;
  for (const [from, to] of sentences(site)) html = html.split(from).join(to);

  html = html
    .replace('<html lang="en">', '<html lang="ne">')
    .replace('content="en_US"', 'content="ne_NP"')
    .replace(`<link rel="canonical" href="${site.url}`, `<link rel="canonical" href="${site.url}/ne`)
    .replace(`<meta property="og:url" content="${site.url}`, `<meta property="og:url" content="${site.url}/ne`)
    .replace(/<link rel="preload" href="[^"]+eczar-latin\.woff2"(.*?)>/, (_, rest) =>
      ["eczar-nepali", "mukta-nepali-400", "mukta-nepali-600"].map((font) => `<link rel="preload" href="/assets/fonts/${font}.woff2"${rest}>`).join("\n"))
    .replace(/<script type="application\/ld\+json">(.*?)<\/script>/g, (_, json) =>
      `<script type="application/ld+json">${JSON.stringify(sayData(JSON.parse(json))).replace(/</g, "\\u003c")}</script>`)
    .replace(/\?text=[^"]+/g, `?text=${encodeURIComponent(GREETING)}`)
    .replace(/ (alt|placeholder|aria-label|data-address)="([^"]*)"/g, (_, name, value) => ` ${name}="${say(value)}"`)
    .replace(/(<meta (?:name="description"|property="og:(?:title|description|site_name)") content=")([^"]*)"/g, (_, start, value) => `${start}${say(value)}"`)
    .replace(/(<script\b.*?<\/script>|<style\b.*?<\/style>)|>([^<]+)(?=<)/gs, (match, code, text) => (code ? match : `>${say(text)}`));

  // Links go to the Nepali pages, except the one that switches back to English
  for (const { path } of all) html = html.split(`href="${path}"`).join(`href="/ne${path}"`);
  const back = page.path === "/404.html" ? "/" : page.path;
  return html.replace(/<a class="lang".*?<\/a>/, `<a class="lang" lang="en" hreflang="en" href="${back}">English</a>`);
}
