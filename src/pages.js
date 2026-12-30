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
  `<span class="price">${value == null ? "Ask us" : `${esc(site.currency)} ${value}`}</span>`;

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
      <h2>We would love to host you</h2>
      <p>Share your dates and we will call you to confirm your stay. No online payment needed.</p>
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

const phoneLinks = (site) =>
  site.phones.map((p) => `<a href="tel:+977${p}">${p}</a>`).join(" and ");

export function faqs(site) {
  return [
    ["Is my booking confirmed as soon as I send the form?", "No. The form sends us a request. We check that a room is free and call you on the number you give. Your stay is confirmed only when we tell you so."],
    ["How many rooms do you have?", `We have ${site.rooms.count} rooms. They use shared bathrooms, which we keep clean.`],
    ["How much does a room cost?", `Please call or send a WhatsApp message to ${site.phones[0]} for the current rate. We will tell you the price before you confirm.`],
    ["Do I have to pay online?", "No. This website never asks for card or bank details."],
    ["Is there Wi-Fi?", "Yes. Guests can use our Wi-Fi, and the property has CCTV security."],
    ["Can I eat at the guest house?", "Yes. We serve khana sets, roti tarkari, snacks, momo, chowmein, fried rice, and hot and cold drinks."],
    ["Can you host a meeting or training?", "Yes. We have a hall for meetings, trainings and gatherings. Call us with your date and the number of people."],
    ["How do I change or cancel a request?", "Call us or send a WhatsApp message with your booking reference. Please tell us as early as you can."],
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
      title: "Mansarovar Guest House | Peaceful riverside stay in Chhedagad, Jajarkot",
      description: "A beautiful, peaceful riverside guest house in Chhedagad-12, Managhat, Jajarkot. Five rooms, Nepali meals, Wi-Fi and a seminar hall. Request your booking online.",
      body: `<section class="hero">
  <div class="hero-text">
    <p class="nepali" lang="ne">${esc(site.nameNepali)}</p>
    <h1>A peaceful riverside stay in Chhedagad</h1>
    <p>Relax, refresh and feel at home, beside the river and surrounded by green hills.</p>
    <p class="years"><strong>${site.years}+</strong> <span>years of service</span></p>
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
    <p>Mansarovar is a beautiful and peaceful retreat in Managhat, Chhedagad-12, Jajarkot. Surrounded by green hills and set beside the river, we offer comfortable rooms, delicious meals and warm Nepali hospitality.</p>
    <p>For more than ${site.years} years, we have welcomed guests to our home by the river.</p>
    <p>Whether you are visiting with family, coming for work or simply here to relax, you will always feel at home.</p>
    <p><a class="more" href="/about/">Our story and welcome</a></p>
  </div>
</section>

<section class="section tint">
  <div class="wrap split">
    <div>
      <h2>Rest well in our rooms</h2>
      <p>${site.rooms.count} comfortable rooms with clean shared bathrooms, ready for families, friends and solo travellers.</p>
    </div>
    <div>
      ${list(site.rooms.highlights, "ticks")}
      <p class="rate">One room, per night <span data-room-price>${price(site, site.rooms.price)}</span></p>
      <p><a class="more" href="/rooms/">See room details</a></p>
    </div>
  </div>
</section>

<section class="section wrap">
  <div class="split">
    <div>
      <h2>Fresh food with a river view</h2>
      <p>Sit in our open dining space, watch the river and enjoy a meal cooked fresh for you. Choose a veg, chicken, fish or egg khana set, or something lighter like momo and chowmein.</p>
      <p><a class="more" href="/dining/">See our food menu</a></p>
    </div>
  <ul class="menu" id="homeMenu">${site.menu[0].items.slice(0, 4).map((i) => menuRow(site, i)).join("")}</ul>
  </div>
</section>

<figure class="village">
  ${photo("village-hd", "100vw")}
  <figcaption class="wrap"><h2>Discover our beautiful valley</h2><p>Green terraced fields, a clear river and hills on every side. <a href="/experiences/">What you can do here</a></p></figcaption>
</figure>

<section class="section wrap">
  <h2>Everything for an easy stay</h2>
  ${pairs(site.facilities.filter((f) => /Hall|Wi-Fi|Shop/.test(f.title)))}
  <p><a class="more" href="/facilities/">All facilities</a></p>
</section>

<section class="section wrap" id="reviews" hidden>
  <h2>What our guests say</h2>
  <div class="reviews"></div>
  <p class="fine">Only guests who booked here and finished their stay can write a review.</p>
</section>

<section class="section tint">
  <div class="wrap split">
    <div><h2>Easy to find, happy to welcome you</h2><p>${esc(site.address)}</p>
      <p><a class="more" href="${esc(site.mapsUrl)}" target="_blank" rel="noopener">Open in Google Maps</a></p></div>
    <div class="faq">${faqs(site).slice(0, 3).map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}
      <p><a class="more" href="/faq/">More questions</a></p></div>
  </div>
</section>
${bookingBand(site)}`,
    },
    {
      path: "/about/",
      title: "About us | Mansarovar Guest House, Jajarkot",
      description: "Mansarovar Guest House is a beautiful, peaceful riverside guest house in Managhat, Chhedagad-12, Jajarkot, Karnali Province, Nepal.",
      heading: "About us",
      body: `${pageHead("About us", "A beautiful, peaceful place to stay by the river in Managhat, in the centre of Chhedagad municipality.")}
<div class="wrap">${photo("hotel-current", "(min-width: 1200px) 1120px, 94vw", { priority: true, className: "wide-photo" })}<p class="fine">Photo edited to show the guest house as it looks today.</p></div>
<section class="section wrap split">
  <h2>Every guest is family</h2>
  <div class="prose">
    <p>We have been in service for more than ${site.years} years, and we still look after every guest like family.</p>
    <p>Whether you are here for office work, a family trip, a training in our hall or a quiet break by the river, we want you to feel at home from the first Namaste.</p>
    <p>Settle into one of our ${site.rooms.count} comfortable rooms, enjoy fresh Nepali meals, and find everyday items in our attached shop.</p>
    <p>Send us your dates and one of us will call you personally to welcome you and confirm your stay.</p>
  </div>
</section>
${bookingBand(site)}`,
    },
    {
      path: "/rooms/",
      title: "Rooms | Mansarovar Guest House, Chhedagad",
      description: "Five comfortable rooms with clean shared bathrooms, Wi-Fi and CCTV security in Chhedagad-12, Jajarkot. Request a booking online.",
      heading: "Rooms",
      body: `${pageHead("Rooms", `${site.rooms.count} comfortable, peaceful rooms where families, friends and solo travellers can truly rest.`)}
<section class="wrap room">
  <div>
    <h2>What every room includes</h2>
    ${list(site.rooms.highlights, "ticks")}
  </div>
  <div class="room-rate">
    <p>One room, per night</p>
    <p class="big"><span data-room-price>${price(site, site.rooms.price)}</span></p>
    <p>We confirm the price with you before you accept the booking.</p>
    <a class="btn btn-main" href="/booking/">Request a room</a>
  </div>
</section>
<section class="section wrap split">
  <h2>Good to know</h2>
  <div class="prose">
    <p>Our bathrooms are shared between rooms, and we keep them clean.</p>
    <p>Coming together? Groups can request all ${site.rooms.count} rooms in one booking.</p>
    <p>Tell us about small children, older guests or a late arrival in the notes, so everything is ready when you arrive.</p>
  </div>
</section>`,
    },
    {
      path: "/facilities/",
      title: "Facilities | Mansarovar Guest House, Jajarkot",
      description: "Riverside dining, seminar hall, Wi-Fi, CCTV security and an attached shop at Mansarovar Guest House in Chhedagad, Jajarkot.",
      heading: "Facilities",
      body: `${pageHead("Facilities", "Thoughtful comforts to make your stay easy and happy.")}
<section class="wrap after-head">${pairs(site.facilities)}</section>
<section class="section wrap split">
  <h2>Planning a meeting or training?</h2>
  <div class="prose"><p>Call ${phoneLinks(site)} with your date and the number of people. We can arrange rooms and meals for your group at the same time.</p>
  <p><a class="more" href="/groups/">Send a group enquiry</a></p></div>
</section>
${bookingBand(site)}`,
    },
    {
      path: "/groups/",
      title: "Groups, seminars and trainings | Mansarovar Guest House, Jajarkot",
      description: "Plan a seminar, training, meeting or group stay in Chhedagad, Jajarkot. Hall, rooms and riverside meals in one place. Send your enquiry online.",
      heading: "Groups and seminars",
      body: `${pageHead("Groups and seminars", "Hall, rooms and fresh meals in one place, beside the river. Tell us your plan and we will call you.")}
<div class="wrap book after-head">
  <form id="groupForm" class="form" novalidate>
    <fieldset><legend>Your plan</legend><div class="fields">
      ${field("Type of group", `<select name="kind">${site.groups.kinds.map((k) => `<option value="${esc(k)}">${esc(k)}</option>`).join("")}</select>`, { full: true })}
      ${field("Start date", '<input name="date" type="date" required>', { full: true })}
      ${field("Number of days", '<input name="days" type="number" inputmode="numeric" min="1" max="60" value="1" required>')}
      ${field("Number of people", '<input name="people" type="number" inputmode="numeric" min="1" max="500" required>')}
      <fieldset class="checks full"><legend>What do you need?</legend>${site.groups.needs.map((need, i) => `<label><input type="checkbox" name="need${i}" value="yes"><span>${esc(need)}</span></label>`).join("")}</fieldset>
    </div></fieldset>
    <fieldset><legend>Your details</legend><div class="fields">
      ${field("Your name", '<input name="name" required maxlength="100" autocomplete="name">')}
      ${field("Phone number", '<input name="phone" type="tel" required maxlength="20" autocomplete="tel">')}
      ${field("Office or organisation", '<input name="organisation" maxlength="120" autocomplete="organization">', { hint: "optional", full: true })}
      ${field("Notes", '<textarea name="message" rows="3" maxlength="1000"></textarea>', { hint: "optional", full: true })}
    </div></fieldset>
    ${hidden}
    <button class="btn btn-main" type="submit">Send group enquiry</button>
    <p class="result" role="status"></p>
    <p class="fine">This is an enquiry, not a booking. We will call you to agree on the dates and price. See our <a href="/privacy/">privacy policy</a>.</p>
  </form>
  <aside class="book-side">
    <h2>Good to know</h2>
    <p>We have ${site.rooms.count} rooms with shared bathrooms, a hall for your programme and open riverside dining.</p>
    <p>Prefer to talk? Call ${phoneLinks(site)}, or <a ${wa}>send a WhatsApp message</a>.</p>
  </aside>
</div>`,
    },
    {
      path: "/dining/",
      title: "Food and drinks menu | Mansarovar Guest House, Chhedagad",
      description: "Khana sets, roti tarkari, momo, chowmein, snacks and drinks, served in an open riverside dining space in Chhedagad, Jajarkot.",
      heading: "Food and drinks",
      body: `${pageHead("Food and drinks", `Hearty khana, hot tea and cold drinks, served fresh beside the river. Call <a href="${tel}">${site.phones[0]}</a> for today's prices.`)}
<div class="wrap menus after-head" id="fullMenu">${menuBlocks(site)}</div>
${bookingBand(site)}`,
    },
    {
      path: "/experiences/",
      title: "Things to do in Chhedagad | Mansarovar Guest House",
      description: "Campfires, river fishing and swimming beside Mansarovar Guest House in the village of Chhedagad-12, Jajarkot, Karnali Province.",
      heading: "Things to do",
      body: `${pageHead("Things to do", "Sunny days by the river, warm evenings around the fire.")}
<figure class="village village-first">${photo("village-hd", "100vw", { priority: true })}</figure>
<section class="section wrap">${pairs(site.activities)}
<p class="note">Rivers change quickly, especially after rain. Ask us about the water before you swim or fish, and keep children close.</p></section>
${bookingBand(site)}`,
    },
    {
      path: "/booking/",
      title: "Book your stay | Mansarovar Guest House",
      description: "Send a booking request to Mansarovar Guest House in Chhedagad, Jajarkot. We call you to confirm. No online payment.",
      heading: "Book your stay",
      body: `${pageHead("Book your stay", "We are excited to welcome you. Send your request, and we will check that a room is free and call you to confirm.")}
<div class="wrap book after-head">
  <form id="bookingForm" class="form" novalidate>
    <p class="wake" id="wake" role="status" hidden></p>
    <fieldset><legend>Your stay</legend><div class="fields">
      ${field("Check-in", '<input name="checkIn" type="date" required>')}
      ${field("Check-out", '<input name="checkOut" type="date" required>')}
      <div class="field"><label for="guests">Guests</label><span class="stepper"><button type="button" data-step="-1" aria-label="One guest fewer">&minus;</button><input id="guests" name="guests" type="number" inputmode="numeric" min="1" max="30" value="2" required><button type="button" data-step="1" aria-label="One more guest">+</button></span></div>
      ${field("Rooms", `<select name="rooms" required>${Array.from({ length: site.rooms.count }, (_, i) => `<option value="${i + 1}">${i + 1}</option>`).join("")}</select>`)}
      ${field("Reason for your visit", `<select name="purpose">${site.purposes.map((p) => `<option value="${esc(p)}">${esc(p)}</option>`).join("")}</select>`, { full: true })}
    </div></fieldset>
    <fieldset><legend>Your details</legend><div class="fields">
      ${field("Full name", '<input name="name" required maxlength="100" autocomplete="name">')}
      ${field("Phone number", '<input name="phone" type="tel" required maxlength="20" autocomplete="tel">')}
      ${field("Email", '<input name="email" type="email" maxlength="254" autocomplete="email">', { hint: "optional", full: true })}
      ${field("Notes", '<textarea name="message" rows="3" maxlength="1000"></textarea>', { hint: "optional: arrival time, food, children", full: true })}
    </div></fieldset>
    ${hidden}
    <p class="errors" id="bookingError" role="alert" tabindex="-1" hidden></p>
    <button class="btn btn-main" type="submit">Send booking request</button>
    <p class="fine">No payment now. By sending this you agree to our <a href="/terms/">terms</a> and <a href="/privacy/">privacy policy</a>.</p>
    <noscript><p class="errors">The form needs JavaScript. Please call ${site.phones[0]} to book.</p></noscript>
  </form>
  <aside class="book-side">
    <div class="summary">
      ${photo("hotel-current", "(min-width: 900px) 340px, 92vw")}
      <div class="summary-in"><h2>Booking summary</h2><dl id="summary"></dl></div>
    </div>
    <h2>What happens next</h2>
    <ol class="next"><li>You send the request.</li><li>We check that a room is free and call you.</li><li>Your stay is confirmed. Come and relax!</li></ol>
    <p>Prefer to talk? Call ${phoneLinks(site)}, or <a ${wa}>send a WhatsApp message</a>.</p>
    <p>Already sent a request? <a href="/booking/status/">Check your booking</a>.</p>
  </aside>
</div>
<section id="bookingDone" class="wrap done" tabindex="-1" hidden>
  <div id="slip"></div>
  <p class="done-tip"><strong>One last tap:</strong> send your booking to us on WhatsApp, and we can answer you faster.</p>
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
      body: `${pageHead("Check your booking", "Use the reference we gave you and the phone number you booked with.")}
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
  <fieldset class="stars full"><legend>Your stars</legend>${[1, 2, 3, 4, 5].map((n) => `<label><input type="radio" name="stars" value="${n}" required><span aria-hidden="true">&#9733;</span><span class="sr">${n} star${n === 1 ? "" : "s"}</span></label>`).join("")}</fieldset>
  ${field("Your name", '<input name="name" required maxlength="60" autocomplete="given-name">', { hint: "shown with the review", full: true })}
  ${field("Your review", '<textarea name="text" rows="4" required minlength="10" maxlength="600"></textarea>', { full: true })}
  </div>
  <button class="btn btn-main" type="submit">Send review</button>
  <p class="result" role="status"></p>
</form></div>`,
    },
    {
      path: "/contact/",
      title: "Contact and directions | Mansarovar Guest House",
      description: "Call 9868299553, send a WhatsApp message or find Mansarovar Guest House in Chhedagad-12, Managhat, Jajarkot, Nepal.",
      heading: "Contact and directions",
      body: `${pageHead("Contact and directions", "Namaste! We are happy to help. Call or WhatsApp us for the quickest reply.")}
<div class="wrap contact after-head">
  <dl class="ledger">
    <div><dt>Phone</dt><dd>${phoneLinks(site)}</dd></div>
    <div><dt>WhatsApp</dt><dd><a ${wa}>${site.whatsapp}</a></dd></div>
    <div><dt>Facebook</dt><dd><a href="${esc(site.facebook)}" target="_blank" rel="noopener">MansarovarGuestHouseNepal</a></dd></div>
    <div><dt>Instagram</dt><dd><a href="${esc(site.instagram)}" target="_blank" rel="noopener">MansarovarGuestHouse</a></dd></div>
    <div><dt>Email</dt><dd><a href="mailto:${esc(site.email)}">${esc(site.email)}</a></dd></div>
    <div><dt>Address</dt><dd>${esc(site.address)}</dd></div>
    <div><dt>Directions</dt><dd><a href="${esc(site.mapsUrl)}" target="_blank" rel="noopener">Open in Google Maps</a>. If you are not sure of the way, call us and we will guide you.</dd></div>
  </dl>
  <form id="contactForm" class="form" novalidate>
    <h2>Send a message</h2>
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
  <div><h2>News and offers</h2><p>We write only when there is a festival, an event or a seasonal discount.</p></div>
  <form id="subForm" class="form plain" novalidate>${field("Email", '<input name="email" type="email" required maxlength="254" autocomplete="email">')}${hidden}
  <button class="btn btn-main" type="submit">Subscribe</button><p class="result" role="status"></p></form>
</div></section>`,
    },
    {
      path: "/faq/",
      title: "Questions and answers | Mansarovar Guest House",
      description: "Answers about booking, rooms, prices, Wi-Fi, meals and meetings at Mansarovar Guest House in Chhedagad, Jajarkot.",
      heading: "Questions and answers",
      body: `${pageHead("Questions and answers", `If yours is not here, call <a href="${tel}">${site.phones[0]}</a>.`)}
<div class="wrap narrow faq after-head">${faqs(site).map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div>
${bookingBand(site)}`,
    },
    {
      path: "/privacy/",
      title: "Privacy policy | Mansarovar Guest House",
      description: "What personal information Mansarovar Guest House collects through this website and how it is used.",
      heading: "Privacy policy",
      body: `${pageHead("Privacy policy", "What we collect through this website, and why.")}
<div class="wrap narrow prose after-head">
<h2>What we collect</h2>
<p>When you request a booking: your name, phone number, dates, number of guests and rooms, reason for your visit, and your email and notes if you add them. When you send a message or a group enquiry, or subscribe: the details you type into that form.</p>
<h2>How we use it</h2>
<p>We use it to answer you, arrange your stay and keep a record of bookings. If you subscribe, we use your email to send news and offers. We do not sell your information.</p>
<h2>Where it is kept</h2>
<p>Records are stored in a password-protected online database that only guest house staff and the people who maintain this website can open. Companies that host the website, the database and our email alerts process the information for us.</p>
<h2>The chat helper</h2>
<p>Questions you type in the chat window may be answered by Google Gemini, an AI service. We remove phone numbers and email addresses first, and we do not save the chat. Google may keep and review the messages to improve its products, so please do not type private details. If you are in Europe, your messages are not sent to Google.</p>
<h2>Reviews</h2>
<p>If you write a review after your stay, we show your stars, your words, the name you typed and the month of your stay on this website. Ask us at any time to remove it.</p>
<h2>On your device</h2>
<p>While you fill in the booking form, your browser keeps a temporary copy so you do not lose it if the connection drops. It is removed when the request is sent or you close the tab. If you choose dark or light mode, your browser remembers it. This website has no advertising or tracking cookies.</p>
<h2>How long we keep it</h2>
<p>We keep booking records for as long as we need them to run the guest house and meet our tax and legal duties. We delete messages when they are no longer needed.</p>
<h2>Seeing or removing your details</h2>
<p>Call or message us on ${site.phones[0]} to see, correct or delete your information, or to stop our emails.</p>
</div>`,
    },
    {
      path: "/terms/",
      title: "Terms and conditions | Mansarovar Guest House",
      description: "Terms for using this website and sending a booking request to Mansarovar Guest House.",
      heading: "Terms and conditions",
      body: `${pageHead("Terms and conditions", "Simple terms for this website and for booking requests.")}
<div class="wrap narrow prose after-head">
<h2>Booking requests</h2>
<p>The booking form sends a request. It is not a confirmed reservation. Your stay is confirmed only after we contact you and accept it.</p>
<h2>Prices</h2>
<p>Prices on this website can change. The price that applies is the one we confirm with you.</p>
<h2>Payment</h2>
<p>We do not take payment through this website, and we never ask for card or bank details in a form here.</p>
<h2>Changes and cancellation</h2>
<p>If your plans change, call or message us as early as you can with your booking reference. Ask us about any cancellation terms when we confirm your stay.</p>
<h2>Complaints</h2>
<p>See <a href="/business/">Business details</a> for how to reach the proprietor.</p>
<h2>Law</h2>
<p>These terms follow the laws of Nepal.</p>
<h2>Your details</h2>
<p>Please give a correct name and a phone number we can reach. We may not be able to hold a room if we cannot contact you.</p>
</div>`,
    },
    {
      path: "/business/",
      title: "Business details and complaints | Mansarovar Guest House",
      description: "Who runs Mansarovar Guest House, how to reach us, and how to make a complaint.",
      heading: "Business details",
      body: `${pageHead("Business details", "Who we are, and how to tell us if something is not right.")}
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
<p>If something is not right, please tell us during your stay so we can fix it. You can also call us or write to <a href="mailto:${esc(site.email)}">${esc(site.email)}</a> with your booking reference. The proprietor reads every complaint.</p></div>
</div>`,
    },
    {
      path: "/404.html",
      title: "Page not found | Mansarovar Guest House",
      description: "This page does not exist.",
      heading: "Page not found",
      noindex: true,
      body: `<div class="page-head wrap lost"><h1>We could not find that page</h1><p class="lead">The link may be old. You can go back to the <a href="/">home page</a> or <a href="/contact/">contact us</a>.</p></div>`,
    },
  ];
}
