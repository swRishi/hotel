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
    [`Nepali meals, snacks, and hot and cold drinks, served indoors or outdoors with a river view. Call ${phone} for current prices.`, `यहाँ तयार गरिने खाना, तातो चिया र कफीको स्वाद लिनुहोस्। आजको मूल्य बुझ्न ${phone} मा फोन गर्नुहोस्।`],
    [`Call ${phones(" or ")} with your date and the number of participants. We can also arrange rooms and meals for your group.`, `मिति र सहभागीको सङ्ख्या बताएर ${phones(" वा ")} मा फोन गर्नुहोस्। समूहका लागि कोठा र खानाको व्यवस्था पनि मिलाउन सकिन्छ।`],
    ['No payment is required now. By sending this request, you agree to our <a href="/terms/">terms and conditions</a> and <a href="/privacy/">privacy policy</a>.', 'अहिले नै भुक्तानी गर्नुपर्दैन। अनुरोध पठाउँदा तपाईं <a href="/terms/">नियम तथा सर्तहरू</a> र <a href="/privacy/">गोपनीयता नीति</a>सँग सहमत हुनुहुन्छ।'],
    [`Would you prefer to speak to us? Call ${phones(" or ")}, or <a `, `फोनमै कुरा गर्न चाहनुहुन्छ भने ${phones(" वा ")} मा फोन गर्नुहोस्, वा <a `],
    ['>send a WhatsApp message</a>.', '>WhatsApp मा सन्देश पठाउनुहोस्</a>।'],
    ['Have you already sent a request? <a href="/booking/status/">Check your booking</a>.', 'अनुरोध पठाइसक्नुभएको छ? <a href="/booking/status/">बुकिङको अवस्था हेर्नुहोस्</a>।'],
    [`Can’t find the answer you need? Call us on ${phone}.`, `यहाँ आफ्नो प्रश्नको उत्तर भेट्नुभएन? ${phone} मा फोन गरेर सोध्नुहोस्।`],
    ['See <a href="/business/">Business details</a> for how to make a complaint or contact the proprietor.', 'गुनासो गर्ने र सञ्चालकलाई सम्पर्क गर्ने तरिका ‘<a href="/business/">व्यवसायको विवरण</a>’ पृष्ठमा दिइएको छ।'],
    [`You can also call us or email ${mail} with your booking reference. The proprietor reads every complaint.`, `बुकिङ नम्बर उल्लेख गरेर फोन गर्न वा ${mail} मा इमेल लेख्न सक्नुहुन्छ। हरेक गुनासो सञ्चालक आफैँले पढ्नुहुन्छ।`],
    ["If you have a problem during your stay, please tell us and we will try to resolve it. ", "बसाइका क्रममा कुनै समस्या वा असन्तुष्टि भए हामीलाई भन्नुहोस्। हामी समाधान गर्ने प्रयास गर्नेछौँ। "],
    ['The link may be out of date. Please return to the <a href="/">home page</a> or <a href="/contact/">contact us</a>.', 'यो लिङ्क पुरानो भएको हुन सक्छ। <a href="/">गृहपृष्ठ</a>मा फर्कनुहोस् वा <a href="/contact/">हामीलाई सम्पर्क गर्नुहोस्</a>।'],
    // The answer below needs both phone numbers
    [`Contact Mansarovar Guest House in Managhat, Chhedagad-12, Jajarkot, Nepal. Call ${site.phones[0]} or send a WhatsApp message.`, `मानसरोवर गेस्ट हाउसको सम्पर्क नम्बर ${site.phones[0]} र ${site.phones[1]} हो। ठेगाना छेडागाड, जाजरकोट हो। कोठाको उपलब्धता र मूल्य बुझ्न फोन वा WhatsApp गर्न सक्नुहुन्छ।`],
    [`<dt>Contact</dt><dd>${phones(" and ")}<br>${mail}`, `<dt>सम्पर्क</dt><dd>फोन: ${phones(", ")}<br>इमेल: ${mail}`],
    [">View on Google Maps</a>. If", ">Google Maps मा स्थान हेर्नुहोस्</a>. If"],
    // One sentence, with the name of the field in the middle of it
    ["<span>Your name <small>will be shown with your review</small></span>", "<span><small>प्रतिक्रियासँगै</small> तपाईंको नाम <small>पनि देखाइनेछ।</small></span>"],
    // While there is no saved price, the row reads as one sentence. main.js puts the normal label back.
    ['Room rate per night <span data-room-price><span class="price">Contact us<', '<span data-rate-label>प्रतिरातको कोठा भाडा बुझ्न</span> <span data-room-price><span class="price">सम्पर्क गर्नुहोस्<'],
    ["<span>Check-in</span>", "<span>आगमन मिति <small>(अङ्ग्रेजी मिति/ई.सं.)</small></span>"],
    ["<span>Start date</span>", "<span>सुरु हुने मिति <small>(अङ्ग्रेजी मिति/ई.सं.)</small></span>"],
    ['This is an enquiry, not a confirmed booking. We will call you to discuss dates, availability and the price. See our <a href="/privacy/">privacy policy</a>.', 'यो फारम कार्यक्रमबारे प्रारम्भिक जानकारी लिनका लागि मात्र हो। यसबाट बुकिङ पक्का हुँदैन। मिति, कोठाको उपलब्धता र मूल्यबारे हामी फोनमा कुरा गर्नेछौँ। तपाईंले दिनुभएको विवरण कसरी प्रयोग हुन्छ भन्ने जानकारी <a href="/privacy/">गोपनीयता नीति</a>मा छ।'],
    // A page heading can say more than the short menu label
    ["<h1>Things to do</h1>", "<h1>छेडागाडमा घुमफिर र अनुभव</h1>"],
    [`<strong>${site.years}+</strong> <span>years in service</span>`, `<strong>${digits(site.years)}</strong> <span>वर्षभन्दा बढी समयदेखि पाहुनाको सेवामा</span>`],
    ["<span>Email", "<span>इमेल ठेगाना"],
    // The same English words are also the text for a missing price
    ['chat-float" type="button" hidden>Ask us<', 'chat-float" type="button" hidden>प्रश्न सोध्नुहोस्<'],
    [">Ask us</button>", ">सोध्नुहोस्</button>"],
    ["<span>Rooms</span><select", "<span>कोठाको सङ्ख्या</span><select"],
    ["<span>Check-out</span>", "<span>प्रस्थान मिति <small>(अङ्ग्रेजी मिति/ई.सं.)</small></span>"],
  ];
};

const TEXT = {
  ...WORDS,
  "Mansarovar Guest House": "मानसरोवर गेस्ट हाउस",
  "Managhat, Chhedagad-#, Jajarkot, Karnali Province, Nepal": "छेडागाड-#, जाजरकोट, कर्णाली प्रदेश, नेपाल",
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
  "Contact us": "सम्पर्क गर्नुहोस्",
  "Email": "इमेल",
  "Explore": "थप जानकारी",
  "Your stay": "बसाइको विवरण",
  "Book your stay": "कोठा बुक गर्नुहोस्",
  "Check your booking": "बुकिङको अवस्था हेर्नुहोस्",
  "FAQ": "प्रश्नोत्तर",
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
  "This AI assistant is for adults. Its answers may contain mistakes. Please do not share private information.": "यो एआई सहायक वयस्क प्रयोगकर्ताका लागि हो। यसका जवाफ गलत हुन सक्छन्। कृपया निजी विवरण नलेख्नुहोस्।",
  "Breadcrumb": "तपाईं यहाँ हुनुहुन्छ",
  "Home": "गृहपृष्ठ",
  "WhatsApp us": "WhatsApp मा सम्पर्क गर्नुहोस्",
  "Website": "वेबसाइट",
  "View on Google Maps": "Google Maps मा हेर्नुहोस्",
  "Would you like to book a room?": "कोठा बुक गर्न चाहनुहुन्छ?",
  "Send us your dates. We will check availability and call you. No online payment is required.": "आगमन र प्रस्थान मिति पठाउनुहोस्। कोठा उपलब्ध छ कि छैन जाँच गरेर हामी तपाईंलाई फोन गर्नेछौँ। अनलाइन भुक्तानी गर्नुपर्दैन।",
  "Mansarovar Guest House, a two-storey yellow building with red timber posts, a balcony and its Nepali signboard, with forested hills behind": "रातो काठका खम्बा र बार्दली भएको मानसरोवर गेस्ट हाउसको दुईतले पहेँलो भवन। अगाडि साइनबोर्ड र पछाडि जङ्गलले ढाकेका डाँडा देखिन्छन्।",
  "The village seen from the hillside above, with houses among green terraced fields beside a river": "डाँडाबाट देखिएको छेडागाडको गाउँ, नदी किनार र हरिया गरा खेतबीचका घरहरू।",

  // Home
  "Mansarovar Guest House | A peaceful stay near the river in Chhedagad, Jajarkot": "मानसरोवर गेस्ट हाउस | छेडागाड, जाजरकोटमा नदी नजिकैको बसाइ",
  "A peaceful guest house near the river in Managhat, Chhedagad-#, Jajarkot, with five rooms, Nepali meals, Wi-Fi and a seminar hall. Send your booking request online.": "जाजरकोटको छेडागाड-# मा नदी नजिकै रहेको गेस्ट हाउस। यहाँ पाँचवटा कोठा, नेपाली खाना, Wi-Fi र सेमिनार हल उपलब्ध छन्। कोठाका लागि अनलाइन बुकिङ अनुरोध पठाउन सकिन्छ।",
  "A peaceful stay near the river in Chhedagad": "छेडागाडको प्राकृतिक परिवेशमा आत्मीय आतिथ्य",
  "Rest among green hills, enjoy freshly cooked Nepali meals and experience warm local hospitality.": "नदीको कलकल आवाज, वरिपरिका हरिया डाँडा र शान्त वातावरणले यहाँको बसाइलाई अझ रमाइलो बनाउँछन्। यात्राको थकान मेटाउन, स्थानीय परिकारको स्वाद लिन र प्रकृतिको नजिक केही समय बिताउन मानसरोवर गेस्ट हाउसमा स्वागत छ।",
  "Welcome to Mansarovar Guest House": "मानसरोवर गेस्ट हाउसको परिचय",
  "Mansarovar Guest House is in Managhat, Chhedagad-#, Jajarkot, close to the river and surrounded by hills. We offer comfortable rooms, delicious food and a warm Nepali welcome.": "मानसरोवर गेस्ट हाउस जाजरकोटको छेडागाड-# मा, डाँडाले घेरिएको ठाउँमा नदी नजिकै छ। यहाँ बस्नका लागि आरामदायी कोठा र स्वादिला खानाको व्यवस्था छ।",
  "Whether you are travelling with family, visiting for work or simply taking a break, you are most welcome here.": "परिवारसँग घुम्न आउनुभएको होस्, कामले आउनुभएको होस् वा यात्राका क्रममा केही समय आराम गर्न चाहनुभएको होस्, मानसरोवरमा तपाईंलाई आत्मीय स्वागत छ।",
  "For more than # years, we have had the pleasure of welcoming guests to Chhedagad.": "हामी # वर्षभन्दा बढी समयदेखि यहाँ आउने पाहुनाको सेवा गर्दै आएका छौँ।",
  "Mansarovar Guest House has been open for more than # years. We do our best to give every guest a warm welcome.": "मानसरोवर गेस्ट हाउस # वर्षभन्दा बढी समयदेखि सञ्चालनमा छ। हामी यहाँ आउने हरेक पाहुनालाई आत्मीय स्वागत गर्ने प्रयास गर्छौँ।",
  "More about us": "हाम्रो बारे थप जान्नुहोस्",
  "Comfortable rooms": "आरामदायी कोठामा बस्नुहोस्",
  "We have # rooms for families, friends and solo travellers. Bathrooms are shared and cleaned regularly.": "यहाँ परिवार, साथीभाइ वा एक्लै यात्रा गर्ने पाहुनाका लागि @वटा कोठा छन्। बाथरुम साझा प्रयोगका हुन् र नियमित रूपमा सफा गरिन्छन्।",
  "Clean shared bathrooms": "साझा प्रयोगका सफा बाथरुमहरू",
  "Wi-Fi access": "Wi-Fi सुविधा",
  "CCTV security": "परिसरमा सीसीटीभी निगरानी",
  "Peaceful surroundings": "शान्त वातावरण",
  "View room details": "कोठाको विवरण हेर्नुहोस्",
  "Fresh meals with a river view": "नदीको मनोरम दृश्यसँगै स्वादिलो खाना",
  "Dine in our indoor hall, or sit outside and enjoy the view of the river. Choose a vegetarian, chicken, fish or egg khana set (a traditional Nepali meal), or something lighter, such as momo or chowmein.": "भित्र भोजन कक्ष छ। बाहिर बसेर नदीको मनोरम दृश्य हेर्दै खाना खाने सुविधा पनि छ। यहाँ शाकाहारी, कुखुराको मासु, माछा वा अण्डासहितका खाना सेट रोज्न सकिन्छ। हल्का खाजाका लागि मोमो र चाउमिन पनि पाइन्छ।",
  "View the food menu": "खानाको मेनु हेर्नुहोस्",
  "Discover Chhedagad": "छेडागाडको परिवेश",
  "Green terraced fields, a flowing river and hills on every side.": "हरिया गरा खेत, बगिरहेको नदी र चारैतिर डाँडा।",
  "See things to do": "यहाँ गर्न सकिने घुमफिर र गतिविधिबारे थप जान्नुहोस्।",
  "Facilities for a comfortable stay": "बसाइ सहज बनाउने सुविधाहरू",
  "View all facilities": "सबै सुविधाहरू हेर्नुहोस्",
  "What our guests say": "पाहुनाका प्रतिक्रिया",
  "Only guests who have completed a stay with us can write a review.": "यहाँ बसेर गइसकेका पाहुनाले मात्र प्रतिक्रिया लेख्न पाउँछन्।",
  "Where to find us": "गेस्ट हाउसको स्थान",
  "View all questions": "अरू प्रश्नोत्तर हेर्नुहोस्",

  // About
  "About us | Mansarovar Guest House, Jajarkot": "हाम्रो बारे | मानसरोवर गेस्ट हाउस, जाजरकोट",
  "About Mansarovar Guest House, a peaceful place to stay near the river in Managhat, Chhedagad-#, Jajarkot, Karnali Province, Nepal.": "कर्णाली प्रदेशको जाजरकोट, छेडागाड-# मा नदी नजिकै रहेको मानसरोवर गेस्ट हाउसका सेवा, सुविधा र परिचयबारे जानकारी।",
  "About us": "हाम्रो बारे",
  "A peaceful place to stay near the river, in the natural surroundings of Chhedagad.": "छेडागाडको प्राकृतिक परिवेशमा नदी नजिकैको शान्त बसाइ।",
  "Looking after our guests": "पाहुनाको सेवामा",
  "Some guests come for office work and others for a family trip. Some attend a training session or meeting, while others come for a few quiet days near the river. We want every stay to be comfortable.": "कोही कार्यालयको कामले आउनुहुन्छ, कोही परिवारसँग घुम्न। कोही तालिम वा बैठकमा सहभागी हुन आउनुहुन्छ भने कोही नदी नजिकै केही दिन आराम गर्न। सबैको बसाइ सहज बनाउन हामी ध्यान दिन्छौँ।",
  "We have # rooms and cook Nepali meals on site. Everyday essentials are available at our own shop.": "गेस्ट हाउसमा @वटा कोठा छन्। नेपाली परिकार यहीँ पकाइन्छन्। दैनिक आवश्यक सामान परिसरकै पसलमा पाइन्छ।",
  "When we receive your booking request, we will call you about availability and the price. Your booking is confirmed only after that.": "बुकिङको अनुरोध आएपछि हामी आफैँ फोन गरेर कोठा उपलब्ध छ कि छैन र मूल्य कति हो भन्ने जानकारी दिन्छौँ। त्यसपछि मात्र बुकिङ पक्का हुन्छ।",

  // Rooms
  "Rooms | Mansarovar Guest House, Chhedagad": "कोठा | मानसरोवर गेस्ट हाउस, छेडागाड",
  "Five comfortable rooms with clean shared bathrooms, Wi-Fi and CCTV security in Chhedagad-#, Jajarkot. Send a booking request online.": "जाजरकोटको छेडागाड-# मा बस्ने ठाउँ खोज्दै हुनुहुन्छ? मानसरोवर गेस्ट हाउसमा पाँचवटा आरामदायी कोठा, साझा बाथरुम र Wi-Fi सुविधा छन्।",
  "We have # comfortable rooms for families, friends and solo travellers.": "परिवार, साथीभाइ वा एक्लै यात्रा गर्ने पाहुनाका लागि यहाँ @वटा आरामदायी कोठा छन्।",
  "Included with your stay": "कोठामा उपलब्ध सुविधाहरू",
  "We will tell you the price before your booking is confirmed.": "बुकिङ पक्का गर्नुअघि नै हामी तपाईंलाई मूल्य जानकारी गराउँछौँ।",
  "Request a room": "कोठाका लागि अनुरोध गर्नुहोस्",
  "Good to know": "ध्यान दिनुपर्ने कुरा",
  "Bathrooms are shared by all guests and are cleaned regularly.": "सबै कोठाका पाहुनाले बाथरुम साझा रूपमा प्रयोग गर्नुहुन्छ। बाथरुम नियमित रूपमा सफा राखिन्छन्।",
  "Travelling as a group? You can request all # rooms in one booking.": "समूहमा आउने पाहुनाले एउटै फारमबाट @वटै कोठाका लागि अनुरोध पठाउन सक्नुहुन्छ।",
  "If you are travelling with young children or older guests, or expect to arrive late, please mention it under special requests so that we can prepare for you.": "तपाईंसँग साना बालबालिका वा ज्येष्ठ नागरिक हुनुहुन्छ, वा तपाईं ढिलो आइपुग्ने योजनामा हुनुहुन्छ भने कृपया विशेष अनुरोधमा उल्लेख गर्नुहोस्। हामी त्यसैअनुसार तयारी गर्नेछौँ।",

  // Facilities
  "Facilities | Mansarovar Guest House, Jajarkot": "सुविधाहरू | मानसरोवर गेस्ट हाउस, जाजरकोट",
  "Indoor and outdoor dining, seminar hall, Wi-Fi, CCTV security and an on-site shop at Mansarovar Guest House in Chhedagad, Jajarkot.": "छेडागाड, जाजरकोटस्थित मानसरोवर गेस्ट हाउसका सुविधामा भित्री र बाहिरी भोजनस्थल, सेमिनार हल, Wi-Fi, सीसीटीभी निगरानी र परिसरमै रहेको पसल पर्छन्।",
  "A range of facilities to make your stay comfortable.": "पाहुनाको बसाइ सहज बनाउन यहाँ विभिन्न सुविधा उपलब्ध छन्।",
  "Five Comfortable Rooms": "पाँचवटा आरामदायी कोठा",
  "Comfortable rooms for families, groups and solo travellers. Bathrooms are shared.": "परिवार, समूह वा एक्लै यात्रा गर्ने पाहुनाका लागि आरामदायी कोठा उपलब्ध छन्। यहाँका बाथरुम साझा प्रयोगका हुन्।",
  "Indoor and Outdoor Dining": "भित्री र बाहिरी भोजनस्थल",
  "Dine in our indoor hall, or sit outside and enjoy the river view with your meal.": "भित्र भोजन कक्ष छ। बाहिर बसेर नदीको मनोरम दृश्य हेर्दै खाना खाने सुविधा पनि छ।",
  "Seminar Hall": "सेमिनार हल",
  "A hall for meetings, training sessions and group events.": "बैठक, तालिम र सामूहिक कार्यक्रमका लागि हल उपलब्ध छ।",
  "Wi-Fi and CCTV": "Wi-Fi र सीसीटीभी",
  "Wi-Fi is available for guests, and the premises have CCTV security.": "यहाँ Wi-Fi उपलब्ध छ। गेस्ट हाउस परिसरमा सीसीटीभी निगरानीको व्यवस्था छ।",
  "On-site Shop": "परिसरमै पसल",
  "Everyday essentials are available at the guest house's own shop.": "दैनिक उपभोगका सामान गेस्ट हाउसकै पसलमा किन्न पाइन्छ।",
  "Central Location": "नगरपालिकाको केन्द्रमा",
  "We are in the centre of the municipality, which is convenient for guests visiting on official work.": "गेस्ट हाउस नगरपालिकाको केन्द्रमा भएकाले कार्यालयसम्बन्धी कामले आउने पाहुनालाई पनि सहज हुन्छ।",
  "Planning a meeting or training session?": "बैठक वा तालिमको तयारीमा हुनुहुन्छ?",
  "Send us a message": "हामीलाई सन्देश पठाउनुहोस्",

  "Send a group enquiry": "समूह वा कार्यक्रमबारे जानकारी लिनुहोस्",

  // Groups
  "Groups, seminars and training | Mansarovar Guest House, Jajarkot": "समूह, सेमिनार र तालिम | मानसरोवर गेस्ट हाउस, जाजरकोट",
  "Plan a seminar, training session, meeting or group stay in Chhedagad, Jajarkot, with a hall, rooms and meals in one place. Send your enquiry online.": "छेडागाड, जाजरकोटमा सेमिनार, तालिम, बैठक वा सामूहिक बसाइका लागि हल, कोठा र खानाको व्यवस्था एउटै ठाउँमा छ। कार्यक्रमको विवरण अनलाइन पठाउन सकिन्छ।",
  "Groups and seminars": "समूह तथा सेमिनार",
  "We have a hall, rooms and meals, all in one place. Send us the details of your event and we will call you to discuss it.": "हल, कोठा र खानाको व्यवस्था एउटै परिसरमा छ। कार्यक्रमको विवरण पठाउनुहोस्। थप जानकारीका लागि हामी तपाईंलाई फोन गर्नेछौँ।",
  "Event details": "कार्यक्रमको विवरण",
  "Type of event": "कार्यक्रमको प्रकार",
  "Training": "तालिम",
  "Number of days": "दिनको सङ्ख्या",
  "Number of participants": "सहभागीको सङ्ख्या",
  "What do you need?": "आवश्यक सुविधा",
  "Hall": "हल",
  "Meals": "खाना",
  "Name of organisation": "कार्यालय वा संस्थाको नाम",
  "Send group enquiry": "विवरण पठाउनुहोस्",
  "We have # rooms with shared bathrooms, a hall for your event, and indoor and outdoor dining areas.": "गेस्ट हाउसमा साझा बाथरुमसहितका @वटा कोठा, कार्यक्रमका लागि हल तथा भित्री र बाहिरी भोजनस्थल छन्।",

  // Food
  "Food and drinks menu | Mansarovar Guest House, Chhedagad": "खाना र पेय पदार्थको मेनु | मानसरोवर गेस्ट हाउस, छेडागाड",
  "Khana sets, roti with curry, momo, chowmein, snacks and drinks, served indoors or outdoors with a river view in Chhedagad, Jajarkot.": "छेडागाड, जाजरकोटस्थित मानसरोवर गेस्ट हाउसमा खाना सेट, रोटी–तरकारी, मोमो, चाउमिन, खाजा, चिया, कफी र चिसो पेय पदार्थ पाइन्छन्।",
  "Food and drinks": "खाना र पेय पदार्थ",

  // Things to do
  "Things to do in Chhedagad | Mansarovar Guest House": "छेडागाडमा घुमफिर र अनुभव | मानसरोवर गेस्ट हाउस",
  "Enjoy campfire evenings, and fishing and swimming in the nearby river, during your stay at Mansarovar Guest House in Chhedagad-#, Jajarkot.": "जाजरकोटको छेडागाड-# मा रहेको मानसरोवर गेस्ट हाउसमा बस्दा साँझ आगो ताप्न, नजिकैको नदीमा माछा मार्न र पौडी खेल्न सकिन्छ।",
  "Days by the river, evenings around the fire.": "दिउँसो नदी किनारमा, साँझ आगोको वरिपरि।",
  "Campfire Evenings": "आगो ताप्दै बिताउने साँझ",
  "Relax around the fire and talk with family and friends under the open sky.": "साँझ परेपछि खुला आकाशमुनि आगो ताप्दै परिवार र साथीभाइसँग गफगाफ गर्न सकिन्छ।",
  "River Fishing": "नदीमा माछा मार्ने",
  "Spend your free time fishing in the river near the guest house. Please ask us about river conditions and local rules first.": "गेस्ट हाउस नजिकैको नदीमा माछा मारेर फुर्सदको समय बिताउन सकिन्छ। जानुअघि नदीको अवस्था र स्थानीय नियमबारे हामीसँग बुझ्नुहोस्।",
  "River Swimming": "नदीमा पौडी खेल्ने",
  "Enjoy a swim in the river in warm weather. Please ask us about the current and water conditions first.": "गर्मीमा नदीमा पौडी खेलेर केही समय बिताउन सकिन्छ। तर पौडी खेल्नुअघि नदीको बहाव र पानीको अवस्था हामीसँग अवश्य बुझ्नुहोस्।",
  "Short or Long Stays": "छोटो वा लामो बसाइ",
  "Whether your stay is short or long, you are welcome here.": "छोटो बसाइ होस् वा लामो, हामी तपाईंलाई स्वागत गर्छौँ।",
  "The river can change quickly, especially after rain. Please ask us about conditions before you swim or fish, and keep children with you at all times.": "नदीको बहाव छिट्टै बदलिन सक्छ, विशेषगरी पानी परेपछि। पौडी खेल्न वा माछा मार्नुअघि नदीको अवस्था हामीसँग बुझ्नुहोस्। बालबालिकालाई सधैँ आफ्नो साथमा राख्नुहोस्।",

  // Booking
  "Book your stay | Mansarovar Guest House": "कोठा बुक गर्नुहोस् | मानसरोवर गेस्ट हाउस",
  "Send a booking request to Mansarovar Guest House in Chhedagad, Jajarkot. If a room is available, we will call you to confirm. No online payment is required.": "छेडागाड, जाजरकोटस्थित मानसरोवर गेस्ट हाउसमा कोठाका लागि अनुरोध पठाउनुहोस्। कोठा उपलब्ध भए हामी फोन गरेर बुकिङ पक्का गर्नेछौँ। अनलाइन भुक्तानी आवश्यक छैन।",
  "Complete the form below to send a booking request. We will check availability and call you. Your stay is confirmed only after we accept your request.": "तलको फारम भरेर बुकिङको अनुरोध पठाउनुहोस्। कोठा उपलब्ध छ कि छैन जाँच गरेपछि हामी तपाईंलाई फोन गर्नेछौँ। हामीले बुकिङ स्वीकृत भएको जानकारी दिएपछि मात्र तपाईंको बसाइ पक्का हुन्छ।",
  "Remove one guest": "एक जना पाहुना घटाउनुहोस्",
  "Add one guest": "एक जना पाहुना थप्नुहोस्",
  "Purpose of visit": "आउनुको उद्देश्य",
  "Holiday": "घुमघाम वा बिदा",
  "Municipal or office work": "नगरपालिका वा कार्यालयको काम",
  "Seminar or meeting": "सेमिनार वा बैठक",
  "Family or group visit": "पारिवारिक वा सामूहिक भ्रमण",
  "Other": "अन्य",
  "Your details": "तपाईंको विवरण",
  "Full name": "पूरा नाम",
  "Phone number": "सम्पर्क नम्बर",
  "optional": "ऐच्छिक",
  "Special requests": "विशेष अनुरोध",
  "optional: for example, arrival time, meals or children": "(ऐच्छिक); जस्तै: आइपुग्ने समय, खानासम्बन्धी वा बालबालिकासम्बन्धी जानकारी",
  "Send booking request": "बुकिङको अनुरोध पठाउनुहोस्",
  "This form requires JavaScript. Please call # to book.": "यो फारम प्रयोग गर्न ब्राउजरमा JavaScript सक्षम हुनुपर्छ। कोठा बुकिङका लागि # मा फोन पनि गर्न सक्नुहुन्छ।",
  "Booking summary": "बुकिङको सारांश",
  "What happens next": "अनुरोध पठाएपछि",
  "You send us your booking request.": "तपाईंको अनुरोध हामीकहाँ आइपुग्छ।",
  "We check availability and call you.": "कोठा उपलब्ध छ कि छैन जाँच गरेर हामी तपाईंलाई फोन गर्छौँ।",
  "Your stay is confirmed once we accept your request by phone.": "हामीले फोनमा कुरा गरेर बुकिङ स्वीकृत गरेपछि मात्र तपाईंको बसाइ पक्का हुन्छ।",
  "Need a faster reply?": "छिटो जवाफ चाहनुहुन्छ भने",
  "You can also send these details to us on WhatsApp.": "यही विवरण WhatsApp मार्फत पनि पठाउन सक्नुहुन्छ।",
  "Send on WhatsApp": "WhatsApp मा पठाउनुहोस्",
  "Save or print": "सेभ वा प्रिन्ट गर्नुहोस्",
  "Check your booking | Mansarovar Guest House": "बुकिङको अवस्था | मानसरोवर गेस्ट हाउस",
  "Check the status of your booking request at Mansarovar Guest House with your reference and phone number.": "बुकिङ नम्बर र फोन नम्बर राखेर मानसरोवर गेस्ट हाउसमा पठाउनुभएको बुकिङ अनुरोधको अवस्था हेर्नुहोस्।",
  "Enter your booking reference and the phone number you used for the booking.": "बुकिङ अनुरोध पठाउँदा प्राप्त भएको बुकिङ नम्बर र त्यतिबेला दिनुभएको फोन नम्बर राख्नुहोस्।",
  "Check booking": "अवस्था हेर्नुहोस्",
  "How was your stay?": "तपाईंको बसाइ कस्तो रह्यो?",
  "Your rating": "मूल्याङ्कन",
  "Your name": "तपाईंको नाम",
  "Your review": "तपाईंको प्रतिक्रिया",
  "Submit review": "प्रतिक्रिया पठाउनुहोस्",

  // Contact
  "Contact and directions | Mansarovar Guest House": "सम्पर्क र ठेगाना | मानसरोवर गेस्ट हाउस",
  "Contact and directions": "सम्पर्क र ठेगाना",
  "Contact us about room availability and prices. For a quick reply, please call us or send a WhatsApp message.": "कोठाको उपलब्धता र भाडाबारे जानकारी लिन हामीलाई सम्पर्क गर्नुहोस्। छिटो जवाफका लागि फोन वा WhatsApp गर्नुहोस्।",
  "and": "र",
  "Address": "ठेगाना",
  "Directions": "नक्सा",
  ". If you need help finding us, please call and we will guide you.": "। यहाँ आउने बाटोबारे अन्योल भए हामीलाई फोन गर्नुहोस्। हामी बाटो बताइदिनेछौँ।",
  "Send us a message": "जिज्ञासा वा सुझाव",
  "Subject": "विषय",
  "Message": "सन्देश",
  "Send message": "सन्देश पठाउनुहोस्",
  "News and offers": "सूचना र छुट",
  "We send emails only about festivals, special events and seasonal offers.": "चाडपर्व, विशेष कार्यक्रम वा मौसमी छुटबारे जानकारी दिनुपर्दा मात्र हामी इमेल पठाउँछौँ।",
  "Subscribe": "इमेलमा सूचना पाउनुहोस्",

  // Questions
  "Frequently asked questions | Mansarovar Guest House": "प्रश्नोत्तर | मानसरोवर गेस्ट हाउस",
  "Answers about booking, rooms, prices, Wi-Fi, meals and meetings at Mansarovar Guest House in Chhedagad, Jajarkot.": "छेडागाड, जाजरकोटस्थित मानसरोवर गेस्ट हाउसमा कोठा, मूल्य, बुकिङ, खाना, Wi-Fi र बैठकसम्बन्धी प्रायः सोधिने प्रश्नका उत्तर।",
  "Frequently asked questions": "प्रश्नोत्तर",
  "Is my booking confirmed when I submit the form?": "फारम पठाएपछि बुकिङ पक्का हुन्छ?",
  "No. The form sends us a booking request. We then check whether a room is available. Your stay is confirmed only when we tell you that your request has been accepted.": "हुँदैन। फारम पठाउँदा बुकिङको अनुरोध मात्र प्राप्त हुन्छ। हामी कोठा उपलब्ध छ कि छैन जाँच गर्छौँ। बुकिङ स्वीकृत भएको जानकारी दिएपछि मात्र तपाईंको बसाइ पक्का हुन्छ।",
  "How many rooms do you have?": "गेस्ट हाउसमा कतिवटा कोठा छन्?",
  "We have # rooms. Bathrooms are shared and kept clean.": "गेस्ट हाउसमा @वटा कोठा छन्। बाथरुम साझा प्रयोगका हुन् र नियमित रूपमा सफा राखिन्छन्।",
  "How much does a room cost?": "एक रातको कति पर्छ?",
  "For the current room rate, please call or send a WhatsApp message to #. We will tell you the price before your booking is confirmed.": "हालको कोठा भाडा बुझ्न # मा फोन वा WhatsApp गर्नुहोस्। बुकिङ पक्का गर्नुअघि नै मूल्य जानकारी गराइन्छ।",
  "Do I have to pay online?": "अनलाइन भुक्तानी गर्नुपर्छ?",
  "No. This website never asks for card or bank details.": "पर्दैन। यो वेबसाइटमा कार्ड वा बैंक खाताको विवरण मागिँदैन।",
  "Is Wi-Fi available?": "Wi-Fi पाइन्छ?",
  "Yes, guests can use our Wi-Fi. The premises also have CCTV security.": "पाइन्छ। पाहुनाले यहाँ Wi-Fi प्रयोग गर्न सक्नुहुन्छ। गेस्ट हाउस परिसरमा सीसीटीभी निगरानीको व्यवस्था पनि छ।",
  "Are meals available at the guest house?": "खाना गेस्ट हाउसमै पाइन्छ?",
  "Yes. We serve khana sets, roti with curry, snacks, momo, chowmein, fried rice, tea, coffee and cold drinks.": "पाइन्छ। यहाँ खाना सेट, रोटी–तरकारी, खाजा, मोमो, चाउमिन, फ्राइड राइस, चिया, कफी र चिसो पेय पदार्थ पाइन्छन्।",
  "Can I hold a meeting or training session?": "बैठक वा तालिम गर्न मिल्छ?",
  "Yes. We have a hall for meetings, training sessions and group events. Please call us with your date and the number of participants.": "मिल्छ। बैठक, तालिम तथा सामूहिक कार्यक्रमका लागि हल उपलब्ध छ। मिति र सहभागीको सङ्ख्या बताएर हामीलाई फोन गर्नुहोस्।",
  "How do I change or cancel my booking request?": "पठाइसकेको बुकिङ अनुरोध परिवर्तन वा रद्द गर्न के गर्ने?",
  "Please call us or send a WhatsApp message with your booking reference. Let us know as early as possible.": "बुकिङ अनुरोध परिवर्तन वा रद्द गर्न आफ्नो बुकिङ नम्बर उल्लेख गरी फोन वा WhatsApp मार्फत हामीलाई सम्पर्क गर्नुहोस्। सकेसम्म चाँडै जानकारी दिनुहोस्।",

  // Privacy
  "Privacy policy | Mansarovar Guest House": "गोपनीयता नीति | मानसरोवर गेस्ट हाउस",
  "What personal information Mansarovar Guest House collects through this website and how it is used.": "यो वेबसाइटमार्फत मानसरोवर गेस्ट हाउसले कुन व्यक्तिगत विवरण सङ्कलन गर्छ र ती विवरण कसरी प्रयोग गर्छ भन्ने जानकारी।",
  "Privacy policy": "गोपनीयता नीति",
  "What personal information we collect through this website, and why.": "यस वेबसाइटमार्फत कुन-कुन व्यक्तिगत विवरण सङ्कलन गरिन्छ र ती विवरण किन प्रयोग गरिन्छ भन्ने जानकारी।",
  "Information we collect": "सङ्कलन गरिने विवरण",
  "When you request a booking, we collect your name, phone number, dates, number of guests and rooms, and purpose of visit. We also collect your email address and special requests if you provide them. When you send a message or group enquiry, or subscribe to our emails, we collect only the details you enter in that form.": "बुकिङ अनुरोध पठाउँदा नाम, फोन नम्बर, आगमन र प्रस्थान मिति, पाहुना र कोठाको सङ्ख्या तथा आउनुको उद्देश्य सङ्कलन गरिन्छ। इमेल ठेगाना वा विशेष अनुरोध लेख्नुभएको भए ती विवरण पनि सङ्कलन गरिन्छन्। सन्देश वा कार्यक्रमको विवरण पठाउँदा, वा इमेल सूचना लिन नाम दर्ता गर्दा सम्बन्धित फारममा भर्नुभएको विवरण मात्र सङ्कलन गरिन्छ।",
  "How we use it": "विवरणको प्रयोग",
  "We use this information to answer your enquiries, arrange your stay and keep booking records. If you subscribe, we use your email address to send you news and offers. We do not sell your personal information.": "यी विवरण सोधपुछको जवाफ दिन, बसाइको व्यवस्था मिलाउन र बुकिङको अभिलेख राख्न प्रयोग गरिन्छन्। इमेल सूचना लिन नाम दर्ता गर्नुभएकालाई सूचना र छुटसम्बन्धी जानकारी पठाइन्छ। हामी कसैको व्यक्तिगत विवरण बेच्दैनौँ।",
  "Where we store it": "विवरण कहाँ राखिन्छ",
  "Your information is stored in a password-protected online database. Only guest house staff and the people who maintain this website can access it. The companies that provide our website, database and email services process it on our behalf.": "यी विवरण पासवर्डले सुरक्षित गरिएको अनलाइन डाटाबेसमा राखिन्छन्। गेस्ट हाउसका कर्मचारी र वेबसाइटको हेरचाह गर्ने व्यक्तिले मात्र ती विवरण हेर्न सक्छन्। वेबसाइट, डाटाबेस र इमेल सेवा दिने कम्पनीहरूले हाम्रो तर्फबाट यी विवरण प्रशोधन गर्छन्।",
  "AI chat assistant": "एआई च्याट सहायक",
  "Questions you ask in the chat may be answered by Gemini, an AI service from Google. We remove phone numbers and email addresses before sending a question, and we do not save the chat. However, Google may keep and review messages to improve its services, so please do not enter private information. Questions from Europe are not sent to Google.": "च्याटमा सोधिएका प्रश्नको जवाफ दिन Google को Gemini एआई सेवा प्रयोग हुन सक्छ। प्रश्न पठाउनुअघि फोन नम्बर र इमेल ठेगाना हटाइन्छ। हामी च्याटको अभिलेख राख्दैनौँ। तर Google ले आफ्ना सेवा सुधार्न सन्देशहरू राख्न र समीक्षा गर्न सक्छ। त्यसैले च्याटमा निजी विवरण नलेख्नुहोस्। युरोपबाट सोधिएका प्रश्न Google लाई पठाइँदैनन्।",
  "Reviews": "पाहुनाका प्रतिक्रिया",
  "If you write a review after your stay, we show your name, rating, review and the month of your stay on this website. You can ask us to remove your review at any time.": "बसाइ पूरा भएपछि प्रतिक्रिया लेख्नुभएका पाहुनाको नाम, मूल्याङ्कन, प्रतिक्रिया र बसाइ भएको महिना वेबसाइटमा देखाइन्छ। आफ्नो प्रतिक्रिया हटाउन चाहनुहुन्छ भने जुनसुकै बेला हामीलाई भन्न सक्नुहुन्छ।",
  "Information on your device": "तपाईंको फोन वा कम्प्युटरमा रहने विवरण",
  "While you complete the booking form, your browser keeps a temporary copy so that you do not lose your details if the connection drops. The copy is removed when you send the request or close the tab. Your browser also remembers your choice of dark or light mode. This website does not use advertising or tracking cookies.": "बुकिङ फारम भर्दा इन्टरनेट जडान टुटे पनि विवरण नहराओस् भनेर ब्राउजरले त्यसको अस्थायी प्रति राख्छ। अनुरोध पठाएपछि वा ट्याब बन्द गरेपछि त्यो प्रति हट्छ। तपाईंले छान्नुभएको डार्क वा लाइट मोड पनि ब्राउजरले सम्झिराख्छ। यो वेबसाइटले विज्ञापन वा गतिविधि पछ्याउने कुकी प्रयोग गर्दैन।",
  "How long we keep it": "कति समयसम्म राखिन्छ",
  "We keep booking records for as long as they are needed to run the guest house and meet our tax and legal obligations. Messages are deleted when they are no longer needed.": "बुकिङका अभिलेख गेस्ट हाउस सञ्चालन गर्न तथा कर र कानुनी दायित्व पूरा गर्न आवश्यक रहेसम्म राखिन्छन्। सन्देशहरू आवश्यक नरहेपछि मेटाइन्छन्।",
  "Viewing or deleting your information": "आफ्नो विवरण हेर्न वा हटाउन",
  "To view, correct or delete your information, or to stop receiving our emails, call or message us on #.": "आफ्नो विवरण हेर्न, सच्याउन वा मेटाउन, अथवा इमेल सूचना बन्द गर्न # मा फोन वा सन्देश गर्नुहोस्।",

  // Terms
  "Terms and conditions | Mansarovar Guest House": "नियम तथा सर्तहरू | मानसरोवर गेस्ट हाउस",
  "Terms for using this website and sending a booking request to Mansarovar Guest House.": "मानसरोवर गेस्ट हाउसको वेबसाइट प्रयोग गर्दा र बुकिङ अनुरोध पठाउँदा लागू हुने नियम तथा सर्तहरू।",
  "Terms and conditions": "नियम तथा सर्तहरू",
  "The terms that apply when you use this website or send a booking request.": "यो वेबसाइट प्रयोग गर्दा र बुकिङको अनुरोध पठाउँदा लागू हुने नियम तथा सर्तहरू।",
  "Booking requests": "बुकिङ अनुरोध",
  "Submitting the form sends us a booking request. It does not confirm your booking. Your booking is confirmed only after we contact you and accept your request.": "फारम पठाउनु भनेको बुकिङको अनुरोध गर्नु हो, बुकिङ पक्का हुनु होइन। हामीले तपाईंलाई सम्पर्क गरी अनुरोध स्वीकृत भएको जानकारी दिएपछि मात्र बुकिङ पक्का हुन्छ।",
  "Prices": "मूल्य",
  "Prices shown on this website may change. The price that applies is the one we give you when we confirm your booking.": "वेबसाइटमा देखाइएको मूल्य परिवर्तन हुन सक्छ। बुकिङ पक्का गर्दा हामीले जानकारी गराएको मूल्य नै लागू हुनेछ।",
  "Payment": "भुक्तानी",
  "We do not take payments through this website. None of our forms ask for card or bank account details.": "यो वेबसाइटबाट भुक्तानी लिइँदैन। यहाँका कुनै पनि फारममा कार्ड वा बैंक खाताको विवरण मागिँदैन।",
  "Changes and cancellation": "परिवर्तन र रद्द",
  "If your travel plans change, please let us know as early as possible and give your booking reference. You can ask about cancellation terms when we confirm your booking.": "आगमनको योजना परिवर्तन भएमा आफ्नो बुकिङ नम्बर दिएर सकेसम्म चाँडो हामीलाई जानकारी दिनुहोस्। बुकिङ रद्द गर्दा लागू हुने सर्तबारे बुकिङ पक्का गर्ने बेलामै सोध्न सक्नुहुन्छ।",
  "Complaints": "गुनासो",
  "Governing law": "लागू हुने कानुन",
  "These terms are governed by the laws of Nepal.": "यी नियम तथा सर्तहरूमा नेपालको प्रचलित कानुन लागू हुनेछ।",
  "Please give your correct name and a phone number we can reach you on. If we cannot contact you, we may not be able to hold a room.": "आफ्नो सही नाम र सम्पर्क गर्न मिल्ने फोन नम्बर दिनुहोस्। तपाईंलाई सम्पर्क गर्न नसकिएमा कोठा रोकिराख्न सम्भव नहुन सक्छ।",

  // Business details and lost page
  "Business details and complaints | Mansarovar Guest House": "व्यवसायको विवरण र गुनासो | मानसरोवर गेस्ट हाउस",
  "Who runs Mansarovar Guest House, how to reach us, and how to make a complaint.": "मानसरोवर गेस्ट हाउसका सञ्चालक, सम्पर्क ठेगाना र गुनासो गर्ने तरिकाबारे जानकारी।",
  "Official details of the guest house, and how to make a complaint.": "गेस्ट हाउसको आधिकारिक विवरण र गुनासो गर्ने तरिका।",
  "Business": "व्यवसाय",
  "Proprietor": "सञ्चालक",
  "Registration": "दर्ता नम्बर",
  "PAN": "प्यान नम्बर",
  "Page not found | Mansarovar Guest House": "पृष्ठ भेटिएन | मानसरोवर गेस्ट हाउस",
  "This page does not exist.": "खोज्नुभएको पृष्ठ यो वेबसाइटमा छैन।",
  "Page not found": "पृष्ठ भेटिएन",
  "Sorry, we could not find that page": "तपाईंले खोज्नुभएको पृष्ठ भेटिएन।",

  "© # Mansarovar Guest House": "© # मानसरोवर गेस्ट हाउस",

  // For search engines
  "Indoor and outdoor dining": "भित्री र बाहिरी भोजनस्थल",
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
    .replace('<html lang="en" ', '<html lang="ne" ')
    .replace('content="en_US"', 'content="ne_NP"')
    .replace(`<link rel="canonical" href="${site.url}`, `<link rel="canonical" href="${site.url}/ne`)
    .replace(`<meta property="og:url" content="${site.url}`, `<meta property="og:url" content="${site.url}/ne`)
    .replace(/<link rel="preload" href="[^"]+eczar-latin\.woff2"(.*?)>/, (_, rest) =>
      ["eczar-nepali", "mukta-nepali-400", "mukta-nepali-600"].map((font) => `<link rel="preload" href="/assets/fonts/${font}.woff2?v=2"${rest}>`).join("\n"))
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
