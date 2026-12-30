// The chat window. Loaded only when a guest opens it.
// Common questions are answered from the website's own facts, without any AI.
export function openChat({ api, site, panel, button, t }) {
  const log = panel.querySelector(".chat-log");
  const form = panel.querySelector("form");
  const input = form.elements.message;
  const send = form.querySelector("button");
  const turns = [];
  log.replaceChildren();

  // Google's free plan may not serve guests in Europe, so they get our own answers only
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
  const useAi = !/^(Europe\/|Atlantic\/(Reykjavik|Canary|Madeira|Azores|Faroe)|Asia\/Nicosia|Asia\/Famagusta|Arctic\/)/.test(zone);

  const stop = t(".");
  const contact = t(`Please call us or send a WhatsApp message to ${site.phone}, and we will be happy to help.`);
  const price = site.roomPrice ? `${t("Room rate per night")}: ${site.roomPrice}${stop}` : t(`Please call ${site.phone} for the current room rate.`);
  const ANSWERS = [
    ["Rooms and rates", /\b(room|price|cost|rate|kotha|kati)\b|कोठा|रुम|मूल्य|भाडा|कति/i, `${t(`We have ${site.rooms} comfortable rooms with clean shared bathrooms, Wi-Fi and CCTV security.`)} ${price}`],
    ["Food menu", /\b(food|menu|eat|khana|momo|dinner|lunch|breakfast)\b|खाना|खाजा|मेनु/i, `${t("Our menu includes:")} ${site.menu.join(", ")}${stop} ${t("You can see the full list on the Food menu page.")}`],
    ["Where are you located?", /\b(where|location|address|direction|map|kaha)\b|कहाँ|ठेगाना/i, `${site.address}${stop} ${t(`There is a Google Maps link on the Contact page. If you need help finding us, call ${site.phone} and we will guide you.`)}`],
    ["How do I book?", /\b(book|booking|reserve|reservation|available)\b|बुक/i, t("Go to the Book your stay page and send us your dates. This is only a booking request. We will check availability and call you to confirm. No online payment is required.")],
  ];

  function add(text, who) {
    const p = document.createElement("p");
    p.className = `msg ${who}`;
    p.textContent = text;
    log.append(p);
    log.scrollTop = log.scrollHeight;
    return p;
  }

  async function reply(text, ready) {
    add(text, "me");
    turns.push({ role: "user", text });
    const waiting = add(t("Typing..."), "us");
    send.disabled = true;
    let answer = ready;
    if (!answer && useAi) {
      try {
        const res = await fetch(`${api}/api/chat`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "X-Requested-With": "fetch" },
          body: JSON.stringify({ turns }),
          signal: AbortSignal.timeout(60000),
        });
        if (res.ok) answer = (await res.json()).text;
      } catch { /* our own answers are used below */ }
    }
    answer ||= ANSWERS.find(([, words]) => words.test(text))?.[2] || `${t("I am sorry, I am not sure about that.")} ${contact}`;
    turns.push({ role: "model", text: answer });
    waiting.textContent = answer;
    log.scrollTop = log.scrollHeight;
    send.disabled = false;
    if (!ready) input.focus();
  }

  const quick = panel.querySelector(".chat-quick");
  ANSWERS.forEach(([english, , answer]) => {
    const label = t(english);
    const b = document.createElement("button");
    Object.assign(b, { type: "button", textContent: label, onclick: () => reply(label, answer) });
    quick.append(b);
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text || send.disabled) return;
    input.value = "";
    reply(text);
  });
  const toggle = (open) => {
    panel.hidden = !open;
    (open ? input : button).focus();
  };
  panel.querySelector(".chat-close").addEventListener("click", () => toggle(false));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !panel.hidden) toggle(false); });
  add(t("Namaste! Welcome to Mansarovar Guest House. How can we help you?"), "us");
  toggle(true);
  return toggle;
}
