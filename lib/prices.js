// Combines content.js with what staff saved in the admin panel

const slug = (text) =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const ROOM_KEY = "room";

// The menu staff saved, or the one in content.js if they have not saved one.
// Prices saved before the menu became editable are kept by their old keys.
export function currentMenu(site, settings) {
  if (settings?.menu?.length) return settings.menu;
  const saved = savedPrices(settings);
  return site.menu.map(({ category, items }) => ({
    category,
    items: items.map((item) => ({
      name: item.name,
      note: item.note || "",
      price: saved.get(`${slug(category)}/${slug(item.name)}`) ?? item.price,
    })),
  }));
}

export const roomPrice = (site, settings) =>
  savedPrices(settings).get(ROOM_KEY) ?? site.rooms.price;

function savedPrices(settings) {
  return new Map((settings?.prices || []).map((p) => [p.key, p.price]));
}

export function siteWithSettings(site, settings) {
  return {
    currency: site.currency,
    notice: settings?.notice || "",
    roomPrice: roomPrice(site, settings),
    menu: currentMenu(site, settings),
  };
}

const isPrice = (value) =>
  value === null || (typeof value === "number" && value >= 0 && value <= 1000000);
const text = (value, max) => (typeof value === "string" ? value.trim().slice(0, max) : "");

// Checks what the admin panel sent. Returns { error } or { menu, prices }.
export function readSettings(body) {
  if (!isPrice(body.roomPrice)) return { error: "The room price must be a number, zero or more" };
  if (!Array.isArray(body.menu) || !body.menu.length || body.menu.length > 15) {
    return { error: "The menu needs between 1 and 15 sections" };
  }
  const menu = [];
  for (const section of body.menu) {
    const category = text(section?.category, 60);
    const items = Array.isArray(section?.items) ? section.items : [];
    if (!category) return { error: "Every menu section needs a name" };
    if (!items.length || items.length > 60) return { error: `"${category}" needs between 1 and 60 dishes` };
    const clean = [];
    for (const item of items) {
      const name = text(item?.name, 80);
      if (!name) return { error: `A dish in "${category}" has no name` };
      if (!isPrice(item.price)) return { error: `The price of "${name}" must be a number, zero or more` };
      clean.push({ name, note: text(item.note, 80), price: item.price });
    }
    menu.push({ category, items: clean });
  }
  const prices = body.roomPrice === null ? [] : [{ key: ROOM_KEY, price: body.roomPrice }];
  return { menu, prices };
}
