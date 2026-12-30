// The Nepali version of every page. The build makes the English page first and
// then replaces its text with the words below. "#" stands for a number,
// and "@" for a number written as a word (पाँच).
// After changing English text, run "npm run build": it lists what has no Nepali yet.
import { links } from "./pages.js";
import { digits, translate, WORDS } from "./ne-browser.js";

const GREETING = "नमस्ते, म मानसरोवर गेस्ट हाउसमा बस्नेबारे जानकारी लिन चाहन्छु।";

// Sentences with a link inside, because the word order changes in Nepali
const sentences = (site) => {
  const { tel } = links(site);
  const phone = `<a href="${tel}">${site.phones[0]}</a>`;
  const phones = (and) => site.phones.map((p) => `<a href="tel:+977${p}">${p}</a>`).join(and);
  const mail = `<a href="mailto:${site.email}">${site.email}</a>`;
  return [
    ['Mansarovar <span>Guest House</span>', 'मानसरोवर <span>गेस्ट हाउस</span>'],
    [`served fresh beside the river. Call ${phone} for today's prices.`, `यहाँ तयार गरिने खाना, तातो चिया र कफीको स्वाद लिनुहोस्। आजको मूल्यबारे जानकारीका लागि ${phone} मा फोन गर्नुहोस्।`],
    ["Hearty khana, hot tea and cold drinks, ", ""],
    [`Call ${phones(" and ")} with your date and the number of people. We can arrange rooms and meals for your group at the same time.`, `मिति र सहभागीको सङ्ख्या बताएर ${phones(" वा ")} मा फोन गर्नुहोस्। समूहका लागि कोठा र खानाको व्यवस्था पनि मिलाउन सकिन्छ।`],
    ['No payment now. By sending this you agree to our <a href="/terms/">terms</a> and <a href="/privacy/">privacy policy</a>.', 'अहिले भुक्तानी गर्नु पर्दैन। अनुरोध पठाउनुको अर्थ <a href="/terms/">नियम तथा सर्तहरू</a> र <a href="/privacy/">गोपनीयता नीति</a> मा सहमत हुनु हो।'],
    [`Prefer to talk? Call ${phones(" and ")}, or <a `, `फोनमै कुरा गर्न चाहनुहुन्छ भने ${phones(" वा ")} मा सम्पर्क गर्नुहोस्, वा <a `],
    ['>send a WhatsApp message</a>.', '>WhatsApp मा सन्देश पठाउनुहोस्</a>।'],
    ['Already sent a request? <a href="/booking/status/">Check your booking</a>.', 'अनुरोध पठाइसक्नुभएको छ? <a href="/booking/status/">बुकिङको अवस्था हेर्नुहोस्</a>।'],
    [`If yours is not here, call ${phone}.`, `आफ्नो प्रश्नको उत्तर यहाँ भेट्नुभएन? ${phone} मा फोन गरेर सोध्नुहोस्।`],
    ['See <a href="/business/">Business details</a> for how to reach the proprietor.', 'गुनासो गर्ने र सञ्चालकसँग सम्पर्क गर्ने तरिका <a href="/business/">व्यवसायको विवरण</a> पृष्ठमा छ।'],
    [`You can also call us or write to ${mail} with your booking reference. The proprietor reads every complaint.`, `बुकिङ नम्बर उल्लेख गरेर फोन गर्न वा ${mail} मा लेख्न पनि सकिन्छ। हरेक गुनासो सञ्चालक आफैँ पढ्नुहुन्छ।`],
    ["If something is not right, please tell us during your stay so we can fix it. ", "बसाइका क्रममा कुनै समस्या वा असन्तुष्टि भए हामीलाई जानकारी दिनुहोस्। हामी त्यसको समाधान गर्ने प्रयास गर्नेछौँ। "],
    ['The link may be old. You can go back to the <a href="/">home page</a> or <a href="/contact/">contact us</a>.', 'लिङ्क पुरानो भएको हुन सक्छ। <a href="/">गृहपृष्ठ</a> मा फर्कनुहोस् वा <a href="/contact/">हामीलाई सम्पर्क गर्नुहोस्</a>।'],
    ["<span>Check-in</span>", "<span>आगमन मिति <small>अङ्ग्रेजी मिति (ई.सं.)</small></span>"],
    ["<span>Start date</span>", "<span>सुरु हुने मिति <small>अङ्ग्रेजी मिति (ई.सं.)</small></span>"],
    ['This is an enquiry, not a booking. We will call you to agree on the dates and price. See our <a href="/privacy/">privacy policy</a>.', 'यो फारम कार्यक्रमसम्बन्धी प्रारम्भिक जानकारीका लागि मात्र हो; यसबाट बुकिङ पक्का हुँदैन। मिति, उपलब्धता र मूल्यबारे हामी फोनमा कुरा गर्नेछौँ। विवरणको प्रयोगबारे <a href="/privacy/">गोपनीयता नीति</a> मा पढ्न सकिन्छ।'],
    // A page heading can say more than the short menu label
    ["<h1>Things to do</h1>", "<h1>छेडागाडमा घुमफिर र अनुभव</h1>"],
    [`<strong>${site.years}+</strong> <span>years of service</span>`, `<strong>${digits(site.years)}</strong> <span>वर्षभन्दा बढी समयदेखि सेवामा</span>`],
    ["<span>Email", "<span>इमेल ठेगाना"],
    // The same English words are also the text for a missing price
    ['chat-float" type="button" hidden>Ask us<', 'chat-float" type="button" hidden>प्रश्न सोध्नुहोस्<'],
    [">Ask us</button>", ">सोध्नुहोस्</button>"],
    ["<span>Rooms</span><select", "<span>कोठाको सङ्ख्या</span><select"],
    ["<span>Check-out</span>", "<span>प्रस्थान मिति <small>अङ्ग्रेजी मिति (ई.सं.)</small></span>"],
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
  "Facilities": "सुविधाहरू",
  "Things to do": "घुमफिर",
  "About": "हाम्रो बारे",
  "Contact": "सम्पर्क",
  "Dark mode": "डार्क मोड",
  "Book now": "बुक गर्नुहोस्",
  "Main": "मुख्य",
  "Talk to us": "सम्पर्क गर्नुहोस्",
  "Email": "इमेल",
  "Explore": "थप जानकारी",
  "Your stay": "बसाइको विवरण",
  "Book your stay": "कोठा बुक गर्नुहोस्",
  "Check your booking": "बुकिङको अवस्था हेर्नुहोस्",
  "Questions": "प्रश्नोत्तर",
  "Privacy": "गोपनीयता नीति",
  "Terms": "नियम तथा सर्तहरू",
  "Business details": "व्यवसायको विवरण",
  "Footer": "पृष्ठको अन्तिम भाग",
  "Booking and policies": "बुकिङ र नीति",
  "Quick contact": "द्रुत सम्पर्क",
  "Call": "फोन",
  "Book": "बुक",
  "Ask Mansarovar": "मानसरोवरलाई सोध्नुहोस्",
  "Your question": "तपाईंको प्रश्न",
  "Type your question": "प्रश्न यहाँ लेख्नुहोस्",
  "Send": "पठाउनुहोस्",
  "AI helper for adults. It can make mistakes. Please do not share private details.": "यो वयस्क प्रयोगकर्ताका लागि एआई सहायक हो। यसका जवाफमा त्रुटि हुन सक्छ। निजी विवरण नलेख्नुहोला।",
  "Breadcrumb": "तपाईं यहाँ हुनुहुन्छ",
  "Home": "गृहपृष्ठ",
  "WhatsApp us": "WhatsApp मा सम्पर्क गर्नुहोस्",
  "Website": "वेबसाइट",
  "Open in Google Maps": "Google Maps मा हेर्नुहोस्",
  "We would love to host you": "कोठा चाहिएको छ?",
  "Share your dates and we will call you to confirm your stay. No online payment needed.": "आगमन र प्रस्थान मिति पठाउनुहोस्। कोठाको उपलब्धता जाँच गरेर हामी फोन गर्नेछौँ। अनलाइन भुक्तानी गर्नु पर्दैन।",
  "Mansarovar Guest House, a two-storey yellow building with red timber posts, a balcony and its Nepali signboard, with forested hills behind": "रातो काठका खम्बा र बार्दली भएको मानसरोवर गेस्ट हाउसको दुईतले पहेँलो भवन, अगाडि साइनबोर्ड र पछाडि जङ्गलले ढाकेका डाँडा",
  "The village seen from the hillside above, with houses among green terraced fields beside a river": "डाँडाबाट देखिएको छेडागाडको गाउँ, नदी किनार र हरिया गरा खेतका बीचमा घरहरू",

  // Home
  "Mansarovar Guest House | Peaceful riverside stay in Chhedagad, Jajarkot": "मानसरोवर गेस्ट हाउस | छेडागाड, जाजरकोटमा नदी किनारको बसाइ",
  "A beautiful, peaceful riverside guest house in Chhedagad-#, Managhat, Jajarkot. Five rooms, Nepali meals, Wi-Fi and a seminar hall. Request your booking online.": "जाजरकोटको छेडागाड-# मा नदी किनारको गेस्ट हाउस। पाँचवटा कोठा, नेपाली खाना, Wi-Fi र सेमिनार हलको सुविधा। कोठा बुक गर्न अनलाइन अनुरोध पठाउन सकिन्छ।",
  "A peaceful riverside stay in Chhedagad": "छेडागाडको प्राकृतिक परिवेशमा आत्मीय आतिथ्य",
  "Relax, refresh and feel at home, beside the river and surrounded by green hills.": "नदीको कलकल आवाज, वरिपरिका हरिया डाँडा र शान्त वातावरणले यहाँको बसाइलाई विशेष बनाउँछन्। यात्राको थकान बिसाउन, स्थानीय परिकारको स्वाद लिन र केही समय प्रकृतिको नजिक बिताउन मानसरोवर गेस्ट हाउसमा तपाईंलाई स्वागत छ।",
  "Welcome to Mansarovar Guest House": "मानसरोवर गेस्ट हाउसको परिचय",
  "Mansarovar is a beautiful and peaceful retreat in Managhat, Chhedagad-#, Jajarkot. Surrounded by green hills and set beside the river, we offer comfortable rooms, delicious meals and warm Nepali hospitality.": "मानसरोवर गेस्ट हाउस जाजरकोटको छेडागाड-# मा, डाँडाले घेरिएको नदी किनारमा छ। यहाँ बसाइका लागि आरामदायी कोठा र स्वादिलो खानाको व्यवस्था छ।",
  "Whether you are visiting with family, coming for work or simply here to relax, you will always feel at home.": "पारिवारिक घुमघाम होस्, कामको सिलसिला होस् वा यात्राका क्रममा केही समयको विश्राम, मानसरोवरमा सबैलाई आत्मीय स्वागत छ।",
  "For more than # years, we have welcomed guests to our home by the river.": "# वर्षभन्दा बढी समयदेखि हामी यहाँ आउने पाहुनाको सेवा गर्दै आएका छौँ।",
  "We have been in service for more than # years, and we still look after every guest like family.": "मानसरोवर गेस्ट हाउस # वर्षभन्दा बढी समयदेखि सञ्चालनमा छ। हामी हरेक पाहुनाको आत्मीय स्वागत गर्ने प्रयास गर्छौँ।",
  "Our story and welcome": "हाम्रो बारे थप पढ्नुहोस्",
  "Rest well in our rooms": "बस्नका लागि आरामदायी कोठा",
  "# comfortable rooms with clean shared bathrooms, ready for families, friends and solo travellers.": "परिवार, साथीभाइ वा एक्लै यात्रा गर्ने पाहुनाका लागि यहाँ @वटा कोठा उपलब्ध छन्। बाथरुम साझा प्रयोगका हुन् र नियमित रूपमा सफा राखिन्छन्।",
  "Shared clean bathroom": "साझा प्रयोगका सफा बाथरुम",
  "Wi-Fi access": "Wi-Fi सुविधा",
  "CCTV security": "परिसरमा सीसीटीभी निगरानी",
  "Peaceful surroundings": "शान्त वातावरण",
  "See room details": "कोठाको विवरण हेर्नुहोस्",
  "Fresh food with a river view": "नदी किनारको भोजनस्थलमा स्वादिलो खाना",
  "Sit in our open dining space, watch the river and enjoy a meal cooked fresh for you. Choose a veg, chicken, fish or egg khana set, or something lighter like momo and chowmein.": "खुला भोजनस्थलबाट नदी देखिन्छ। शाकाहारी, कुखुराको मासु, माछा वा अण्डासहितको खाना सेट रोज्न सकिन्छ। हल्का खाजाका लागि मोमो र चाउमिन पनि पाइन्छ।",
  "See our food menu": "खानाको मेनु हेर्नुहोस्",
  "Discover our beautiful valley": "छेडागाडको परिवेश",
  "Green terraced fields, a clear river and hills on every side.": "हरिया गरा खेत, बगिरहेको नदी र चारैतिर डाँडा।",
  "What you can do here": "घुमफिर र गतिविधिबारे थप",
  "Everything for an easy stay": "बसाइलाई सहज बनाउने सुविधाहरू",
  "All facilities": "सबै सुविधाहरू हेर्नुहोस्",
  "What our guests say": "पाहुनाका प्रतिक्रियाहरू",
  "Only guests who booked here and finished their stay can write a review.": "यहाँ बुक गरेर बसिसकेका पाहुनाले मात्र प्रतिक्रिया लेख्न सक्छन्।",
  "Easy to find, happy to welcome you": "गेस्ट हाउस रहेको ठाउँ",
  "More questions": "अरू प्रश्नोत्तर हेर्नुहोस्",

  // About
  "About us | Mansarovar Guest House, Jajarkot": "हाम्रो बारे | मानसरोवर गेस्ट हाउस, जाजरकोट",
  "Mansarovar Guest House is a beautiful, peaceful riverside guest house in Managhat, Chhedagad-#, Jajarkot, Karnali Province, Nepal.": "कर्णाली प्रदेश, जाजरकोटको छेडागाड-# मा नदी किनारमा रहेको मानसरोवर गेस्ट हाउसको परिचय, सेवा र सुविधाबारे जानकारी।",
  "About us": "हाम्रो बारे",
  "A beautiful, peaceful place to stay by the river in Managhat, in the centre of Chhedagad municipality.": "छेडागाडको प्राकृतिक परिवेशमा, नदी किनारको शान्त बसाइ।",
  "Every guest is family": "पाहुनाको सेवामा",
  "Whether you are here for office work, a family trip, a training in our hall or a quiet break by the river, we want you to feel at home from the first Namaste.": "कोही कार्यालयको कामले आउनुहुन्छ, कोही परिवारसँग घुम्न। कोही तालिम वा बैठकमा सहभागी हुन आउनुहुन्छ, कोही नदी किनारमा केही दिन सुस्ताउन। सबैको बसाइ सहज होस् भन्नेमा हामी ध्यान दिन्छौँ।",
  "Settle into one of our # comfortable rooms, enjoy fresh Nepali meals, and find everyday items in our attached shop.": "गेस्ट हाउसमा @वटा कोठा छन्। नेपाली परिकार यहीँ तयार गरिन्छन्। दैनिक आवश्यक सामान परिसरकै पसलमा पाइन्छ।",
  "Send us your dates and one of us will call you personally to welcome you and confirm your stay.": "बुकिङको अनुरोध प्राप्त भएपछि हामी आफैँ फोन गरेर कोठाको उपलब्धता र मूल्यबारे जानकारी दिन्छौँ। त्यसपछि मात्र बुकिङ पक्का हुन्छ।",

  // Rooms
  "Rooms | Mansarovar Guest House, Chhedagad": "कोठा | मानसरोवर गेस्ट हाउस, छेडागाड",
  "Five comfortable rooms with clean shared bathrooms, Wi-Fi and CCTV security in Chhedagad-#, Jajarkot. Request a booking online.": "जाजरकोटको छेडागाड-# मा बस्ने ठाउँ खोज्दै हुनुहुन्छ? मानसरोवर गेस्ट हाउसमा पाँचवटा आरामदायी कोठा, सफा साझा बाथरुम र Wi-Fi सुविधा छ।",
  "# comfortable, peaceful rooms where families, friends and solo travellers can truly rest.": "परिवार, साथीभाइ वा एक्लै यात्रा गर्ने पाहुनाका लागि यहाँ @वटा आरामदायी कोठा उपलब्ध छन्।",
  "What every room includes": "कोठासँगै पाइने सुविधाहरू",
  "We confirm the price with you before you accept the booking.": "बुकिङ पक्का गर्नुअघि नै मूल्यको जानकारी गराइन्छ।",
  "Request a room": "कोठाका लागि अनुरोध गर्नुहोस्",
  "Good to know": "ध्यान दिनुपर्ने कुरा",
  "Our bathrooms are shared between rooms, and we keep them clean.": "सबै कोठाका पाहुनाले साझा रूपमा प्रयोग गर्ने बाथरुम नियमित रूपमा सफा राखिन्छन्।",
  "Coming together? Groups can request all # rooms in one booking.": "समूहमा आउने पाहुनाले एउटै फारमबाट @वटै कोठाका लागि अनुरोध पठाउन सक्नुहुन्छ।",
  "Tell us about small children, older guests or a late arrival in the notes, so everything is ready when you arrive.": "साथमा साना बालबालिका वा ज्येष्ठ नागरिक हुनुहुन्छ, अथवा ढिलो आइपुग्ने योजना छ भने कृपया विशेष अनुरोधमा उल्लेख गर्नुहोस्। हामी सोहीअनुसार तयारी गर्नेछौँ।",

  // Facilities
  "Facilities | Mansarovar Guest House, Jajarkot": "सुविधाहरू | मानसरोवर गेस्ट हाउस, जाजरकोट",
  "Riverside dining, seminar hall, Wi-Fi, CCTV security and an attached shop at Mansarovar Guest House in Chhedagad, Jajarkot.": "छेडागाड, जाजरकोटको मानसरोवर गेस्ट हाउसमा उपलब्ध सुविधा: नदी किनारको भोजनस्थल, सेमिनार हल, Wi-Fi, सीसीटीभी निगरानी र परिसरमै पसल।",
  "Thoughtful comforts to make your stay easy and happy.": "पाहुनाको सहज बसाइका लागि उपलब्ध सुविधाहरू।",
  "Five Comfortable Rooms": "पाँचवटा आरामदायी कोठा",
  "Peaceful rooms with clean shared bathrooms, lovely for families, groups and solo travellers.": "परिवार, समूह वा एक्लै यात्रा गर्ने पाहुनाका लागि आरामदायी कोठाहरू उपलब्ध छन्। बाथरुम साझा प्रयोगका हुन्।",
  "Riverside Dining": "नदी किनारको भोजनस्थल",
  "Enjoy fresh food in our open dining space while the river flows by.": "खुला भोजनस्थलमा बसेर नदी हेर्दै खाना खान सकिन्छ।",
  "Seminar Hall": "सेमिनार हल",
  "A welcoming hall for your meetings, trainings and gatherings.": "बैठक, तालिम तथा सामूहिक कार्यक्रमका लागि हल उपलब्ध छ।",
  "Wi-Fi and CCTV": "Wi-Fi र सीसीटीभी",
  "Stay connected, and rest easy with CCTV security.": "Wi-Fi सुविधा उपलब्ध छ। परिसरमा सीसीटीभी निगरानीको व्यवस्था छ।",
  "Attached Shop": "परिसरमै पसल",
  "Everyday items close at hand, right inside the guest house.": "दैनिक उपभोग्य सामान गेस्ट हाउसकै पसलमा किन्न सकिन्छ।",
  "Central Location": "नगरपालिकाको केन्द्रमा",
  "In the municipality centre, so your work and official visits are close by.": "नगरपालिकाको केन्द्रमा रहेकाले कार्यालयसम्बन्धी कामका लागि आउने पाहुनालाई पनि सहज हुन्छ।",
  "Planning a meeting or training?": "बैठक वा तालिमको तयारीमा हुनुहुन्छ?",
  "Send us a message": "हामीलाई सन्देश पठाउनुहोस्",

  "Send a group enquiry": "समूह वा कार्यक्रमका लागि बुझ्नुहोस्",

  // Groups
  "Groups, seminars and trainings | Mansarovar Guest House, Jajarkot": "समूह, सेमिनार र तालिम | मानसरोवर गेस्ट हाउस, जाजरकोट",
  "Plan a seminar, training, meeting or group stay in Chhedagad, Jajarkot. Hall, rooms and riverside meals in one place. Send your enquiry online.": "छेडागाड, जाजरकोटमा सेमिनार, तालिम, बैठक वा समूहको बसाइका लागि हल, कोठा र खानाको व्यवस्था एकै ठाउँमा। कार्यक्रमको विवरण अनलाइन पठाउन सकिन्छ।",
  "Groups and seminars": "समूह तथा सेमिनार",
  "Hall, rooms and fresh meals in one place, beside the river. Tell us your plan and we will call you.": "हल, कोठा र खानाको सुविधा एउटै परिसरमा उपलब्ध छ। कार्यक्रमको विवरण पठाउनुहोस्। थप कुराकानीका लागि हामी फोन गर्नेछौँ।",
  "Your plan": "कार्यक्रमको विवरण",
  "Type of group": "कार्यक्रमको प्रकार",
  "Training": "तालिम",
  "Number of days": "दिनको सङ्ख्या",
  "Number of people": "सहभागीको सङ्ख्या",
  "What do you need?": "आवश्यक सुविधा",
  "Hall": "हल",
  "Meals": "खाना",
  "Office or organisation": "कार्यालय वा संस्थाको नाम",
  "Send group enquiry": "विवरण पठाउनुहोस्",
  "We have # rooms with shared bathrooms, a hall for your programme and open riverside dining.": "गेस्ट हाउसमा साझा बाथरुमसहितका @वटा कोठा, कार्यक्रमका लागि हल र नदी किनारमा खुला भोजनस्थल छ।",

  // Food
  "Food and drinks menu | Mansarovar Guest House, Chhedagad": "खाना र पेय पदार्थको मेनु | मानसरोवर गेस्ट हाउस, छेडागाड",
  "Khana sets, roti tarkari, momo, chowmein, snacks and drinks, served in an open riverside dining space in Chhedagad, Jajarkot.": "छेडागाड, जाजरकोटको मानसरोवर गेस्ट हाउसमा पाइने परिकार: खाना सेट, रोटी–तरकारी, मोमो, चाउमिन, खाजा, चिया, कफी र चिसो पेय पदार्थ।",
  "Food and drinks": "खाना र पेय पदार्थ",

  // Things to do
  "Things to do in Chhedagad | Mansarovar Guest House": "छेडागाडमा घुमफिर र अनुभव | मानसरोवर गेस्ट हाउस",
  "Campfires, river fishing and swimming beside Mansarovar Guest House in the village of Chhedagad-#, Jajarkot, Karnali Province.": "जाजरकोटको छेडागाड-# मा रहेको मानसरोवर गेस्ट हाउसमा बस्दा साँझ आगो ताप्न, सँगैको नदीमा माछा मार्न र पौडी खेल्न सकिन्छ।",
  "Sunny days by the river, warm evenings around the fire.": "दिउँसो नदी किनारमा, साँझ आगोको वरिपरि।",
  "Campfire Nights": "आगो ताप्दै बिताउने साँझ",
  "Share stories and laughter around a warm fire under the evening sky.": "साँझ परेपछि खुला आकाशमुनि आगो ताप्दै साथीभाइ र परिवारसँग गफिन सकिन्छ।",
  "River Fishing": "नदीमा माछा मार्ने",
  "Spend a relaxed day fishing in the river right beside us.": "गेस्ट हाउससँगैको नदीमा माछा मारेर फुर्सदको समय बिताउन सकिन्छ। जानुअघि नदीको अवस्था र स्थानीय नियम हामीसँग बुझ्नुहोस्।",
  "River Swimming": "नदीमा पौडी खेल्ने",
  "Cool off in the fresh, natural river.": "गर्मीको समयमा नदीमा पौडी खेलेर केही समय बिताउन सकिन्छ। पौडी खेल्नुअघि नदीको बहाव र पानीको अवस्था हामीसँग अवश्य बुझ्नुहोस्।",
  "Short or Long Stays": "छोटो वा लामो बसाइ",
  "Come for a weekend or stay longer. You are always welcome.": "छोटो समयका लागि होस् वा लामो बसाइका लागि, पाहुनालाई स्वागत छ।",
  "Rivers change quickly, especially after rain. Ask us about the water before you swim or fish, and keep children close.": "नदीको बहाव छिट्टै बदलिन्छ, पानी परेपछि त झन् बढी। पौडी खेल्नु वा माछा मार्नुअघि नदीको अवस्था हामीलाई सोध्नुहोस् र बालबालिकालाई सधैँ साथमै राख्नुहोस्।",

  // Booking
  "Book your stay | Mansarovar Guest House": "कोठा बुक गर्नुहोस् | मानसरोवर गेस्ट हाउस",
  "Send a booking request to Mansarovar Guest House in Chhedagad, Jajarkot. We call you to confirm. No online payment.": "छेडागाड, जाजरकोटको मानसरोवर गेस्ट हाउसमा कोठा बुक गर्न अनुरोध पठाउनुहोस्। कोठा खाली भए फोन गरेर बुकिङ पक्का गरिन्छ। अनलाइन भुक्तानी आवश्यक छैन।",
  "We are excited to welcome you. Send your request, and we will check that a room is free and call you to confirm.": "तलको फारम भरेर बुकिङको अनुरोध पठाउनुहोस्। कोठाको उपलब्धता जाँच गरेपछि हामी तपाईंलाई फोन गर्छौँ। बुकिङ स्वीकृत भएको जानकारी पाएपछि मात्र बसाइ पक्का हुन्छ।",
  "One guest fewer": "एक जना घटाउनुहोस्",
  "One more guest": "एक जना थप्नुहोस्",
  "Reason for your visit": "आउनुको उद्देश्य",
  "Holiday or vacation": "घुमघाम वा बिदा",
  "Municipality or office work": "नगरपालिका वा कार्यालयको काम",
  "Seminar or meeting": "सेमिनार वा बैठक",
  "Family or group visit": "पारिवारिक वा सामूहिक भ्रमण",
  "Other": "अन्य",
  "Your details": "तपाईंको विवरण",
  "Full name": "पूरा नाम",
  "Phone number": "सम्पर्क नम्बर",
  "optional": "ऐच्छिक",
  "Notes": "विशेष अनुरोध",
  "optional: arrival time, food, children": "ऐच्छिक; जस्तै: आइपुग्ने समय, खाना वा बालबालिकासम्बन्धी जानकारी",
  "Send booking request": "बुकिङको अनुरोध पठाउनुहोस्",
  "The form needs JavaScript. Please call # to book.": "यो फारम प्रयोग गर्न ब्राउजरमा JavaScript सक्षम हुनुपर्छ। कोठा बुकिङका लागि # मा फोन पनि गर्न सक्नुहुन्छ।",
  "Booking summary": "बुकिङको सारांश",
  "What happens next": "अनुरोध पठाएपछि",
  "You send the request.": "तपाईंको अनुरोध हामीकहाँ आइपुग्छ।",
  "We check that a room is free and call you.": "कोठा उपलब्ध छ कि छैन जाँच गरेर हामी तपाईंलाई फोन गर्छौँ।",
  "Your stay is confirmed. Come and relax!": "फोनमा कुरा गरेर बुकिङ स्वीकृत भएपछि तपाईंको बसाइ पक्का हुन्छ।",
  "One last tap:": "छिटो जवाफ चाहनुहुन्छ?",
  "send your booking to us on WhatsApp, and we can answer you faster.": "यही विवरण WhatsApp मार्फत पनि पठाउन सक्नुहुन्छ।",
  "Send on WhatsApp": "WhatsApp मा पठाउनुहोस्",
  "Save or print": "सेभ वा प्रिन्ट गर्नुहोस्",
  "Check your booking | Mansarovar Guest House": "बुकिङको अवस्था | मानसरोवर गेस्ट हाउस",
  "Check the status of your booking request at Mansarovar Guest House with your reference and phone number.": "बुकिङ नम्बर र फोन नम्बर राखेर मानसरोवर गेस्ट हाउसमा पठाएको बुकिङ अनुरोधको अवस्था हेर्नुहोस्।",
  "Use the reference we gave you and the phone number you booked with.": "अनुरोध पठाउँदा पाएको बुकिङ नम्बर र त्यतिबेला दिएको फोन नम्बर राख्नुहोस्।",
  "Check booking": "अवस्था हेर्नुहोस्",
  "How was your stay?": "बसाइ कस्तो रह्यो?",
  "Your stars": "मूल्याङ्कन",
  "Your name": "तपाईंको नाम",
  "shown with the review": "प्रतिक्रियासँगै देखाइन्छ",
  "Your review": "तपाईंको प्रतिक्रिया",
  "Send review": "प्रतिक्रिया पठाउनुहोस्",

  // Contact
  "Contact and directions | Mansarovar Guest House": "सम्पर्क र ठेगाना | मानसरोवर गेस्ट हाउस",
  "Call #, send a WhatsApp message or find Mansarovar Guest House in Chhedagad-#, Managhat, Jajarkot, Nepal.": "मानसरोवर गेस्ट हाउसको सम्पर्क नम्बर # र ठेगाना छेडागाड, जाजरकोट। कोठाको उपलब्धता र मूल्यबारे जानकारी लिन फोन वा WhatsApp गर्न सकिन्छ।",
  "Contact and directions": "सम्पर्क र ठेगाना",
  "Namaste! We are happy to help. Call or WhatsApp us for the quickest reply.": "कोठाको उपलब्धता र मूल्यबारे जानकारी लिन हामीलाई सम्पर्क गर्नुहोस्। छिटो जवाफ चाहनुहुन्छ भने फोन वा WhatsApp गर्नुहोस्।",
  "and": "र",
  "Address": "ठेगाना",
  "Directions": "नक्सा",
  ". If you are not sure of the way, call us and we will guide you.": "। यहाँसम्म आइपुग्ने बाटोबारे अन्योल भए हामीलाई फोन गर्नुहोस्, हामी बाटो बताइदिनेछौँ।",
  "Send a message": "जिज्ञासा वा सुझाव",
  "Subject": "विषय",
  "Message": "सन्देश",
  "Send message": "सन्देश पठाउनुहोस्",
  "News and offers": "सूचना र छुट",
  "We write only when there is a festival, an event or a seasonal discount.": "चाडपर्व, विशेष कार्यक्रम वा मौसमी छुटसम्बन्धी जानकारी दिनुपर्दा मात्र इमेल पठाउँछौँ।",
  "Subscribe": "इमेलमा सूचना पाउनुहोस्",

  // Questions
  "Questions and answers | Mansarovar Guest House": "प्रश्नोत्तर | मानसरोवर गेस्ट हाउस",
  "Answers about booking, rooms, prices, Wi-Fi, meals and meetings at Mansarovar Guest House in Chhedagad, Jajarkot.": "छेडागाड, जाजरकोटको मानसरोवर गेस्ट हाउसमा कोठा, मूल्य, बुकिङ, खाना, Wi-Fi र बैठकको व्यवस्थाबारे पाहुनाले धेरै सोध्ने प्रश्न र जवाफ।",
  "Questions and answers": "प्रश्नोत्तर",
  "Is my booking confirmed as soon as I send the form?": "फारम पठाएपछि बुकिङ पक्का हुन्छ?",
  "No. The form sends us a request. We check that a room is free and call you on the number you give. Your stay is confirmed only when we tell you so.": "हुँदैन। फारमबाट बुकिङको अनुरोध मात्र आउँछ। हामीले कोठाको उपलब्धता जाँच गरेर बुकिङ स्वीकृत भएको जानकारी दिएपछि मात्र तपाईंको बसाइ पक्का हुन्छ।",
  "How many rooms do you have?": "गेस्ट हाउसमा कतिवटा कोठा छन्?",
  "We have # rooms. They use shared bathrooms, which we keep clean.": "गेस्ट हाउसमा @वटा कोठा छन्। बाथरुम साझा प्रयोगका हुन् र नियमित रूपमा सफा राखिन्छन्।",
  "How much does a room cost?": "एक रातको कति पर्छ?",
  "Please call or send a WhatsApp message to # for the current rate. We will tell you the price before you confirm.": "हालको मूल्य बुझ्न # मा फोन वा WhatsApp गर्नुहोस्। बुकिङ पक्का गर्नुअघि नै मूल्य बताइन्छ।",
  "Do I have to pay online?": "अनलाइन भुक्तानी गर्नुपर्छ?",
  "No. This website never asks for card or bank details.": "पर्दैन। यो वेबसाइटले कार्ड वा बैंकको विवरण कहिल्यै माग्दैन।",
  "Is there Wi-Fi?": "Wi-Fi पाइन्छ?",
  "Yes. Guests can use our Wi-Fi, and the property has CCTV security.": "पाइन्छ। पाहुनाले Wi-Fi प्रयोग गर्न सक्नुहुन्छ। परिसरमा सीसीटीभी निगरानी पनि छ।",
  "Can I eat at the guest house?": "खाना गेस्ट हाउसमै पाइन्छ?",
  "Yes. We serve khana sets, roti tarkari, snacks, momo, chowmein, fried rice, and hot and cold drinks.": "पाइन्छ। यहाँ खाना सेट, रोटी–तरकारी, खाजा, मोमो, चाउमिन, फ्राइड राइस, चिया, कफी तथा चिसो पेय पदार्थ उपलब्ध छन्।",
  "Can you host a meeting or training?": "बैठक वा तालिम गर्न मिल्छ?",
  "Yes. We have a hall for meetings, trainings and gatherings. Call us with your date and the number of people.": "मिल्छ। बैठक, तालिम तथा सामूहिक कार्यक्रमका लागि हल छ। मिति र सहभागीको सङ्ख्या बताएर फोन गर्नुहोस्।",
  "How do I change or cancel a request?": "पठाइसकेको बुकिङ अनुरोध परिवर्तन वा रद्द गर्न के गर्ने?",
  "Call us or send a WhatsApp message with your booking reference. Please tell us as early as you can.": "आफ्नो बुकिङ नम्बर उल्लेख गरेर फोन वा WhatsApp मार्फत हामीलाई सम्पर्क गर्नुहोस्। सकेसम्म चाँडो जानकारी दिनुहोस्।",

  // Privacy
  "Privacy policy | Mansarovar Guest House": "गोपनीयता नीति | मानसरोवर गेस्ट हाउस",
  "What personal information Mansarovar Guest House collects through this website and how it is used.": "मानसरोवर गेस्ट हाउसले यो वेबसाइटबाट कस्तो व्यक्तिगत विवरण लिन्छ र त्यसको प्रयोग कसरी गर्छ भन्ने जानकारी।",
  "Privacy policy": "गोपनीयता नीति",
  "What we collect through this website, and why.": "यस वेबसाइटमार्फत कुन-कुन व्यक्तिगत विवरण सङ्कलन गरिन्छ र ती किन प्रयोग गरिन्छ भन्ने जानकारी।",
  "What we collect": "सङ्कलन गरिने विवरण",
  "When you request a booking: your name, phone number, dates, number of guests and rooms, reason for your visit, and your email and notes if you add them. When you send a message or a group enquiry, or subscribe: the details you type into that form.": "बुकिङ अनुरोध पठाउँदा नाम, फोन नम्बर, आगमन तथा प्रस्थान मिति, पाहुना र कोठाको सङ्ख्या तथा आउनुको उद्देश्य सङ्कलन गरिन्छ। इमेल र विशेष अनुरोध लेख्नुभएको भए ती पनि सङ्कलन गरिन्छन्। सन्देश वा कार्यक्रमको विवरण पठाउँदा, वा इमेलमा सूचना पाउन नाम दर्ता गर्दा सम्बन्धित फारममा भरिएको विवरण मात्र सङ्कलन गरिन्छ।",
  "How we use it": "विवरणको प्रयोग",
  "We use it to answer you, arrange your stay and keep a record of bookings. If you subscribe, we use your email to send news and offers. We do not sell your information.": "यी विवरण सोधपुछको जवाफ दिन, बसाइको व्यवस्था मिलाउन र बुकिङसम्बन्धी अभिलेख राख्न प्रयोग गरिन्छन्। इमेलमा सूचना पाउन नाम दर्ता गर्नेलाई सूचना र छुटको जानकारी पठाइन्छ। हामी कसैको विवरण बेच्दैनौँ।",
  "Where it is kept": "विवरण कहाँ राखिन्छ",
  "Records are stored in a password-protected online database that only guest house staff and the people who maintain this website can open. Companies that host the website, the database and our email alerts process the information for us.": "यी विवरण पासवर्डद्वारा सुरक्षित गरिएको अनलाइन डाटाबेसमा राखिन्छन्। गेस्ट हाउसका कर्मचारी र वेबसाइट सम्हाल्ने व्यक्तिले मात्र ती विवरण हेर्न सक्छन्। वेबसाइट, डाटाबेस र इमेल सेवा उपलब्ध गराउने कम्पनीहरूले हाम्रा तर्फबाट यी विवरण प्रशोधन गर्छन्।",
  "The chat helper": "एआई च्याट सहायक",
  "Questions you type in the chat window may be answered by Google Gemini, an AI service. We remove phone numbers and email addresses first, and we do not save the chat. Google may keep and review the messages to improve its products, so please do not type private details. If you are in Europe, your messages are not sent to Google.": "च्याटमार्फत सोधिएका प्रश्नको जवाफ दिन Google को एआई सेवा Gemini प्रयोग हुन सक्छ। प्रश्न पठाउनुअघि फोन नम्बर र इमेल ठेगाना हटाइन्छ। हामी च्याटको अभिलेख राख्दैनौँ। तर Google ले आफ्ना सेवा सुधार्ने उद्देश्यले सन्देश राख्न र समीक्षा गर्न सक्छ, त्यसैले च्याटमा निजी विवरण नलेख्नुहोस्। युरोपबाट सोधिएका प्रश्न Google लाई पठाइँदैनन्।",
  "Reviews": "पाहुनाका प्रतिक्रियाहरू",
  "If you write a review after your stay, we show your stars, your words, the name you typed and the month of your stay on this website. Ask us at any time to remove it.": "बसाइ पूरा भएपछि पाहुनाले लेखेको प्रतिक्रियासँगै उहाँले दिएको नाम, मूल्याङ्कन र बसाइ भएको महिना वेबसाइटमा देखाइन्छ। आफ्नो प्रतिक्रिया हटाउन चाहनुहुन्छ भने जुनसुकै बेला हामीलाई भन्न सक्नुहुन्छ।",
  "On your device": "तपाईंको फोन वा कम्प्युटरमा रहने विवरण",
  "While you fill in the booking form, your browser keeps a temporary copy so you do not lose it if the connection drops. It is removed when the request is sent or you close the tab. If you choose dark or light mode, your browser remembers it. This website has no advertising or tracking cookies.": "बुकिङ फारम भर्दाभर्दै इन्टरनेट गए पनि विवरण नहराओस् भनेर ब्राउजरले त्यसको अस्थायी प्रति राख्छ। अनुरोध पठाएपछि वा ट्याब बन्द गरेपछि त्यो हट्छ। छानिएको डार्क वा लाइट मोड पनि ब्राउजरले सम्झिन्छ। यो वेबसाइटले विज्ञापन वा गतिविधि पछ्याउने कुकी प्रयोग गर्दैन।",
  "How long we keep it": "कति समयसम्म राखिन्छ",
  "We keep booking records for as long as we need them to run the guest house and meet our tax and legal duties. We delete messages when they are no longer needed.": "गेस्ट हाउस सञ्चालन गर्न तथा कर र कानुनी दायित्व पूरा गर्न आवश्यक रहेसम्म बुकिङको अभिलेख राखिन्छ। प्राप्त सन्देश आवश्यक नरहेपछि मेटाइन्छन्।",
  "Seeing or removing your details": "आफ्नो विवरण हेर्ने वा हटाउने",
  "Call or message us on # to see, correct or delete your information, or to stop our emails.": "आफ्नो विवरण हेर्न, सच्याउन वा मेटाउन, वा इमेल सूचना बन्द गर्न # मा फोन वा सन्देश गर्नुहोस्।",

  // Terms
  "Terms and conditions | Mansarovar Guest House": "नियम तथा सर्तहरू | मानसरोवर गेस्ट हाउस",
  "Terms for using this website and sending a booking request to Mansarovar Guest House.": "मानसरोवर गेस्ट हाउसको वेबसाइट प्रयोग गर्दा र बुकिङ अनुरोध पठाउँदा लागू हुने नियम तथा सर्त।",
  "Terms and conditions": "नियम तथा सर्तहरू",
  "Simple terms for this website and for booking requests.": "यो वेबसाइट प्रयोग गर्दा तथा बुकिङ अनुरोध पठाउँदा लागू हुने नियम र सर्तहरू।",
  "Booking requests": "बुकिङ अनुरोध",
  "The booking form sends a request. It is not a confirmed reservation. Your stay is confirmed only after we contact you and accept it.": "फारम पठाउनु भनेको बुकिङका लागि अनुरोध गर्नु हो, बुकिङ पक्का हुनु होइन। हामीले सम्पर्क गरी अनुरोध स्वीकृत भएको जानकारी दिएपछि मात्र बुकिङ पक्का हुन्छ।",
  "Prices": "मूल्य",
  "Prices on this website can change. The price that applies is the one we confirm with you.": "वेबसाइटमा राखिएको मूल्य परिवर्तन हुन सक्छ। बुकिङ पक्का गर्दा जानकारी गराइएको मूल्य नै लागू हुन्छ।",
  "Payment": "भुक्तानी",
  "We do not take payment through this website, and we never ask for card or bank details in a form here.": "यो वेबसाइटबाट भुक्तानी लिइँदैन। यहाँका कुनै पनि फारममा कार्ड वा बैंकको विवरण मागिँदैन।",
  "Changes and cancellation": "परिवर्तन र रद्द",
  "If your plans change, call or message us as early as you can with your booking reference. Ask us about any cancellation terms when we confirm your stay.": "आगमनको योजना परिवर्तन भएमा आफ्नो बुकिङ नम्बर उल्लेख गरी सकेसम्म चाँडो हामीलाई जानकारी दिनुहोस्। रद्द गर्दा लागू हुने सर्तबारे बुकिङ पक्का गर्ने बेलामै सोध्न सक्नुहुन्छ।",
  "Complaints": "गुनासो",
  "Law": "लागू हुने कानुन",
  "These terms follow the laws of Nepal.": "यी नियम तथा सर्तहरूमा नेपालको प्रचलित कानुन लागू हुनेछ।",
  "Please give a correct name and a phone number we can reach. We may not be able to hold a room if we cannot contact you.": "सही नाम र सम्पर्क हुने फोन नम्बर दिनुहोस्। सम्पर्क हुन नसके कोठा राखिदिन नसकिने हुन सक्छ।",

  // Business details and lost page
  "Business details and complaints | Mansarovar Guest House": "व्यवसायको विवरण र गुनासो | मानसरोवर गेस्ट हाउस",
  "Who runs Mansarovar Guest House, how to reach us, and how to make a complaint.": "मानसरोवर गेस्ट हाउसका सञ्चालक, सम्पर्क ठेगाना र गुनासो गर्ने तरिकाबारे जानकारी।",
  "Who we are, and how to tell us if something is not right.": "गेस्ट हाउसको आधिकारिक विवरण र गुनासो गर्ने तरिका।",
  "Business": "व्यवसाय",
  "Proprietor": "सञ्चालक",
  "Registration": "दर्ता नम्बर",
  "PAN": "प्यान नम्बर",
  "Page not found | Mansarovar Guest House": "पृष्ठ भेटिएन | मानसरोवर गेस्ट हाउस",
  "This page does not exist.": "खोज्नुभएको पृष्ठ यो वेबसाइटमा छैन।",
  "Page not found": "पृष्ठ भेटिएन",
  "We could not find that page": "खोज्नुभएको पृष्ठ भेटिएन",

  "© # Mansarovar Guest House": "© # मानसरोवर गेस्ट हाउस",

  // For search engines
  "Riverside dining": "नदी किनारको भोजनस्थल",
  "Seminar hall": "सेमिनार हल",
  "Shop": "परिसरमै पसल",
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
