// The text and structure of every public page.
// Facts (phones, rooms, menu, facilities) come from content.js.

const ENTITIES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
export const esc = (text) => String(text).replace(/[&<>"]/g, (c) => ENTITIES[c]);

const GREETING = "Namaste, I would like to ask about a stay at Mansarovar Guest House.";

export function links(site) {
  return {
    whatsapp: `https://wa.me/977${site.whatsapp}?text=${encodeURIComponent(GREETING)}`,
    tel: `tel:+977${site.phones[0]}`,
  };
}

const WIDTHS = [640, 1000, 1600, 2400];
const PHOTO = {
  "hotel-current": { w: 3344, h: 1882, alt: "Mansarovar Guest House, a two-storey yellow building with red timber posts, a balcony and its Nepali signboard, with forested hills behind" },
  "village-hd": { w: 2800, h: 1285, alt: "The village seen from the hillside above, with houses among green terraced fields beside a river" },
};

export function photo(name, sizes, { priority = false, className = "" } = {}) {
  const p = PHOTO[name];
  const set = (type) => WIDTHS.map((w) => `/assets/img/${name}-${w}.${type} ${w}w`).join(", ");
  return `<picture${className ? ` class="${className}"` : ""}>
  <source type="image/avif" srcset="${set("avif")}" sizes="${sizes}">
  <source type="image/webp" srcset="${set("webp")}" sizes="${sizes}">
  <img src="/assets/img/${name}-1600.jpg" width="${p.w}" height="${p.h}" alt="${esc(p.alt)}" ${priority ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}>
</picture>`;
}

const price = (site, value) =>
  `<span class="price">${value == null ? "Contact us" : `${esc(site.currency)} ${value}`}</span>`;

// main.js builds the same row in the browser when staff have changed the menu
const menuRow = (site, item) =>
  `<li><span class="dish">${esc(item.name)}${item.note ? ` <small>${esc(item.note)}</small>` : ""}</span>${item.price == null ? "" : price(site, item.price)}</li>`;

const list = (items, className) =>
  `<ul class="${className}">${items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`;

const pairs = (items) =>
  `<dl class="ledger">${items.map((i) => `<div><dt>${esc(i.title)}</dt><dd>${esc(i.text)}</dd></div>`).join("")}</dl>`;

const pageHead = (title, intro) => `<div class="page-head wrap">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> <span aria-hidden="true">/</span> <span aria-current="page">${esc(title)}</span></nav>
  <h1>${esc(title)}</h1>
  <p class="lead">${intro}</p>
</div>`;

const bookingBand = (site) => `<section class="band">
  <div class="wrap band-in">
    <div>
      <h2>Would you like to book a room?</h2>
      <p>Send us your dates. We will check availability and call you. No online payment is required.</p>
    </div>
    <div class="actions">
      <a class="btn btn-light" href="/booking/">Book your stay</a>
      <a class="btn btn-line-light" href="${links(site).whatsapp}" target="_blank" rel="noopener">WhatsApp us</a>
    </div>
  </div>
</section>`;

const menuBlocks = (site) =>
  site.menu
    .map(
      (group) => `<section class="menu-group">
  <h2>${esc(group.category)}</h2>
  <ul class="menu">${group.items.map((item) => menuRow(site, item)).join("")}</ul>
</section>`,
    )
    .join("");

const phoneLinks = (site, word = "and") =>
  site.phones.map((p) => `<a href="tel:+977${p}">${p}</a>`).join(` ${word} `);

export function faqs(site) {
  return [
    ["Is my booking confirmed when I submit the form?", "No. The form sends us a booking request. We then check whether a room is available. Your stay is confirmed only when we tell you that your request has been accepted."],
    ["How many rooms do you have?", `We have ${site.rooms.count} rooms. Bathrooms are shared and kept clean.`],
    ["How much does a room cost?", `For the current room rate, please call or send a WhatsApp message to ${site.phones[0]}. We will tell you the price before your booking is confirmed.`],
    ["Do I have to pay online?", "No. This website never asks for card or bank details."],
    ["Is Wi-Fi available?", "Yes, guests can use our Wi-Fi. The premises also have CCTV security."],
    ["Are meals available at the guest house?", "Yes. We serve khana sets, roti with curry, snacks, momo, chowmein, fried rice, tea, coffee and cold drinks."],
    ["Can I hold a meeting or training session?", "Yes. We have a hall for meetings, training sessions and group events. Please call us with your date and the number of participants."],
    ["How do I change or cancel my booking request?", "Please call us or send a WhatsApp message with your booking reference. Let us know as early as possible."],
  ];
}

export function pages(site) {
  const { whatsapp, tel } = links(site);
  const wa = `target="_blank" rel="noopener" href="${whatsapp}"`;
  const hidden = `<div class="hp" aria-hidden="true"><label>Website <input name="website" tabindex="-1" autocomplete="off"></label></div>`;
  const field = (label, control, { hint = "", full = false } = {}) =>
    `<label class="field${full ? " full" : ""}"><span>${label}${hint ? ` <small>${hint}</small>` : ""}</span>${control}</label>`;

  return [
    {
      path: "/",
      title: "Mansarovar Guest House | A peaceful stay near the river in Chhedagad, Jajarkot",
      description: "A peaceful guest house near the river in Managhat, Chhedagad-12, Jajarkot, with five rooms, Nepali meals, Wi-Fi and a seminar hall. Send your booking request online.",
      body: `<section class="hero">
  <div class="hero-text">
    <p class="nepali" lang="ne">${esc(site.nameNepali)}</p>
    <h1>A peaceful stay near the river in Chhedagad</h1>
    <p>Rest among green hills, enjoy freshly cooked Nepali meals and experience warm local hospitality.</p>
    <p class="years"><strong>${site.years}+</strong> <span>years in service</span></p>
    <div class="actions">
      <a class="btn btn-light" href="/booking/">Book your stay</a>
      <a class="btn btn-line-light" ${wa}>WhatsApp us</a>
    </div>
  </div>
  ${photo("hotel-current", "(min-width: 900px) 64vw, 100vw", { priority: true, className: "hero-photo" })}
</section>
<div class="rail" aria-hidden="true"></div>

<section class="section wrap split">
  <h2>Welcome to Mansarovar Guest House</h2>
  <div class="prose">
    <p>Mansarovar Guest House is in Managhat, Chhedagad-12, Jajarkot, close to the river and surrounded by hills. We offer comfortable rooms, delicious food and a warm Nepali welcome.</p>
    <p>For more than ${site.years} years, we have had the pleasure of welcoming guests to Chhedagad.</p>
    <p>Whether you are travelling with family, visiting for work or simply taking a break, you are most welcome here.</p>
    <p><a class="more" href="/about/">More about us</a></p>
  </div>
</section>

<section class="section tint">
  <div class="wrap split">
    <div>
      <h2>Comfortable rooms</h2>
      <p>We have ${site.rooms.count} rooms for families, friends and solo travellers. Bathrooms are shared and cleaned regularly.</p>
    </div>
    <div>
      ${list(site.rooms.highlights, "ticks")}
      <p class="rate">Room rate per night <span data-room-price>${price(site, site.rooms.price)}</span></p>
      <p><a class="more" href="/rooms/">View room details</a></p>
    </div>
  </div>
</section>

<section class="section wrap">
  <div class="split">
    <div>
      <h2>Fresh meals with a river view</h2>
      <p>Dine in our indoor hall, or sit outside and enjoy the view of the river. Choose a vegetarian, chicken, fish or egg khana set (a traditional Nepali meal), or something lighter, such as momo or chowmein.</p>
      <p><a class="more" href="/dining/">View the food menu</a></p>
    </div>
  <ul class="menu" id="homeMenu">${site.menu[0].items.slice(0, 4).map((i) => menuRow(site, i)).join("")}</ul>
  </div>
</section>

<figure class="village">
  ${photo("village-hd", "100vw")}
  <figcaption class="wrap"><h2>Discover Chhedagad</h2><p>Green terraced fields, a flowing river and hills on every side. <a href="/experiences/">See things to do</a></p></figcaption>
</figure>

<section class="section wrap">
  <h2>Facilities for a comfortable stay</h2>
  ${pairs(site.facilities.filter((f) => /Hall|Wi-Fi|Shop/.test(f.title)))}
  <p><a class="more" href="/facilities/">View all facilities</a></p>
</section>

<section class="section wrap" id="reviews" hidden>
  <h2>What our guests say</h2>
  <div class="reviews"></div>
  <p class="fine">Only guests who have completed a stay with us can write a review.</p>
</section>

<section class="section tint">
  <div class="wrap split">
    <div><h2>Where to find us</h2><p>${esc(site.address)}</p>
      <p><a class="more" href="${esc(site.mapsUrl)}" target="_blank" rel="noopener">View on Google Maps</a></p></div>
    <div class="faq">${faqs(site).slice(0, 3).map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}
      <p><a class="more" href="/faq/">View all questions</a></p></div>
  </div>
</section>
${bookingBand(site)}`,
    },
    {
      path: "/about/",
      title: "About us | Mansarovar Guest House, Jajarkot",
      description: "About Mansarovar Guest House, a peaceful place to stay near the river in Managhat, Chhedagad-12, Jajarkot, Karnali Province, Nepal.",
      heading: "About us",
      body: `${pageHead("About us", "A peaceful place to stay near the river, in the natural surroundings of Chhedagad.")}
<div class="wrap">${photo("hotel-current", "(min-width: 1200px) 1120px, 94vw", { priority: true, className: "wide-photo" })}</div>
<section class="section wrap split">
  <h2>Looking after our guests</h2>
  <div class="prose">
    <p>Mansarovar Guest House has been open for more than ${site.years} years. We do our best to give every guest a warm welcome.</p>
    <p>Some guests come for office work and others for a family trip. Some attend a training session or meeting, while others come for a few quiet days near the river. We want every stay to be comfortable.</p>
    <p>We have ${site.rooms.count} rooms and cook Nepali meals on site. Everyday essentials are available at our own shop.</p>
    <p>When we receive your booking request, we will call you about availability and the price. Your booking is confirmed only after that.</p>
  </div>
</section>
${bookingBand(site)}`,
    },
    {
      path: "/rooms/",
      title: "Rooms | Mansarovar Guest House, Chhedagad",
      description: "Five comfortable rooms with clean shared bathrooms, Wi-Fi and CCTV security in Chhedagad-12, Jajarkot. Send a booking request online.",
      heading: "Rooms",
      body: `${pageHead("Rooms", `We have ${site.rooms.count} comfortable rooms for families, friends and solo travellers.`)}
<section class="wrap room">
  <div>
    <h2>Included with your stay</h2>
    ${list(site.rooms.highlights, "ticks")}
  </div>
  <div class="room-rate">
    <p>Room rate per night</p>
    <p class="big"><span data-room-price>${price(site, site.rooms.price)}</span></p>
    <p>We will tell you the price before your booking is confirmed.</p>
    <a class="btn btn-main" href="/booking/">Request a room</a>
  </div>
</section>
<section class="section wrap split">
  <h2>Good to know</h2>
  <div class="prose">
    <p>Bathrooms are shared by all guests and are cleaned regularly.</p>
    <p>Travelling as a group? You can request all ${site.rooms.count} rooms in one booking.</p>
    <p>If you are travelling with young children or older guests, or expect to arrive late, please mention it under special requests so that we can prepare for you.</p>
  </div>
</section>`,
    },
    {
      path: "/facilities/",
      title: "Facilities | Mansarovar Guest House, Jajarkot",
      description: "Indoor and outdoor dining, seminar hall, Wi-Fi, CCTV security and an on-site shop at Mansarovar Guest House in Chhedagad, Jajarkot.",
      heading: "Facilities",
      body: `${pageHead("Facilities", "A range of facilities to make your stay comfortable.")}
<section class="wrap after-head">${pairs(site.facilities)}</section>
<section class="section wrap split">
  <h2>Planning a meeting or training session?</h2>
  <div class="prose"><p>Call ${phoneLinks(site, "or")} with your date and the number of participants. We can also arrange rooms and meals for your group.</p>
  <p><a class="more" href="/groups/">Send a group enquiry</a></p></div>
</section>
${bookingBand(site)}`,
    },
    {
      path: "/groups/",
      title: "Groups, seminars and training | Mansarovar Guest House, Jajarkot",
      description: "Plan a seminar, training session, meeting or group stay in Chhedagad, Jajarkot, with a hall, rooms and meals in one place. Send your enquiry online.",
      heading: "Groups and seminars",
      body: `${pageHead("Groups and seminars", "We have a hall, rooms and meals, all in one place. Send us the details of your event and we will call you to discuss it.")}
<div class="wrap book after-head">
  <form id="groupForm" class="form" novalidate>
    <fieldset><legend>Event details</legend><div class="fields">
      ${field("Type of event", `<select name="kind">${site.groups.kinds.map((k) => `<option value="${esc(k)}">${esc(k)}</option>`).join("")}</select>`, { full: true })}
      ${field("Start date", '<input name="date" type="date" required>', { full: true })}
      ${field("Number of days", '<input name="days" type="number" inputmode="numeric" min="1" max="60" value="1" required>')}
      ${field("Number of participants", '<input name="people" type="number" inputmode="numeric" min="1" max="500" required>')}
      <fieldset class="checks full"><legend>What do you need?</legend>${site.groups.needs.map((need, i) => `<label><input type="checkbox" name="need${i}" value="yes"><span>${esc(need)}</span></label>`).join("")}</fieldset>
    </div></fieldset>
    <fieldset><legend>Your details</legend><div class="fields">
      ${field("Your name", '<input name="name" required maxlength="100" autocomplete="name">')}
      ${field("Phone number", '<input name="phone" type="tel" required maxlength="20" autocomplete="tel">')}
      ${field("Name of organisation", '<input name="organisation" maxlength="120" autocomplete="organization">', { hint: "optional", full: true })}
      ${field("Special requests", '<textarea name="message" rows="3" maxlength="1000"></textarea>', { hint: "optional", full: true })}
    </div></fieldset>
    ${hidden}
    <button class="btn btn-main" type="submit">Send group enquiry</button>
    <p class="result" role="status"></p>
    <p class="fine">This is an enquiry, not a confirmed booking. We will call you to discuss dates, availability and the price. See our <a href="/privacy/">privacy policy</a>.</p>
  </form>
  <aside class="book-side">
    <h2>Good to know</h2>
    <p>We have ${site.rooms.count} rooms with shared bathrooms, a hall for your event, and indoor and outdoor dining areas.</p>
    <p>Would you prefer to speak to us? Call ${phoneLinks(site, "or")}, or <a ${wa}>send a WhatsApp message</a>.</p>
  </aside>
</div>`,
    },
    {
      path: "/dining/",
      title: "Food and drinks menu | Mansarovar Guest House, Chhedagad",
      description: "Khana sets, roti with curry, momo, chowmein, snacks and drinks, served indoors or outdoors with a river view in Chhedagad, Jajarkot.",
      heading: "Food and drinks",
      body: `${pageHead("Food and drinks", `Nepali meals, snacks, and hot and cold drinks, served indoors or outdoors with a river view. Call <a href="${tel}">${site.phones[0]}</a> for current prices.`)}
<div class="wrap menus after-head" id="fullMenu">${menuBlocks(site)}</div>
${bookingBand(site)}`,
    },
    {
      path: "/experiences/",
      title: "Things to do in Chhedagad | Mansarovar Guest House",
      description: "Enjoy campfire evenings, and fishing and swimming in the nearby river, during your stay at Mansarovar Guest House in Chhedagad-12, Jajarkot.",
      heading: "Things to do",
      body: `${pageHead("Things to do", "Days by the river, evenings around the fire.")}
<figure class="village village-first">${photo("village-hd", "100vw", { priority: true })}</figure>
<section class="section wrap">${pairs(site.activities)}
<p class="note">The river can change quickly, especially after rain. Please ask us about conditions before you swim or fish, and keep children with you at all times.</p></section>
${bookingBand(site)}`,
    },
    {
      path: "/booking/",
      title: "Book your stay | Mansarovar Guest House",
      description: "Send a booking request to Mansarovar Guest House in Chhedagad, Jajarkot. If a room is available, we will call you to confirm. No online payment is required.",
      heading: "Book your stay",
      body: `${pageHead("Book your stay", "Complete the form below to send a booking request. We will check availability and call you. Your stay is confirmed only after we accept your request.")}
<div class="wrap book after-head">
  <form id="bookingForm" class="form" novalidate>
    <p class="wake" id="wake" role="status" hidden></p>
    <fieldset><legend>Your stay</legend><div class="fields">
      ${field("Check-in", '<input name="checkIn" type="date" required>')}
      ${field("Check-out", '<input name="checkOut" type="date" required>')}
      <div class="field"><label for="guests">Guests</label><span class="stepper"><button type="button" data-step="-1" aria-label="Remove one guest">&minus;</button><input id="guests" name="guests" type="number" inputmode="numeric" min="1" max="30" value="2" required><button type="button" data-step="1" aria-label="Add one guest">+</button></span></div>
      ${field("Rooms", `<select name="rooms" required>${Array.from({ length: site.rooms.count }, (_, i) => `<option value="${i + 1}">${i + 1}</option>`).join("")}</select>`)}
      ${field("Purpose of visit", `<select name="purpose">${site.purposes.map((p) => `<option value="${esc(p)}">${esc(p)}</option>`).join("")}</select>`, { full: true })}
    </div></fieldset>
    <fieldset><legend>Your details</legend><div class="fields">
      ${field("Full name", '<input name="name" required maxlength="100" autocomplete="name">')}
      ${field("Phone number", '<input name="phone" type="tel" required maxlength="20" autocomplete="tel">')}
      ${field("Email", '<input name="email" type="email" maxlength="254" autocomplete="email">', { hint: "optional", full: true })}
      ${field("Special requests", '<textarea name="message" rows="3" maxlength="1000"></textarea>', { hint: "optional: for example, arrival time, meals or children", full: true })}
    </div></fieldset>
    ${hidden}
    <p class="errors" id="bookingError" role="alert" tabindex="-1" hidden></p>
    <button class="btn btn-main" type="submit">Send booking request</button>
    <p class="fine">No payment is required now. By sending this request, you agree to our <a href="/terms/">terms and conditions</a> and <a href="/privacy/">privacy policy</a>.</p>
    <noscript><p class="errors">This form requires JavaScript. Please call ${site.phones[0]} to book.</p></noscript>
  </form>
  <aside class="book-side">
    <div class="summary">
      ${photo("hotel-current", "(min-width: 900px) 340px, 92vw")}
      <div class="summary-in"><h2>Booking summary</h2><dl id="summary"></dl></div>
    </div>
    <h2>What happens next</h2>
    <ol class="next"><li>You send us your booking request.</li><li>We check availability and call you.</li><li>Your stay is confirmed once we accept your request by phone.</li></ol>
    <p>Would you prefer to speak to us? Call ${phoneLinks(site, "or")}, or <a ${wa}>send a WhatsApp message</a>.</p>
    <p>Have you already sent a request? <a href="/booking/status/">Check your booking</a>.</p>
  </aside>
</div>
<section id="bookingDone" class="wrap done" tabindex="-1" hidden>
  <div id="slip"></div>
  <p class="done-tip"><strong>Need a faster reply?</strong> You can also send these details to us on WhatsApp.</p>
  <div class="actions"><a class="btn btn-main" id="doneWhatsapp" target="_blank" rel="noopener" href="${whatsapp}">Send on WhatsApp</a>
  <button class="btn btn-line" type="button" data-print>Save or print</button>
  <a class="btn btn-line" href="/booking/status/">Check your booking</a></div>
</section>`,
    },
    {
      path: "/booking/status/",
      title: "Check your booking | Mansarovar Guest House",
      description: "Check the status of your booking request at Mansarovar Guest House with your reference and phone number.",
      heading: "Check your booking",
      noindex: true,
      body: `${pageHead("Check your booking", "Enter your booking reference and the phone number you used for the booking.")}
<div class="wrap narrow after-head"><form id="statusForm" class="form" novalidate>
  <div class="fields">
  ${field("Booking reference", '<input name="reference" required maxlength="20" placeholder="MG-1A2B3C" autocomplete="off" autocapitalize="characters">')}
  ${field("Phone number", '<input name="phone" type="tel" required maxlength="20" autocomplete="tel">')}
  </div>
  <button class="btn btn-main" type="submit">Check booking</button>
  <p class="result" role="status"></p>
</form>
<div id="slip" class="slip-space" aria-live="polite"></div>
<div class="actions" id="slipActions" hidden><button class="btn btn-line" type="button" data-print>Save or print</button> <a class="btn btn-line" ${wa}>WhatsApp us</a></div>
<form id="reviewForm" class="form slip-space" novalidate hidden>
  <h2>How was your stay?</h2>
  <div class="fields">
  <fieldset class="stars full"><legend>Your rating</legend>${[1, 2, 3, 4, 5].map((n) => `<label><input type="radio" name="stars" value="${n}" required><span aria-hidden="true">&#9733;</span><span class="sr">${n} star${n === 1 ? "" : "s"}</span></label>`).join("")}</fieldset>
  ${field("Your name", '<input name="name" required maxlength="60" autocomplete="given-name">', { hint: "will be shown with your review", full: true })}
  ${field("Your review", '<textarea name="text" rows="4" required minlength="10" maxlength="600"></textarea>', { full: true })}
  </div>
  <button class="btn btn-main" type="submit">Submit review</button>
  <p class="result" role="status"></p>
</form></div>`,
    },
    {
      path: "/contact/",
      title: "Contact and directions | Mansarovar Guest House",
      description: "Contact Mansarovar Guest House in Managhat, Chhedagad-12, Jajarkot, Nepal. Call 9868299553 or send a WhatsApp message.",
      heading: "Contact and directions",
      body: `${pageHead("Contact and directions", "Contact us about room availability and prices. For a quick reply, please call us or send a WhatsApp message.")}
<div class="wrap contact after-head">
  <dl class="ledger">
    <div><dt>Phone</dt><dd>${phoneLinks(site)}</dd></div>
    <div><dt>WhatsApp</dt><dd><a ${wa}>${site.whatsapp}</a></dd></div>
    <div><dt>Facebook</dt><dd><a href="${esc(site.facebook)}" target="_blank" rel="noopener">MansarovarGuestHouseNepal</a></dd></div>
    <div><dt>Instagram</dt><dd><a href="${esc(site.instagram)}" target="_blank" rel="noopener">MansarovarGuestHouse</a></dd></div>
    <div><dt>Email</dt><dd><a href="mailto:${esc(site.email)}">${esc(site.email)}</a></dd></div>
    <div><dt>Address</dt><dd>${esc(site.address)}</dd></div>
    <div><dt>Directions</dt><dd><a href="${esc(site.mapsUrl)}" target="_blank" rel="noopener">View on Google Maps</a>. If you need help finding us, please call and we will guide you.</dd></div>
  </dl>
  <form id="contactForm" class="form" novalidate>
    <h2>Send us a message</h2>
    <div class="fields">
    ${field("Your name", '<input name="name" required maxlength="100" autocomplete="name">')}
    ${field("Email", '<input name="email" type="email" required maxlength="254" autocomplete="email">')}
    ${field("Phone", '<input name="phone" type="tel" maxlength="20" autocomplete="tel">', { hint: "optional" })}
    ${field("Subject", '<input name="subject" maxlength="150">', { hint: "optional" })}
    ${field("Message", '<textarea name="message" rows="5" required maxlength="2000"></textarea>', { full: true })}
    </div>${hidden}
    <button class="btn btn-main" type="submit">Send message</button>
    <p class="result" role="status"></p>
  </form>
</div>
<section class="section tint"><div class="wrap split">
  <div><h2>News and offers</h2><p>We send emails only about festivals, special events and seasonal offers.</p></div>
  <form id="subForm" class="form plain" novalidate>${field("Email", '<input name="email" type="email" required maxlength="254" autocomplete="email">')}${hidden}
  <button class="btn btn-main" type="submit">Subscribe</button><p class="result" role="status"></p></form>
</div></section>`,
    },
    {
      path: "/faq/",
      title: "Frequently asked questions | Mansarovar Guest House",
      description: "Answers about booking, rooms, prices, Wi-Fi, meals and meetings at Mansarovar Guest House in Chhedagad, Jajarkot.",
      heading: "Frequently asked questions",
      body: `${pageHead("Frequently asked questions", `Can’t find the answer you need? Call us on <a href="${tel}">${site.phones[0]}</a>.`)}
<div class="wrap narrow faq after-head">${faqs(site).map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div>
${bookingBand(site)}`,
    },
    {
      path: "/privacy/",
      title: "Privacy policy | Mansarovar Guest House",
      description: "What personal information Mansarovar Guest House collects through this website and how it is used.",
      heading: "Privacy policy",
      body: `${pageHead("Privacy policy", "What personal information we collect through this website, and why.")}
<div class="wrap narrow prose after-head">
<h2>Information we collect</h2>
<p>When you request a booking, we collect your name, phone number, dates, number of guests and rooms, and purpose of visit. We also collect your email address and special requests if you provide them. When you send a message or group enquiry, or subscribe to our emails, we collect only the details you enter in that form.</p>
<h2>How we use it</h2>
<p>We use this information to answer your enquiries, arrange your stay and keep booking records. If you subscribe, we use your email address to send you news and offers. We do not sell your personal information.</p>
<h2>Where we store it</h2>
<p>Your information is stored in a password-protected online database. Only guest house staff and the people who maintain this website can access it. The companies that provide our website, database and email services process it on our behalf.</p>
<h2>AI chat assistant</h2>
<p>Questions you ask in the chat may be answered by Gemini, an AI service from Google. We remove phone numbers and email addresses before sending a question, and we do not save the chat. However, Google may keep and review messages to improve its services, so please do not enter private information. Questions from Europe are not sent to Google.</p>
<h2>Reviews</h2>
<p>If you write a review after your stay, we show your name, rating, review and the month of your stay on this website. You can ask us to remove your review at any time.</p>
<h2>Information on your device</h2>
<p>While you complete the booking form, your browser keeps a temporary copy so that you do not lose your details if the connection drops. The copy is removed when you send the request or close the tab. Your browser also remembers your choice of dark or light mode. This website does not use advertising or tracking cookies.</p>
<h2>How long we keep it</h2>
<p>We keep booking records for as long as they are needed to run the guest house and meet our tax and legal obligations. Messages are deleted when they are no longer needed.</p>
<h2>Viewing or deleting your information</h2>
<p>To view, correct or delete your information, or to stop receiving our emails, call or message us on ${site.phones[0]}.</p>
</div>`,
    },
    {
      path: "/terms/",
      title: "Terms and conditions | Mansarovar Guest House",
      description: "Terms for using this website and sending a booking request to Mansarovar Guest House.",
      heading: "Terms and conditions",
      body: `${pageHead("Terms and conditions", "The terms that apply when you use this website or send a booking request.")}
<div class="wrap narrow prose after-head">
<h2>Booking requests</h2>
<p>Submitting the form sends us a booking request. It does not confirm your booking. Your booking is confirmed only after we contact you and accept your request.</p>
<h2>Prices</h2>
<p>Prices shown on this website may change. The price that applies is the one we give you when we confirm your booking.</p>
<h2>Payment</h2>
<p>We do not take payments through this website. None of our forms ask for card or bank account details.</p>
<h2>Changes and cancellation</h2>
<p>If your travel plans change, please let us know as early as possible and give your booking reference. You can ask about cancellation terms when we confirm your booking.</p>
<h2>Complaints</h2>
<p>See <a href="/business/">Business details</a> for how to make a complaint or contact the proprietor.</p>
<h2>Governing law</h2>
<p>These terms are governed by the laws of Nepal.</p>
<h2>Your details</h2>
<p>Please give your correct name and a phone number we can reach you on. If we cannot contact you, we may not be able to hold a room.</p>
</div>`,
    },
    {
      path: "/business/",
      title: "Business details and complaints | Mansarovar Guest House",
      description: "Who runs Mansarovar Guest House, how to reach us, and how to make a complaint.",
      heading: "Business details",
      body: `${pageHead("Business details", "Official details of the guest house, and how to make a complaint.")}
<div class="wrap narrow after-head">
<dl class="ledger">
  <div><dt>Business</dt><dd>${esc(site.name)}</dd></div>
  <div><dt>Proprietor</dt><dd>${esc(site.proprietor)}</dd></div>
  ${site.registration ? `<div><dt>Registration</dt><dd>${esc(site.registration)}</dd></div>` : ""}
  ${site.pan ? `<div><dt>PAN</dt><dd>${esc(site.pan)}</dd></div>` : ""}
  <div><dt>Address</dt><dd>${esc(site.address)}</dd></div>
  <div><dt>Contact</dt><dd>${phoneLinks(site)}<br><a href="mailto:${esc(site.email)}">${esc(site.email)}</a></dd></div>
</dl>
<div class="prose"><h2>Complaints</h2>
<p>If you have a problem during your stay, please tell us and we will try to resolve it. You can also call us or email <a href="mailto:${esc(site.email)}">${esc(site.email)}</a> with your booking reference. The proprietor reads every complaint.</p></div>
</div>`,
    },
    {
      path: "/404.html",
      title: "Page not found | Mansarovar Guest House",
      description: "This page does not exist.",
      heading: "Page not found",
      noindex: true,
      body: `<div class="page-head wrap lost"><h1>Sorry, we could not find that page</h1><p class="lead">The link may be out of date. Please return to the <a href="/">home page</a> or <a href="/contact/">contact us</a>.</p></div>`,
    },
  ];
}
