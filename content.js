// ============================================================
//  SITE CONTENT: edit this file to change text, phones, rooms,
//  facilities, and menu prices. Restart the server after changes.
//  price: a number (for example 150) or null to show no price.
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
  proprietor: "Prem Khatri",
  years: 23, // years in service, shown as "23+ years"
  // Shown on the Business details page once filled in, for example "123456789"
  pan: "609104444",
  registration: null,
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

  // Choices in the group enquiry form
  groups: {
    kinds: ["Seminar or meeting", "Training", "Family or group visit", "Other"],
    needs: ["Hall", "Rooms", "Meals"],
  },

  facilities: [
    {
      title: "Five Comfortable Rooms",
      text: "Peaceful rooms with clean shared bathrooms, lovely for families, groups and solo travellers.",
    },
    {
      title: "Indoor and Outdoor Dining",
      text: "Eat in our indoor dining hall, or sit outside and enjoy a lovely view of the river with your meal.",
    },
    {
      title: "Seminar Hall",
      text: "A welcoming hall for your meetings, trainings and gatherings.",
    },
    {
      title: "Wi-Fi and CCTV",
      text: "Stay connected, and rest easy with CCTV security.",
    },
    {
      title: "Attached Shop",
      text: "Everyday items close at hand, right inside the guest house.",
    },
    {
      title: "Central Location",
      text: "In the municipality centre, so your work and official visits are close by.",
    },
  ],

  activities: [
    {
      title: "Campfire Nights",
      text: "Share stories and laughter around a warm fire under the evening sky.",
    },
    {
      title: "River Fishing",
      text: "Spend a relaxed day fishing in the river near the guest house.",
    },
    {
      title: "River Swimming",
      text: "Cool off in the fresh, natural river.",
    },
    {
      title: "Short or Long Stays",
      text: "Come for a weekend or stay longer. You are always welcome.",
    },
  ],

  // Alcohol is left out on purpose: Nepal restricts advertising it. See docs/LEGAL.md
  menu: [
    {
      category: "Khana Sets",
      items: [
        { name: "Veg Khana Set", price: null },
        { name: "Chicken Khana Set", price: null },
        { name: "Fish Khana Set", price: null },
        { name: "Egg Khana Set", price: null },
      ],
    },
    {
      category: "Roti and Tarkari",
      items: [
        { name: "Roti Tarkari", price: null },
        { name: "Roti Fish Curry", price: null },
        { name: "Roti Chicken Curry", price: null },
        { name: "Roti Omelette", price: null },
      ],
    },
    {
      category: "Khaja and Snacks",
      items: [
        { name: "Chana", price: null },
        { name: "Chana Anda", price: null },
        { name: "Samosa", price: null },
        { name: "Pakoda", price: null },
        { name: "Chauchau Sadheko", price: null },
        { name: "Aloo Fry", price: null },
      ],
    },
    {
      category: "Momo, Chowmein and Rice",
      items: [
        { name: "Veg Chowmein", price: null },
        { name: "Chicken Chowmein", price: null },
        { name: "Veg Momo", price: null },
        { name: "Chicken Momo", price: null },
        { name: "Fried Rice", price: null },
      ],
    },
    {
      category: "Tea and Coffee",
      items: [
        { name: "Milk Tea", price: null },
        { name: "Black Tea", price: null },
        { name: "Lemon Tea", price: null },
        { name: "Milk Coffee", price: null },
        { name: "Black Coffee", price: null },
      ],
    },
    {
      category: "Cold Drinks",
      items: [
        { name: "Coke", price: null },
        { name: "Fanta", price: null },
        { name: "Sprite", price: null },
        { name: "Mineral Water", price: null },
        { name: "Fresh Juice", price: null },
        { name: "Lassi", price: null },
        { name: "Mountain Dew", price: null },
        { name: "Red Bull", price: null },
        { name: "Xtreme", price: null },
        { name: "Frooti", price: null },
      ],
    },
  ],

  shop: {
    text: "Our attached shop stocks daily items, so you can pick up what you need during your stay.",
  },
};
