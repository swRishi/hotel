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
  address: "Managhat, Chhedagad-12, Jajarkot, Karnali Province, Nepal",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=Mansarovar+Guest+House+Chhedagad+Jajarkot",

  rooms: {
    count: 5,
    price: null, // per room, per night
    highlights: [
      "Clean shared bathrooms",
      "Wi-Fi access",
      "CCTV security",
      "Peaceful surroundings",
    ],
  },

  purposes: [
    "Holiday",
    "Municipal or office work",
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
      text: "Comfortable rooms for families, groups and solo travellers. Bathrooms are shared.",
    },
    {
      title: "Indoor and Outdoor Dining",
      text: "Dine in our indoor hall, or sit outside and enjoy the river view with your meal.",
    },
    {
      title: "Seminar Hall",
      text: "A hall for meetings, training sessions and group events.",
    },
    {
      title: "Wi-Fi and CCTV",
      text: "Wi-Fi is available for guests, and the premises have CCTV security.",
    },
    {
      title: "On-site Shop",
      text: "Everyday essentials are available at the guest house's own shop.",
    },
    {
      title: "Central Location",
      text: "We are in the centre of the municipality, which is convenient for guests visiting on official work.",
    },
  ],

  activities: [
    {
      title: "Campfire Evenings",
      text: "Relax around the fire and talk with family and friends under the open sky.",
    },
    {
      title: "River Fishing",
      text: "Spend your free time fishing in the river near the guest house. Please ask us about river conditions and local rules first.",
    },
    {
      title: "River Swimming",
      text: "Enjoy a swim in the river in warm weather. Please ask us about the current and water conditions first.",
    },
    {
      title: "Short or Long Stays",
      text: "Whether your stay is short or long, you are welcome here.",
    },
  ],

  // Alcohol is left out on purpose: Nepal restricts advertising it. See docs/LEGAL.md
  menu: [
    {
      category: "Khana Sets",
      items: [
        { name: "Vegetarian Khana Set", price: null },
        { name: "Chicken Khana Set", price: null },
        { name: "Fish Khana Set", price: null },
        { name: "Egg Khana Set", price: null },
      ],
    },
    {
      category: "Roti and Curry",
      items: [
        { name: "Roti with Vegetable Curry", price: null },
        { name: "Roti with Fish Curry", price: null },
        { name: "Roti with Chicken Curry", price: null },
        { name: "Roti with Omelette", price: null },
      ],
    },
    {
      category: "Snacks",
      items: [
        { name: "Chana", price: null },
        { name: "Chana with Egg", price: null },
        { name: "Samosa", price: null },
        { name: "Pakora", price: null },
        { name: "Spicy Noodle Salad", price: null },
        { name: "Fried Potatoes", price: null },
      ],
    },
    {
      category: "Momo, Chowmein and Fried Rice",
      items: [
        { name: "Vegetable Chowmein", price: null },
        { name: "Chicken Chowmein", price: null },
        { name: "Vegetable Momo", price: null },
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
