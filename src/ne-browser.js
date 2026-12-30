// Nepali words used by the scripts in the browser, on pages under /ne/.
// The text of the pages themselves is in ne.js. "#" stands for a number.
const NEPALI_DIGITS = "०१२३४५६७८९";
const COUNTS = ["", "एक", "दुई", "तीन", "चार", "पाँच", "छ", "सात", "आठ", "नौ", "दश"];
export const digits = (value) => String(value).replace(/\d/g, (d) => NEPALI_DIGITS[d]);

// Many browsers have no Nepali dates of their own
const MONTHS = ["जनवरी", "फेब्रुअरी", "मार्च", "अप्रिल", "मे", "जुन", "जुलाई", "अगस्ट", "सेप्टेम्बर", "अक्टोबर", "नोभेम्बर", "डिसेम्बर"];
const DAYS = ["आइतबार", "सोमबार", "मङ्गलबार", "बुधबार", "बिहीबार", "शुक्रबार", "शनिबार"];
const parts = (iso) => new Date(`${iso}T00:00:00Z`);
export const niceDate = (iso) =>
  `${digits(parts(iso).getUTCDate())} ${MONTHS[parts(iso).getUTCMonth()]} ${digits(parts(iso).getUTCFullYear())}, ${DAYS[parts(iso).getUTCDay()]}`;
export const niceMonth = (iso) => `${MONTHS[parts(iso).getUTCMonth()]} ${digits(parts(iso).getUTCFullYear())}`;

export const WORDS = {
  // Menu. Dishes added in the staff panel show in Nepali when their name is here.
  "Khana Sets": "खाना सेट",
  "Vegetarian Khana Set": "शाकाहारी खाना सेट",
  "Chicken Khana Set": "कुखुराको मासुसहितको खाना सेट",
  "Fish Khana Set": "माछासहितको खाना सेट",
  "Egg Khana Set": "अण्डासहितको खाना सेट",
  "Mutton Khana Set": "खसीको मासुसहितको खाना सेट",
  "Roti and Curry": "रोटी र तरकारी",
  "Roti with Vegetable Curry": "रोटी–तरकारी",
  "Roti with Fish Curry": "रोटी र माछाको झोल",
  "Roti with Chicken Curry": "रोटी र कुखुराको झोल",
  "Roti with Omelette": "रोटी र अमलेट",
  "Snacks": "खाजा",
  "Chana": "चना",
  "Chana with Egg": "चना र अण्डा",
  "Samosa": "समोसा",
  "Pakora": "पकौडा",
  "Spicy Noodle Salad": "साँधेको चाउचाउ",
  "Fried Potatoes": "आलु फ्राइ",
  "Momo, Chowmein and Fried Rice": "मोमो, चाउमिन र फ्राइड राइस",
  "Vegetable Chowmein": "शाकाहारी चाउमिन",
  "Chicken Chowmein": "कुखुराको मासुको चाउमिन",
  "Vegetable Momo": "शाकाहारी मोमो",
  "Chicken Momo": "कुखुराको मासुका मोमो",
  "Fried Rice": "फ्राइड राइस",
  "Tea and Coffee": "चिया र कफी",
  "Milk Tea": "दूध चिया",
  "Black Tea": "कालो चिया",
  "Lemon Tea": "कागती चिया",
  "Milk Coffee": "दूध कफी",
  "Black Coffee": "कालो कफी",
  "Cold Drinks": "चिसो पेय पदार्थ",
  "Coke": "कोक",
  "Fanta": "फ्यान्टा",
  "Sprite": "स्प्राइट",
  "Mineral Water": "बोतलको पानी",
  "Fresh Juice": "ताजा जुस",
  "Lassi": "लस्सी",
  "Mountain Dew": "माउन्टेन ड्यु",
  "Red Bull": "रेड बुल",
  "Xtreme": "एक्स्ट्रिम",
  "Frooti": "फ्रुटी",

  // Earlier names, still used if the menu was saved in the staff panel before
  "Veg Khana Set": "शाकाहारी खाना सेट",
  "Roti and Tarkari": "रोटी र तरकारी",
  "Roti Tarkari": "रोटी–तरकारी",
  "Roti Fish Curry": "रोटी र माछाको झोल",
  "Roti Chicken Curry": "रोटी र कुखुराको झोल",
  "Roti Omelette": "रोटी र अमलेट",
  "Khaja and Snacks": "खाजा",
  "Chana Anda": "चना र अण्डा",
  "Pakoda": "पकौडा",
  "Chauchau Sadheko": "साँधेको चाउचाउ",
  "Aloo Fry": "आलु फ्राइ",
  "Momo, Chowmein and Rice": "मोमो, चाउमिन र फ्राइड राइस",
  "Veg Chowmein": "शाकाहारी चाउमिन",
  "Veg Momo": "शाकाहारी मोमो",

  // Short labels
  ".": "।",
  "Rs.": "रु.",
  "Contact us": "सम्पर्क गर्नुहोस्",
  "Menu": "मेनु",
  "Close": "बन्द गर्नुहोस्",
  "Name": "नाम",
  "Phone": "सम्पर्क नम्बर",
  "Check-in": "आगमन मिति",
  "Check-out": "प्रस्थान मिति",
  "Stay": "बसाइ",
  "Guests": "पाहुनाको सङ्ख्या",
  "Rooms": "कोठा",
  "Guests and rooms": "पाहुना र कोठा",
  "Room total": "कोठाको जम्मा रकम",
  "Choose a date": "मिति छान्नुहोस्",
  "# night": "# रात",
  "# nights": "# रात",
  "# guest": "# जना",
  "# guests": "# जना",
  "# room": "# कोठा",
  "# rooms": "# कोठा",
  "# star": "# तारा",
  "# stars": "# तारा",

  // Booking slip
  "Booking reference": "बुकिङ नम्बर",
  "Booking request received": "बुकिङ अनुरोध प्राप्त भयो",
  "Thank you! We will check availability and call you soon.": "धन्यवाद! कोठा उपलब्ध छ कि छैन जाँच गरेर हामी तपाईंलाई चाँडै फोन गर्नेछौँ।",
  "Booking confirmed": "बुकिङ पक्का भयो",
  "Your room is confirmed for these dates. We look forward to welcoming you.": "यी मितिका लागि तपाईंको कोठा पक्का गरिएको छ। शुभ यात्रा!",
  "Thank you for staying with us": "मानसरोवरमा बस्नुभएकोमा धन्यवाद",
  "We hope to welcome you again.": "फेरि आउनुहोला।",
  "Booking cancelled": "बुकिङ रद्द भयो",
  "If you did not ask for this cancellation, please call us.": "तपाईंको जानकारीबिना रद्द भएको हो भने कृपया हामीलाई फोन गर्नुहोस्।",
  "Request received": "अनुरोध प्राप्त",
  "We call you": "हामी तपाईंलाई फोन गर्छौँ",
  "Stay confirmed": "बसाइ पक्का भयो",
  "done": "सम्पन्न",
  "next": "बाँकी",

  // Booking form
  "The booking system is starting. You can fill in the form in the meantime.": "बुकिङ प्रणाली खुल्दैछ। त्यतिन्जेल तपाईं फारम भर्न सक्नुहुन्छ।",
  "Connecting to the booking system...": "बुकिङ प्रणालीसँग सम्पर्क हुँदैछ...",
  "Sending your booking request...": "बुकिङको अनुरोध पठाइँदैछ...",
  "Sending...": "पठाइँदैछ...",
  "Send by WhatsApp instead": "WhatsApp बाट पठाउनुहोस्",
  "We could not connect to the booking system. Your details have been kept, so you can try again.": "बुकिङ प्रणालीसँग सम्पर्क हुन सकेन। तपाईंले भरेको विवरण सुरक्षित छ। फेरि प्रयास गर्न सक्नुहुन्छ।",
  "Namaste, I have sent a booking request through your website.": "नमस्ते, मैले वेबसाइटमार्फत कोठा बुकिङको अनुरोध पठाएको छु।",
  "Namaste, I would like to book a room.": "नमस्ते, म कोठा बुक गर्न चाहन्छु।",
  "Choose a check-in date": "आगमन मिति छान्नुहोस्",
  "Check-in cannot be in the past": "आगमन मिति आज वा आजपछिको हुनुपर्छ",
  "Choose a check-out date": "प्रस्थान मिति छान्नुहोस्",
  "Check-out must be after check-in": "प्रस्थान मिति आगमन मितिपछिको हुनुपर्छ",
  "Please choose dates within the next two years": "कृपया आजदेखि दुई वर्षभित्रको मिति छान्नुहोस्",
  "For a stay of more than # nights, please call us": "# रातभन्दा लामो बसाइका लागि कृपया हामीलाई फोन गर्नुहोस्",
  "Enter between # and # guests": "पाहुनाको सङ्ख्या # देखि # सम्म हुनुपर्छ",
  "Enter your full name": "पूरा नाम लेख्नुहोस्",
  "Enter a phone number we can call": "सम्पर्क हुने फोन नम्बर लेख्नुहोस्",
  "Correct the email address or leave it blank": "इमेल ठेगाना मिलेन। सच्याउनुहोस् वा खाली छोड्नुहोस्।",

  // Other forms and answers from the server
  "Please check the email address.": "इमेल ठेगाना मिलेन। कृपया सच्याउनुहोस्।",
  "Please fill in this field.": "कृपया यो विवरण भर्नुहोस्।",
  "We could not connect. Please try again or call us.": "इन्टरनेटमा समस्या आयो। कृपया फेरि प्रयास गर्नुहोस् वा हामीलाई फोन गर्नुहोस्।",
  "Something went wrong. Please call us.": "प्राविधिक समस्या आयो। कृपया हामीलाई फोन गर्नुहोस्।",
  "Something went wrong. Please call us directly.": "प्राविधिक समस्या आयो। कृपया हामीलाई फोन गर्नुहोस्।",
  "Too many requests. Please try again in a few minutes.": "छोटो समयमा धेरै अनुरोध प्राप्त भए। कृपया केही मिनेटपछि फेरि प्रयास गर्नुहोस्।",
  "Too many checks. Please try again in a few minutes.": "छोटो समयमा धेरै पटक जाँच गरियो। कृपया केही मिनेटपछि फेरि प्रयास गर्नुहोस्।",
  "We could not find a booking with that reference and phone number": "यो बुकिङ नम्बर र फोन नम्बर मिल्ने कुनै बुकिङ भेटिएन।",
  "Please enter your name": "कृपया नाम लेख्नुहोस्",
  "Please enter a valid email address": "कृपया सही इमेल ठेगाना लेख्नुहोस्",
  "Please enter a valid phone number": "कृपया सही फोन नम्बर लेख्नुहोस्",
  "Please write a message of at least # characters": "सन्देश कम्तीमा # अक्षरको हुनुपर्छ।",
  "Thank you! We will reply to you soon.": "धन्यवाद! सन्देश प्राप्त भयो। हामी चाँडै जवाफ दिनेछौँ।",
  "Thank you! You will now receive our news and offers by email.": "धन्यवाद! अबदेखि चाडपर्व, विशेष कार्यक्रम र छुटसम्बन्धी जानकारी तपाईंलाई इमेलमा पठाइनेछ।",
  "Please choose from # to # stars": "कृपया # देखि # सम्म तारा छान्नुहोस्",
  "Please write at least # characters": "प्रतिक्रिया कम्तीमा # अक्षरको हुनुपर्छ।",
  "You can write a review after your stay": "बसाइ सकिएपछि मात्र प्रतिक्रिया लेख्न सकिन्छ",
  "You have already sent a review for this stay": "यो बसाइको प्रतिक्रिया पहिल्यै प्राप्त भइसकेको छ",
  "Thank you! We have received your review. It will appear on the website after we have read it.": "धन्यवाद! तपाईंको प्रतिक्रिया प्राप्त भयो। हामीले पढिसकेपछि यो वेबसाइटमा देखाइनेछ।",

  "Please check this date or number.": "यो मिति वा सङ्ख्या मिलेन। कृपया जाँच गर्नुहोस्।",
  "Please choose a date from today onwards": "मिति आज वा आजपछिको हुनुपर्छ",
  "Please enter the number of participants, from # to #": "सहभागीको सङ्ख्या # देखि # सम्म हुनुपर्छ",
  "Please enter the number of days, from # to #": "दिनको सङ्ख्या # देखि # सम्म हुनुपर्छ",
  "Enquiry sent": "विवरण पठाइयो",
  "Thank you! We will call you soon to discuss your event.": "धन्यवाद! कार्यक्रमबारे कुरा गर्न हामी तपाईंलाई चाँडै फोन गर्नेछौँ।",

  // Chat
  "Namaste! Welcome to Mansarovar Guest House. How can we help you?": "नमस्कार! मानसरोवर गेस्ट हाउसमा स्वागत छ। कोठा, खानाको मेनु, सुविधा वा बुकिङबारे केही जान्न चाहनुहुन्छ भने सोध्नुहोस्।",
  "Typing...": "जवाफ लेखिँदैछ...",
  "Rooms and rates": "कोठा र मूल्य",
  "Food menu": "खानाको मेनु",
  "Where are you located?": "गेस्ट हाउस कहाँ छ?",
  "How do I book?": "कोठा कसरी बुक गर्ने?",
  "Room rate per night": "प्रतिरातको कोठा भाडा",
  "We have # comfortable rooms with clean shared bathrooms, Wi-Fi and CCTV security.": "गेस्ट हाउसमा @वटा कोठा छन्। बाथरुम साझा प्रयोगका हुन्। Wi-Fi उपलब्ध छ र परिसरमा सीसीटीभी निगरानीको व्यवस्था छ।",
  "Please call # for the current room rate.": "कोठाको हालको मूल्य बुझ्न # मा फोन गर्नुहोस्।",
  "Our menu includes:": "मेनुमा यी परिकार छन्:",
  "You can see the full list on the Food menu page.": "खानाको पूरा सूची मेनु पृष्ठमा हेर्न सक्नुहुन्छ।",
  "There is a Google Maps link on the Contact page. If you need help finding us, call # and we will guide you.": "सम्पर्क पृष्ठमा Google Maps को लिङ्क छ। बाटोबारे अन्योल भए # मा फोन गर्नुहोस्।",
  "Go to the Book your stay page and send us your dates. This is only a booking request. We will check availability and call you to confirm. No online payment is required.": "‘कोठा बुक गर्नुहोस्’ पृष्ठमा गएर आगमन र प्रस्थान मिति पठाउनुहोस्। यसले बुकिङको अनुरोध मात्र पठाउँछ। कोठा उपलब्ध छ कि छैन जाँच गरेपछि हामी तपाईंलाई फोन गर्छौँ। त्यसपछि मात्र बुकिङ पक्का हुन्छ। अनलाइन भुक्तानी गर्नुपर्दैन।",
  "I am sorry, I am not sure about that.": "यस विषयमा मसँग पक्का जानकारी छैन।",
  "Please call us or send a WhatsApp message to #, and we will be happy to help.": "थप जानकारीका लागि # मा फोन गर्न वा WhatsApp मार्फत सन्देश पठाउन सक्नुहुन्छ।",
};

// Phone numbers stay in 0-9, so they are easy to dial. Other numbers become Nepali.
export function translate(words, text) {
  const numbers = text.match(/\d+/g) || [];
  const key = text.replace(/\d+/g, "#");
  if (!Object.hasOwn(words, key)) return undefined;
  return words[key].replace(/[#@]/g, (sign) => {
    const number = numbers.shift();
    if (sign === "@" && COUNTS[number]) return COUNTS[number];
    return number.length > 6 ? number : digits(number);
  });
}

// The server joins several problems with ". ", so each part is looked up too.
// Text that is not in the list stays as it is.
export function t(text) {
  const whole = translate(WORDS, text);
  if (whole != null) return whole;
  const parts = text.split(". ").map((part) => translate(WORDS, part));
  return parts.every((part) => part != null) ? `${parts.map((part) => part.replace(/।$/, "")).join("। ")}।` : text;
}
