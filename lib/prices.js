// Every price on the website has a short key, for example "breakfast/tea"

const slug = (text) =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const ROOM_KEY = "room";
export const itemKey = (category, item) => `${slug(category)}/${slug(item)}`;

export function priceKeys(site) {
  return [
    { key: ROOM_KEY, group: "Rooms", label: "One room, per night", price: site.rooms.price },
    ...site.menu.flatMap(({ category, items }) =>
      items.map((item) => ({
        key: itemKey(category, item.name),
        group: category,
        label: item.name,
        price: item.price,
      })),
    ),
  ];
}

// What the public website shows: content.js plus the admin panel's changes
export function siteWithSettings(site, settings) {
  const prices = Object.fromEntries(priceKeys(site).map((p) => [p.key, p.price]));
  for (const { key, price } of settings?.prices || []) {
    if (key in prices) prices[key] = price;
  }
  return { currency: site.currency, notice: settings?.notice || "", prices };
}
