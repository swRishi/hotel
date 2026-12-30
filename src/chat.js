// The chat window. Loaded only when a guest opens it.
// Common questions are answered from the website's own facts, without any AI.
export function openChat({ api, site, panel, button, t }) {
  const log = panel.querySelector(".chat-log");
  const form = panel.querySelector("form");
  const input = form.elements.message;
  const send = form.querySelector("button");
  const turns = [];

  // Google's free plan may not serve guests in Europe, so they get our own answers only
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
  const useAi = !/^(Europe\/|Atlantic\/(Reykjavik|Canary|Madeira|Azores|Faroe)|Asia\/Nicosia|Asia\/Famagusta|Arctic\/)/.test(zone);

  const stop = t(".");
  const contact = t(`Please call or WhatsApp us on ${site.phone}, and we will be happy to help.`);
  const price = site.roomPrice ? `${t("One room, per night")}: ${site.roomPrice}${stop}` : t(`Please call ${site.phone} for today's room price.`);
  const ANSWERS = [
    ["Rooms and price", /\b(room|price|cost|rate|kotha|kati)\b|कोठा|रुम|मूल्य|भाडा|कति/i, `${t(`We have ${site.rooms} comfortable rooms with clean shared bathrooms, Wi-Fi and CCTV security.`)} ${price}`],
    ["Food menu", /\b(food|menu|eat|khana|momo|dinner|lunch|breakfast)\b|खाना|खाजा|मेनु/i, `${t("On our menu:")} ${site.menu.join(", ")}${stop} ${t("The Food menu page has every dish.")}`],
    ["Where are you?", /\b(where|location|address|direction|map|kaha)\b|कहाँ|ठेगाना/i, `${site.address}${stop} ${t(`The Contact page has a Google Maps link. If you are not sure of the way, call us on ${site.phone} and we will guide you.`)}`],
    ["How do I book?", /\b(book|booking|reserve|reservation|available)\b|बुक/i, t("Open Book your stay and send us your dates. It is a request: we check that a room is free, then call you to confirm. You pay nothing online.")],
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
    answer ||= ANSWERS.find(([, words]) => words.test(text))?.[2] || `${t("I am not sure about that.")} ${contact}`;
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
  add(t("Namaste! Welcome to Mansarovar. How can we help you?"), "us");
  toggle(true);
  return toggle;
}
