import { db, quizQuestionsTable, productsTable } from "@workspace/db";

const questions = [
  {
    question: "How does your skin feel about 1 hour after cleansing, without applying any products?",
    category: "Skin type",
    options: [
      "Tight, dry, and sometimes flaky",
      "Comfortable and balanced — no real issues",
      "Shiny and oily all over",
      "Oily in the T-zone (forehead, nose, chin) but normal or dry elsewhere",
      "Sensitive, red, or reactive",
    ],
    orderIndex: 1,
  },
  {
    question: "Which skin concern bothers you the most?",
    category: "Concerns",
    options: [
      "Acne and breakouts",
      "Dark spots or uneven skin tone (hyperpigmentation)",
      "Fine lines, wrinkles, and loss of firmness (anti-aging)",
      "Redness, sensitivity, or easily irritated skin",
      "Dull, uneven, or lack of glow",
    ],
    orderIndex: 2,
  },
  {
    question: "How often do you currently wear SPF (sunscreen)?",
    category: "Sun protection",
    options: [
      "Every single day, without exception",
      "Most days, especially when I'm going outside",
      "Occasionally — only when I think about it",
      "Rarely or never",
    ],
    orderIndex: 3,
  },
  {
    question: "How many products does your current skincare routine include?",
    category: "Routine",
    options: [
      "None — I don't have a routine yet",
      "1–2 basics (like a face wash and moisturizer)",
      "3–5 products (cleanser, toner, serum, moisturizer, SPF)",
      "6+ products — I have an established routine",
    ],
    orderIndex: 4,
  },
  {
    question: "How much water do you drink daily?",
    category: "Lifestyle",
    options: [
      "Less than 4 glasses (under 1L)",
      "4–6 glasses (about 1–1.5L)",
      "6–8 glasses (about 1.5–2L)",
      "More than 8 glasses (over 2L)",
    ],
    orderIndex: 5,
  },
  {
    question: "How would you describe your average stress level?",
    category: "Lifestyle",
    options: [
      "Low — I'm generally relaxed",
      "Moderate — some daily stress but manageable",
      "High — I feel stressed most days",
      "Very high — constant stress affecting my life",
    ],
    orderIndex: 6,
  },
  {
    question: "How many hours of sleep do you typically get each night?",
    category: "Lifestyle",
    options: [
      "Less than 5 hours",
      "5–6 hours",
      "7–8 hours",
      "More than 8 hours",
    ],
    orderIndex: 7,
  },
  {
    question: "How would you describe your diet?",
    category: "Lifestyle",
    options: [
      "High in processed foods, sugar, and dairy",
      "Mixed — some healthy meals, some not",
      "Balanced with plenty of fruits and vegetables",
      "Very clean and plant-focused",
    ],
    orderIndex: 8,
  },
  {
    question: "Have you ever been diagnosed with a skin condition?",
    category: "Skin history",
    options: [
      "No known conditions",
      "Acne (mild to moderate)",
      "Acne (severe / cystic)",
      "Eczema or psoriasis",
      "Rosacea",
      "Other condition",
    ],
    orderIndex: 9,
  },
  {
    question: "What is your primary goal for your skin in the next 3 months?",
    category: "Goals",
    options: [
      "Clear my breakouts and prevent future acne",
      "Even out my skin tone and fade dark spots",
      "Improve hydration and plumpness",
      "Look more youthful and reduce fine lines",
      "Get a brighter, more radiant glow",
    ],
    orderIndex: 10,
  },
];

const products = [
  {
    name: "Gentle Hydrating Cleanser",
    brand: "CeraVe",
    category: "Cleanser",
    description: "A gentle, fragrance-free hydrating cleanser that removes dirt and makeup without disrupting the skin barrier. Formulated with ceramides and hyaluronic acid.",
    price: "18.99",
    imageUrl: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&q=80",
    skinTypes: ["dry", "normal", "sensitive"],
    concerns: ["dryness", "sensitivity", "general care"],
    ingredients: ["Ceramides", "Hyaluronic Acid", "Glycerin", "Niacinamide"],
    rating: "4.80",
    reviewCount: 2847,
  },
  {
    name: "Oil Control Foaming Cleanser",
    brand: "La Roche-Posay",
    category: "Cleanser",
    description: "A dermatologist-recommended foaming cleanser that deeply cleanses pores, removes excess oil, and helps prevent breakouts. Ideal for oily and acne-prone skin.",
    price: "22.50",
    imageUrl: "https://images.unsplash.com/photo-1556228841-a3c527ebefe5?w=600&q=80",
    skinTypes: ["oily", "combination", "acne-prone"],
    concerns: ["acne", "oiliness", "clogged pores"],
    ingredients: ["Salicylic Acid", "Zinc", "Glycerin", "Thermal Spring Water"],
    rating: "4.70",
    reviewCount: 1923,
  },
  {
    name: "10% Niacinamide Serum",
    brand: "The Ordinary",
    category: "Serum",
    description: "A high-strength vitamin and mineral blemish formula. Niacinamide works with zinc to reduce the appearance of blemishes, pores, and uneven skin tone.",
    price: "11.90",
    imageUrl: "https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?w=600&q=80",
    skinTypes: ["oily", "combination", "normal"],
    concerns: ["acne", "dullness", "large pores", "hyperpigmentation"],
    ingredients: ["Niacinamide 10%", "Zinc PCA 1%", "Pentylene Glycol"],
    rating: "4.60",
    reviewCount: 5412,
  },
  {
    name: "Vitamin C Brightening Serum",
    brand: "Skinceuticals",
    category: "Serum",
    description: "A professional-grade antioxidant serum with 15% L-ascorbic acid to protect against environmental damage, brighten skin, and reduce the appearance of fine lines.",
    price: "185.00",
    imageUrl: "https://images.unsplash.com/photo-1612817288484-6f916006741a?w=600&q=80",
    skinTypes: ["normal", "dry", "combination"],
    concerns: ["hyperpigmentation", "dullness", "anti-aging"],
    ingredients: ["L-Ascorbic Acid 15%", "Alpha Tocopherol 1%", "Ferulic Acid 0.5%"],
    rating: "4.90",
    reviewCount: 3214,
  },
  {
    name: "Retinol 0.5% in Squalane",
    brand: "The Ordinary",
    category: "Treatment",
    description: "A moderate-strength retinol formula suspended in lightweight squalane. Helps to reduce signs of aging including fine lines, uneven texture, and dullness.",
    price: "13.90",
    imageUrl: "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=600&q=80",
    skinTypes: ["normal", "combination", "oily"],
    concerns: ["anti-aging", "fine lines", "texture", "dullness"],
    ingredients: ["Retinol 0.5%", "Squalane", "Rosehip Oil"],
    rating: "4.50",
    reviewCount: 4102,
  },
  {
    name: "Moisturizing Cream with Ceramides",
    brand: "CeraVe",
    category: "Moisturizer",
    description: "A rich, non-greasy moisturizing cream that helps restore and maintain the skin's natural barrier. Provides 24-hour hydration with a time-release technology.",
    price: "21.99",
    imageUrl: "https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=600&q=80",
    skinTypes: ["dry", "normal", "sensitive"],
    concerns: ["dryness", "sensitivity", "general care"],
    ingredients: ["Ceramides", "Hyaluronic Acid", "Petrolatum", "Dimethicone"],
    rating: "4.85",
    reviewCount: 7832,
  },
  {
    name: "Oil-Free Daily Moisturizer SPF 60",
    brand: "EltaMD",
    category: "Sunscreen",
    description: "A lightweight, oil-free moisturizer with broad-spectrum SPF 60 protection. Non-comedogenic and suitable for acne-prone skin. Water-resistant for 40 minutes.",
    price: "38.00",
    imageUrl: "https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=600&q=80",
    skinTypes: ["oily", "combination", "acne-prone"],
    concerns: ["acne", "sun protection", "oiliness"],
    ingredients: ["Zinc Oxide 9%", "Octinoxate 7.5%", "Niacinamide", "Hyaluronic Acid"],
    rating: "4.75",
    reviewCount: 2198,
  },
  {
    name: "Hyaluronic Acid 2% + B5 Serum",
    brand: "The Ordinary",
    category: "Serum",
    description: "A multi-depth hydration serum with three molecular weights of hyaluronic acid plus B5 for surface hydration. Leaves skin plump, smooth, and radiant.",
    price: "12.90",
    imageUrl: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=600&q=80",
    skinTypes: ["dry", "normal", "combination", "sensitive"],
    concerns: ["dryness", "dehydration", "dullness"],
    ingredients: ["Sodium Hyaluronate", "Hyaluronic Acid", "Vitamin B5", "Arginine"],
    rating: "4.65",
    reviewCount: 6213,
  },
  {
    name: "Azelaic Acid Suspension 10%",
    brand: "The Ordinary",
    category: "Treatment",
    description: "A brightening formula with 10% azelaic acid to target uneven skin tone, redness, and the appearance of blemishes. Clinically effective for rosacea.",
    price: "12.90",
    imageUrl: "https://images.unsplash.com/photo-1610705267928-1b9f2fa7f1c5?w=600&q=80",
    skinTypes: ["sensitive", "combination", "oily"],
    concerns: ["rosacea", "redness", "hyperpigmentation", "acne"],
    ingredients: ["Azelaic Acid 10%", "Dimethicone", "Isoceteth-20"],
    rating: "4.40",
    reviewCount: 1834,
  },
  {
    name: "Toleriane Double Repair Moisturizer",
    brand: "La Roche-Posay",
    category: "Moisturizer",
    description: "A 48-hour moisturizer that instantly soothes and hydrates sensitive skin. Restores the protective skin barrier with prebiotic thermal water and ceramides.",
    price: "26.99",
    imageUrl: "https://images.unsplash.com/photo-1631730486784-74757073c3f9?w=600&q=80",
    skinTypes: ["sensitive", "dry", "normal"],
    concerns: ["sensitivity", "dryness", "general care"],
    ingredients: ["Niacinamide", "Ceramides", "Prebiotic Thermal Water", "Glycerin"],
    rating: "4.78",
    reviewCount: 3401,
  },
  {
    name: "Tranexamic Acid Brightening Toner",
    brand: "Good Molecules",
    category: "Toner",
    description: "A gentle brightening toner with tranexamic acid, niacinamide, and kojic acid that targets dark spots and discoloration for a more even skin tone.",
    price: "14.00",
    imageUrl: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&q=80",
    skinTypes: ["all", "normal", "combination", "oily"],
    concerns: ["hyperpigmentation", "dullness", "dark spots"],
    ingredients: ["Tranexamic Acid 3%", "Niacinamide 5%", "Kojic Acid", "Glycerin"],
    rating: "4.55",
    reviewCount: 2187,
  },
  {
    name: "Peptide Complex Eye Cream",
    brand: "RoC",
    category: "Eye cream",
    description: "An advanced anti-aging eye cream with a powerful peptide complex to reduce the appearance of fine lines, wrinkles, crow's feet, and under-eye puffiness.",
    price: "29.99",
    imageUrl: "https://images.unsplash.com/photo-1556228841-a3c527ebefe5?w=600&q=80",
    skinTypes: ["all", "dry", "normal", "combination"],
    concerns: ["anti-aging", "fine lines", "puffiness"],
    ingredients: ["Retinol", "Peptides", "Hyaluronic Acid", "Caffeine"],
    rating: "4.35",
    reviewCount: 1654,
  },
];

async function seed() {
  console.log("Seeding quiz questions...");
  const existingQ = await db.select().from(quizQuestionsTable);
  if (existingQ.length === 0) {
    await db.insert(quizQuestionsTable).values(questions);
    console.log(`Inserted ${questions.length} quiz questions`);
  } else {
    console.log(`Quiz questions already seeded (${existingQ.length} found)`);
  }

  console.log("Seeding products...");
  const existingP = await db.select().from(productsTable);
  if (existingP.length === 0) {
    await db.insert(productsTable).values(products as any);
    console.log(`Inserted ${products.length} products`);
  } else {
    console.log(`Products already seeded (${existingP.length} found)`);
  }

  console.log("Seed complete!");
  process.exit(0);
}

seed().catch(err => {
  console.error("Seed failed:", err);
  process.exit(1);
});
