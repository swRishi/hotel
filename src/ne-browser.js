// Nepali words used by the scripts in the browser, on pages under /ne/.
// The text of the pages themselves is in ne.js. "#" stands for a number.
const NEPALI_DIGITS = "०१२३४५६७८९";
export const digits = (value) => String(value).replace(/\d/g, (d) => NEPALI_DIGITS[d]);

// Many browsers have no Nepali dates of their own
const MONTHS = ["जनवरी", "फेब्रुअरी", "मार्च", "अप्रिल", "मे", "जुन", "जुलाई", "अगस्ट", "सेप्टेम्बर", "अक्टोबर", "नोभेम्बर", "डिसेम्बर"];
const DAYS = ["आइतबार", "सोमबार", "मंगलबार", "बुधबार", "बिहीबार", "शुक्रबार", "शनिबार"];
const parts = (iso) => new Date(`${iso}T00:00:00Z`);
export const niceDate = (iso) =>
  `${digits(parts(iso).getUTCDate())} ${MONTHS[parts(iso).getUTCMonth()]} ${digits(parts(iso).getUTCFullYear())}, ${DAYS[parts(iso).getUTCDay()]}`;
export const niceMonth = (iso) => `${MONTHS[parts(iso).getUTCMonth()]} ${digits(parts(iso).getUTCFullYear())}`;

export const WORDS = {
  // Menu. Dishes added in the staff panel show in Nepali when their name is here.
  "Khana Sets": "खाना सेट",
  "Veg Khana Set": "भेज खाना सेट",
  "Chicken Khana Set": "कुखुराको मासु खाना सेट",
  "Fish Khana Set": "माछा खाना सेट",
  "Egg Khana Set": "अण्डा खाना सेट",
  "Mutton Khana Set": "खसीको मासु खाना सेट",
  "Roti and Tarkari": "रोटी र तरकारी",
  "Roti Tarkari": "रोटी तरकारी",
  "Roti Fish Curry": "रोटी र माछाको झोल",
  "Roti Chicken Curry": "रोटी र कुखुराको झोल",
  "Roti Omelette": "रोटी अम्लेट",
  "Khaja and Snacks": "खाजा र स्न्याक्स",
  "Chana": "चना",
  "Chana Anda": "चना अण्डा",
  "Samosa": "समोसा",
  "Pakoda": "पकौडा",
  "Chauchau Sadheko": "साँधेको चाउचाउ",
  "Aloo Fry": "आलु फ्राई",
  "Momo, Chowmein and Rice": "मोमो, चाउमिन र राइस",
  "Veg Chowmein": "भेज चाउमिन",
  "Chicken Chowmein": "चिकेन चाउमिन",
  "Veg Momo": "भेज मोमो",
  "Chicken Momo": "चिकेन मोमो",
  "Fried Rice": "फ्राइड राइस",
  "Tea and Coffee": "चिया र कफी",
  "Milk Tea": "दूध चिया",
  "Black Tea": "कालो चिया",
  "Lemon Tea": "कागती चिया",
  "Milk Coffee": "दूध कफी",
  "Black Coffee": "कालो कफी",
  "Cold Drinks": "चिसो पेय",
  "Coke": "कोक",
  "Fanta": "फ्यान्टा",
  "Sprite": "स्प्राइट",
  "Mineral Water": "मिनरल वाटर",
  "Fresh Juice": "ताजा जुस",
  "Lassi": "लस्सी",
  "Mountain Dew": "माउन्टेन ड्यु",
  "Red Bull": "रेड बुल",
  "Xtreme": "एक्स्ट्रिम",
  "Frooti": "फ्रुटी",

  // Short labels
  ".": "।",
  "Rs.": "रु.",
  "Ask us": "सोध्नुहोस्",
  "Menu": "मेनु",
  "Close": "बन्द गर्नुहोस्",
  "Name": "नाम",
  "Phone": "फोन",
  "Check-in": "आउने मिति",
  "Check-out": "जाने मिति",
  "Stay": "बसाइ",
  "Guests": "पाहुना",
  "Rooms": "कोठा",
  "Guests and rooms": "पाहुना र कोठा",
  "Room total": "कोठाको जम्मा",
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
  "Dhanyabad! We will call you soon to confirm your room.": "धन्यवाद! कोठा पक्का गर्न हामी तपाईंलाई चाँडै फोन गर्नेछौं।",
  "Booking confirmed": "बुकिङ पक्का भयो",
  "Your room is ready for these dates. We look forward to welcoming you!": "यी मितिका लागि तपाईंको कोठा तयार छ। हामी तपाईंको स्वागत गर्न आतुर छौं!",
  "Thank you for staying with us": "हामीकहाँ बस्नुभएकोमा धन्यवाद",
  "We hope to welcome you again soon.": "फेरि चाँडै स्वागत गर्न पाउने आशा छ।",
  "Booking cancelled": "बुकिङ रद्द भयो",
  "If this is a surprise, please call us and we will help.": "तपाईंले रद्द गर्नुभएको होइन भने कृपया हामीलाई फोन गर्नुहोस्, हामी सहयोग गर्नेछौं।",
  "Request received": "अनुरोध प्राप्त",
  "We call you": "हामी फोन गर्छौं",
  "Stay confirmed": "बसाइ पक्का",
  "done": "भयो",
  "next": "बाँकी",

  // Booking form
  "Preparing your reservation experience. You can fill in the form now.": "हाम्रो बुकिङ प्रणाली तयार हुँदैछ। तपाईं अहिले नै फारम भर्न सक्नुहुन्छ।",
  "Connecting to our reservation system...": "बुकिङ प्रणालीसँग जोडिँदैछ...",
  "Checking your booking request...": "तपाईंको अनुरोध पठाइँदैछ...",
  "Sending...": "पठाइँदैछ...",
  "Send it on WhatsApp instead": "बरु WhatsApp बाट पठाउनुहोस्",
  "We could not reach our reservation system. Your details are still here, so you can try again.": "बुकिङ प्रणालीसँग जोडिन सकिएन। तपाईंले भर्नुभएको विवरण यहीँ छ, फेरि प्रयास गर्न सक्नुहुन्छ।",
  "Namaste, I sent a booking request.": "नमस्ते, मैले वेबसाइटबाट बुकिङ अनुरोध पठाएको छु।",
  "Namaste, I would like to book a room.": "नमस्ते, म कोठा बुक गर्न चाहन्छु।",
  "Choose a check-in date": "आउने मिति छान्नुहोस्",
  "Check-in cannot be in the past": "आउने मिति बितिसकेको हुनु हुँदैन",
  "Choose a check-out date": "जाने मिति छान्नुहोस्",
  "Check-out must be after check-in": "जाने मिति आउने मितिभन्दा पछि हुनुपर्छ",
  "Enter between # and # guests": "पाहुनाको संख्या # देखि # सम्म लेख्नुहोस्",
  "Enter your full name": "आफ्नो पूरा नाम लेख्नुहोस्",
  "Enter a phone number we can call": "हामीले फोन गर्न मिल्ने नम्बर लेख्नुहोस्",
  "Check the email address, or leave it empty": "इमेल ठेगाना जाँच्नुहोस्, वा खाली छोड्नुहोस्",

  // Other forms and answers from the server
  "Please check the email address.": "कृपया इमेल ठेगाना जाँच्नुहोस्।",
  "Please fill in this field.": "कृपया यो ठाउँ भर्नुहोस्।",
  "We could not connect. Please try again, or call us.": "जोडिन सकिएन। कृपया फेरि प्रयास गर्नुहोस्, वा हामीलाई फोन गर्नुहोस्।",
  "Something went wrong. Please call us.": "केही गडबड भयो। कृपया हामीलाई फोन गर्नुहोस्।",
  "Something went wrong. Please call us directly.": "केही गडबड भयो। कृपया हामीलाई फोन गर्नुहोस्।",
  "Too many requests. Please try again in a few minutes.": "धेरै पटक प्रयास भयो। कृपया केही मिनेटपछि फेरि प्रयास गर्नुहोस्।",
  "Too many checks. Please try again in a few minutes.": "धेरै पटक प्रयास भयो। कृपया केही मिनेटपछि फेरि प्रयास गर्नुहोस्।",
  "We could not find a booking with that reference and phone number": "यो बुकिङ नम्बर र फोन नम्बरको बुकिङ भेटिएन",
  "Please enter your name": "कृपया आफ्नो नाम लेख्नुहोस्",
  "Please enter a valid email address": "कृपया सही इमेल ठेगाना लेख्नुहोस्",
  "Please enter a valid phone number": "कृपया सही फोन नम्बर लेख्नुहोस्",
  "Please write a message of at least # characters": "कृपया कम्तीमा # अक्षरको सन्देश लेख्नुहोस्",
  "Thank you! We will reply to you soon.": "धन्यवाद! हामी तपाईंलाई चाँडै जवाफ दिनेछौं।",
  "Thank you! You are subscribed to our offers.": "धन्यवाद! अब हाम्रा समाचार र अफर तपाईंको इमेलमा आउनेछन्।",
  "Please choose from # to # stars": "कृपया # देखि # तारा छान्नुहोस्",
  "Please write at least # characters": "कृपया कम्तीमा # अक्षर लेख्नुहोस्",
  "You can write a review after your stay": "बसाइ सकिएपछि तपाईं समीक्षा लेख्न सक्नुहुन्छ",
  "You have already sent a review for this stay": "यो बसाइको समीक्षा तपाईंले पठाइसक्नुभएको छ",
  "Dhanyabad! Your review is sent. It appears on the website after we have read it.": "धन्यवाद! तपाईंको समीक्षा पठाइयो। हामीले पढेपछि यो वेबसाइटमा देखिनेछ।",

  "Please check this date or number.": "कृपया यो मिति वा संख्या जाँच्नुहोस्।",
  "Please choose a date from today onwards": "कृपया आजदेखिको मिति छान्नुहोस्",
  "Please enter how many people, from # to #": "कृपया कति जना हो, # देखि # सम्म लेख्नुहोस्",
  "Please enter how many days, from # to #": "कृपया कति दिन हो, # देखि # सम्म लेख्नुहोस्",
  "Enquiry sent": "अनुरोध पठाइयो",
  "Thank you! We will call you soon about your group.": "धन्यवाद! तपाईंको समूहबारे हामी चाँडै फोन गर्नेछौं।",

  // Chat
  "Namaste! Welcome to Mansarovar. How can we help you?": "नमस्ते! मानसरोवरमा स्वागत छ। हामी के सहयोग गर्न सक्छौं?",
  "Typing...": "लेख्दैछौं...",
  "Rooms and price": "कोठा र मूल्य",
  "Food menu": "खानाको मेनु",
  "Where are you?": "कहाँ पर्छ?",
  "How do I book?": "कसरी बुक गर्ने?",
  "One room, per night": "एक कोठा, एक रात",
  "We have # comfortable rooms with clean shared bathrooms, Wi-Fi and CCTV security.": "हामीसँग # वटा आरामदायी कोठा छन्। सफा साझा बाथरुम, Wi-Fi र सीसीटीभी सुरक्षा छ।",
  "Please call # for today's room price.": "आजको कोठाको मूल्यका लागि # मा फोन गर्नुहोस्।",
  "On our menu:": "हाम्रो मेनुमा:",
  "The Food menu page has every dish.": "सबै परिकार खानाको मेनु पृष्ठमा छन्।",
  "The Contact page has a Google Maps link. If you are not sure of the way, call us on # and we will guide you.": "सम्पर्क पृष्ठमा Google Maps को लिङ्क छ। बाटो थाहा नभए # मा फोन गर्नुहोस्, हामी बाटो बताइदिनेछौं।",
  "Open Book your stay and send us your dates. It is a request: we check that a room is free, then call you to confirm. You pay nothing online.": "“कोठा बुक गर्नुहोस्” पृष्ठ खोलेर आफ्ना मिति पठाउनुहोस्। यो अनुरोध हो: कोठा खाली छ कि छैन हेरेर हामी फोन गरी पक्का गर्छौं। अनलाइन केही तिर्नु पर्दैन।",
  "I am not sure about that.": "यसबारे मलाई पक्का थाहा भएन।",
  "Please call or WhatsApp us on #, and we will be happy to help.": "कृपया # मा फोन वा WhatsApp गर्नुहोस्, हामी खुसीसाथ सहयोग गर्नेछौं।",
};

// Phone numbers stay in 0-9, so they are easy to dial. Other numbers become Nepali.
export function translate(words, text) {
  const numbers = text.match(/\d+/g) || [];
  const key = text.replace(/\d+/g, "#");
  if (!Object.hasOwn(words, key)) return undefined;
  return words[key].replace(/#/g, () => {
    const number = numbers.shift();
    return number.length > 6 ? number : digits(number);
  });
}

// The server joins several problems with ". ", so each part is looked up too.
// Text that is not in the list stays as it is.
export function t(text) {
  const whole = translate(WORDS, text);
  if (whole != null) return whole;
  const parts = text.split(". ").map((part) => translate(WORDS, part));
  return parts.every((part) => part != null) ? `${parts.join("। ")}।` : text;
}
