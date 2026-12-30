// ============================================================
//  SITE CONTENT: edit this file to change text, phones, rooms,
//  facilities, and menu prices. Restart the server after changes.
//  price: a number (for example 150) or null to show "Ask us".
//  The menu, prices and notice can also be changed from the admin panel,
//  and what is saved there replaces what is written here.
// ============================================================

export const SITE = {
  name: "Mansarovar Guest House",
  nameNepali: "मानसरोवर गेस्ट हाउस",
  url: "https://www.mansarovarguesthouse.com.np",
  currency: "Rs.",
  phones: ["9868299553", "9845741399"],
  whatsapp: "9868299553",
  email: "guesthousemansarovar@gmail.com",
  facebook: "https://www.facebook.com/MansarovarGuestHouseNepal",
  instagram: "https://www.instagram.com/mansarovarguesthouse/",
  address: "Chhedagad-12, Managhat, Jajarkot, Karnali Province, Nepal",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=Mansarovar+Guest+House+Chhedagad+Jajarkot",

  rooms: {
    count: 5,
    price: null, // per room, per night
    highlights: [
      "Shared clean bathroom",
      "Wi-Fi access",
      "CCTV security",
      "Peaceful surroundings",
    ],
  },

  purposes: [
    "Holiday or vacation",
    "Municipality or office work",
    "Seminar or meeting",
    "Family or group visit",
    "Other",
  ],

  facilities: [
    {
      title: "Five Comfortable Rooms",
      text: "Five rooms with shared clean bathroom facilities, suitable for families, groups, and solo travellers.",
    },
    {
      title: "Riverside Dining",
      text: "An open dining space with a view of the river, for breakfast, lunch, and evening meals.",
    },
    {
      title: "Seminar Hall",
      text: "A hall for meetings, trainings, and small gatherings.",
    },
    {
      title: "Wi-Fi and CCTV",
      text: "Wi-Fi access and CCTV security for your peace of mind.",
    },
    {
      title: "Attached Shop",
      text: "Buy everyday items from the shop inside the guest house.",
    },
    {
      title: "Central Location",
      text: "In the municipality centre, convenient for municipality work and official visits.",
    },
  ],

  activities: [
    {
      title: "Campfire Nights",
      text: "Relax around a campfire in the evening.",
    },
    {
      title: "River Fishing",
      text: "Go fishing in the river next to the guest house.",
    },
    {
      title: "River Swimming",
      text: "Swim in the natural river.",
    },
    {
      title: "Short or Long Stays",
      text: "A comfortable base for weekend breaks or longer holidays.",
    },
  ],

  menu: [
    {
      category: "Breakfast",
      items: [
        { name: "Tea", price: null },
        { name: "Bread, biscuits and cookies", price: null },
        { name: "Chana anda (chickpea and egg)", price: null },
        { name: "Roti with tarkari", price: null },
        {
          name: "Packed breakfast to take home",
          price: null,
          note: "On request",
        },
      ],
    },
    {
      category: "Lunch and Dinner",
      items: [
        { name: "Dal bhat tarkari", price: null },
        { name: "Chicken curry", price: null },
        { name: "Local chicken", price: null },
        { name: "Meat dishes", price: null },
        { name: "Ramen noodles", price: null },
      ],
    },
    {
      category: "River Fish",
      items: [
        { name: "Local river fish curry", price: null },
        {
          name: "Fish dishes (different styles)",
          price: null,
          note: "Order in advance",
        },
      ],
    },
    {
      category: "Snacks and Tea",
      items: [
        { name: "Chowmein", price: null },
        { name: "Momo", price: null },
        { name: "Samosa", price: null },
        { name: "Chana", price: null },
        { name: "Tea with snacks", price: null },
      ],
    },
  ],

  shop: {
    text: "Our attached shop stocks daily items, so you can pick up what you need during your stay.",
  },
};
