// Realistic starter data so the app is useful the moment it boots.
// Timestamps are generated relative to "now" so the dashboard always looks fresh.

const minutesAgo = (m) => new Date(Date.now() - m * 60_000).toISOString();

export function buildSeed() {
  const records = [
    {
      id: 1,
      title: "Wedding hall surplus - veg biryani & raita",
      category: "Cooked Meals",
      location: "Shanti Banquet Hall, MG Road",
      description:
        "Catered event ended early. About 60 portions of veg biryani and raita, packed in sealed containers. Needs pickup within 2 hours.",
      citizenName: "Rohit Mehra",
      servings: 60,
      status: "pending",
      supportCount: 14,
      createdAt: minutesAgo(25),
      updatedAt: minutesAgo(25),
    },
    {
      id: 2,
      title: "Bakery end-of-day bread and buns",
      category: "Bakery",
      location: "Daily Bake, Sector 14 Market",
      description:
        "Unsold bread loaves, buns and pav from today. Fresh and safe to eat tomorrow morning. Around 40 items.",
      citizenName: "Anita Sharma",
      servings: 40,
      status: "pending",
      supportCount: 9,
      createdAt: minutesAgo(70),
      updatedAt: minutesAgo(70),
    },
    {
      id: 3,
      title: "Hostel mess - extra dal rice",
      category: "Cooked Meals",
      location: "Boys Hostel Block B, City Engineering College",
      description:
        "Mess prepared more than the headcount today. 35 plates of dal and rice available until 9 PM.",
      citizenName: "Vikram Singh",
      servings: 35,
      status: "in_progress",
      supportCount: 21,
      createdAt: minutesAgo(130),
      updatedAt: minutesAgo(40),
    },
    {
      id: 4,
      title: "Vegetable wholesaler - slightly bruised produce",
      category: "Fresh Produce",
      location: "Central Sabzi Mandi, Gate 3",
      description:
        "Tomatoes, gourds and leafy greens that will not sell tomorrow but are perfectly good for cooking. About 80 kg.",
      citizenName: "Suresh Patel",
      servings: 160,
      status: "in_progress",
      supportCount: 17,
      createdAt: minutesAgo(210),
      updatedAt: minutesAgo(95),
    },
    {
      id: 5,
      title: "Community kitchen delivered 120 meals",
      category: "Cooked Meals",
      location: "Old Town Community Kitchen",
      description:
        "Surplus from a corporate cafeteria was collected by volunteers and served to families at the night shelter.",
      citizenName: "Meera Iyer",
      servings: 120,
      status: "resolved",
      supportCount: 33,
      createdAt: minutesAgo(60 * 20),
      updatedAt: minutesAgo(60 * 18),
    },
    {
      id: 6,
      title: "Packaged biscuits and snacks near expiry",
      category: "Packaged Food",
      location: "FreshMart Supermarket, Lake Road",
      description:
        "Cartons of biscuits and namkeen with 10 days of shelf life left. Store cannot discount further.",
      citizenName: "Deepak Rao",
      servings: 90,
      status: "resolved",
      supportCount: 12,
      createdAt: minutesAgo(60 * 30),
      updatedAt: minutesAgo(60 * 27),
    },
    {
      id: 7,
      title: "Dairy - extra milk packets and curd",
      category: "Dairy & Beverages",
      location: "Sunrise Dairy, Phase 2",
      description:
        "Order was cancelled. 50 packets of milk and 30 cups of curd, refrigerated, expiring in 2 days.",
      citizenName: "Kavita Nair",
      servings: 80,
      status: "resolved",
      supportCount: 18,
      createdAt: minutesAgo(60 * 44),
      updatedAt: minutesAgo(60 * 41),
    },
    {
      id: 8,
      title: "Temple prasad and langar leftovers",
      category: "Cooked Meals",
      location: "Gurudwara Road, Near Bus Stand",
      description:
        "Langar prepared for a festival with lower footfall than expected. Roughly 100 plates of khichdi and sabzi.",
      citizenName: "Harpreet Kaur",
      servings: 100,
      status: "pending",
      supportCount: 26,
      createdAt: minutesAgo(15),
      updatedAt: minutesAgo(15),
    },
    {
      id: 9,
      title: "Canteen fruit boxes - apples and bananas",
      category: "Fresh Produce",
      location: "Tech Park Cafeteria, Tower C",
      description:
        "Fruit boxes ordered for a cancelled workshop. 45 boxes with apples and bananas, all fresh.",
      citizenName: "Aarav Gupta",
      servings: 45,
      status: "resolved",
      supportCount: 11,
      createdAt: minutesAgo(60 * 52),
      updatedAt: minutesAgo(60 * 50),
    },
  ];

  const feedback = [
    {
      id: 1,
      name: "Neha Joshi",
      rating: 5,
      comment:
        "Our restaurant used to throw away food every night. Now a volunteer picks it up within an hour.",
      createdAt: minutesAgo(60 * 12),
    },
    {
      id: 2,
      name: "Imran Khan",
      rating: 4,
      comment:
        "Very easy to post a listing. It would be great to add photo uploads and live volunteer tracking.",
      createdAt: minutesAgo(60 * 30),
    },
    {
      id: 3,
      name: "Priya Menon",
      rating: 5,
      comment:
        "As an NGO volunteer I can see what is available nearby and claim it in one tap. Saves us so much time.",
      createdAt: minutesAgo(60 * 48),
    },
  ];

  return { records, feedback, nextRecordId: 10, nextFeedbackId: 4 };
}
