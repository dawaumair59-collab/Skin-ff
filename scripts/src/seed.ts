import { db, quizQuestionsTable, productsTable, kitsTable, kitProductsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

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
    price: "449",
    originalPrice: "599",
    imageUrl: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&q=80",
    skinTypes: ["dry", "normal", "sensitive"],
    concerns: ["dryness", "sensitivity", "general care"],
    ingredients: ["Ceramides", "Hyaluronic Acid", "Glycerin", "Niacinamide"],
    rating: "4.80",
    reviewCount: 2847,
    stock: 150,
  },
  {
    name: "Oil Control Foaming Cleanser",
    brand: "La Roche-Posay",
    category: "Cleanser",
    description: "A dermatologist-recommended foaming cleanser that deeply cleanses pores, removes excess oil, and helps prevent breakouts. Ideal for oily and acne-prone skin.",
    price: "699",
    originalPrice: "899",
    imageUrl: "https://images.unsplash.com/photo-1556228841-a3c527ebefe5?w=600&q=80",
    skinTypes: ["oily", "combination", "acne-prone"],
    concerns: ["acne", "oiliness", "clogged pores"],
    ingredients: ["Salicylic Acid", "Zinc", "Glycerin", "Thermal Spring Water"],
    rating: "4.70",
    reviewCount: 1923,
    stock: 120,
  },
  {
    name: "10% Niacinamide Serum",
    brand: "The Ordinary",
    category: "Serum",
    description: "A high-strength vitamin and mineral blemish formula. Niacinamide works with zinc to reduce the appearance of blemishes, pores, and uneven skin tone.",
    price: "349",
    originalPrice: "499",
    imageUrl: "https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?w=600&q=80",
    skinTypes: ["oily", "combination", "normal"],
    concerns: ["acne", "dullness", "large pores", "hyperpigmentation"],
    ingredients: ["Niacinamide 10%", "Zinc PCA 1%", "Pentylene Glycol"],
    rating: "4.60",
    reviewCount: 5412,
    stock: 200,
  },
  {
    name: "Vitamin C Brightening Serum",
    brand: "Pilgrim",
    category: "Serum",
    description: "A professional-grade antioxidant serum with 15% Ethyl Ascorbic Acid to protect against environmental damage, brighten skin, and reduce the appearance of fine lines. Loved by Indian skincare enthusiasts.",
    price: "899",
    originalPrice: "1199",
    imageUrl: "https://images.unsplash.com/photo-1612817288484-6f916006741a?w=600&q=80",
    skinTypes: ["normal", "dry", "combination"],
    concerns: ["hyperpigmentation", "dullness", "anti-aging"],
    ingredients: ["Ethyl Ascorbic Acid 15%", "Vitamin E", "Ferulic Acid 0.5%", "Hyaluronic Acid"],
    rating: "4.90",
    reviewCount: 3214,
    stock: 90,
  },
  {
    name: "Retinol 0.3% Anti-Aging Serum",
    brand: "Minimalist",
    category: "Treatment",
    description: "A moderate-strength retinol formula by India's most trusted actives brand. Helps to reduce signs of aging including fine lines, uneven texture, and dullness.",
    price: "589",
    originalPrice: "749",
    imageUrl: "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=600&q=80",
    skinTypes: ["normal", "combination", "oily"],
    concerns: ["anti-aging", "fine lines", "texture", "dullness"],
    ingredients: ["Retinol 0.3%", "Squalane", "Pentylene Glycol"],
    rating: "4.50",
    reviewCount: 4102,
    stock: 110,
  },
  {
    name: "Moisturizing Cream with Ceramides",
    brand: "CeraVe",
    category: "Moisturizer",
    description: "A rich, non-greasy moisturizing cream that helps restore and maintain the skin's natural barrier. Provides 24-hour hydration with a time-release technology.",
    price: "799",
    originalPrice: "999",
    imageUrl: "https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=600&q=80",
    skinTypes: ["dry", "normal", "sensitive"],
    concerns: ["dryness", "sensitivity", "general care"],
    ingredients: ["Ceramides", "Hyaluronic Acid", "Petrolatum", "Dimethicone"],
    rating: "4.85",
    reviewCount: 7832,
    stock: 180,
  },
  {
    name: "Invisible Sunscreen SPF 50 PA++++",
    brand: "Dot & Key",
    category: "Sunscreen",
    description: "A lightweight, oil-free sunscreen with broad-spectrum SPF 50 PA++++ protection. India-formulated for humid climates — no white cast, no greasiness. Non-comedogenic.",
    price: "499",
    originalPrice: "699",
    imageUrl: "https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=600&q=80",
    skinTypes: ["oily", "combination", "acne-prone"],
    concerns: ["acne", "sun protection", "oiliness"],
    ingredients: ["Zinc Oxide", "Titanium Dioxide", "Niacinamide", "Hyaluronic Acid"],
    rating: "4.75",
    reviewCount: 2198,
    stock: 220,
  },
  {
    name: "Hyaluronic Acid 2% + B5 Serum",
    brand: "Minimalist",
    category: "Serum",
    description: "A multi-depth hydration serum with three molecular weights of hyaluronic acid plus B5 for surface hydration. Leaves skin plump, smooth, and radiant.",
    price: "399",
    originalPrice: "549",
    imageUrl: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=600&q=80",
    skinTypes: ["dry", "normal", "combination", "sensitive"],
    concerns: ["dryness", "dehydration", "dullness"],
    ingredients: ["Sodium Hyaluronate", "Hyaluronic Acid", "Vitamin B5", "Arginine"],
    rating: "4.65",
    reviewCount: 6213,
    stock: 170,
  },
  {
    name: "Azelaic Acid Suspension 10%",
    brand: "Minimalist",
    category: "Treatment",
    description: "A brightening formula with 10% azelaic acid to target uneven skin tone, redness, and the appearance of blemishes. Clinically effective for Indian skin prone to PIH.",
    price: "379",
    originalPrice: "499",
    imageUrl: "https://images.unsplash.com/photo-1610705267928-1b9f2fa7f1c5?w=600&q=80",
    skinTypes: ["sensitive", "combination", "oily"],
    concerns: ["rosacea", "redness", "hyperpigmentation", "acne"],
    ingredients: ["Azelaic Acid 10%", "Dimethicone", "Isoceteth-20"],
    rating: "4.40",
    reviewCount: 1834,
    stock: 130,
  },
  {
    name: "Barrier Repair Moisturiser",
    brand: "Dr. Sheth's",
    category: "Moisturizer",
    description: "An Indian dermatologist-formulated 48-hour moisturizer that instantly soothes and hydrates sensitive skin. Restores the protective skin barrier with ceramides and prebiotic complex.",
    price: "649",
    originalPrice: "849",
    imageUrl: "https://images.unsplash.com/photo-1631730486784-74757073c3f9?w=600&q=80",
    skinTypes: ["sensitive", "dry", "normal"],
    concerns: ["sensitivity", "dryness", "general care"],
    ingredients: ["Niacinamide", "Ceramides", "Prebiotic Complex", "Glycerin"],
    rating: "4.78",
    reviewCount: 3401,
    stock: 100,
  },
  {
    name: "Alpha Arbutin 2% + Hyaluronic Acid Toner",
    brand: "Suganda",
    category: "Toner",
    description: "A gentle brightening toner with alpha arbutin and hyaluronic acid that targets dark spots and hyperpigmentation — a common concern for Indian skin tones.",
    price: "549",
    originalPrice: "699",
    imageUrl: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&q=80",
    skinTypes: ["all", "normal", "combination", "oily"],
    concerns: ["hyperpigmentation", "dullness", "dark spots"],
    ingredients: ["Alpha Arbutin 2%", "Niacinamide 5%", "Hyaluronic Acid", "Glycerin"],
    rating: "4.55",
    reviewCount: 2187,
    stock: 145,
  },
  {
    name: "Peptide Eye Serum",
    brand: "Plum",
    category: "Eye cream",
    description: "An advanced anti-aging eye serum with a peptide complex to reduce the appearance of fine lines, dark circles, and under-eye puffiness — specially formulated for Indian climate.",
    price: "699",
    originalPrice: "899",
    imageUrl: "https://images.unsplash.com/photo-1556228841-a3c527ebefe5?w=600&q=80",
    skinTypes: ["all", "dry", "normal", "combination"],
    concerns: ["anti-aging", "fine lines", "puffiness", "dark circles"],
    ingredients: ["Retinol", "Peptides", "Hyaluronic Acid", "Caffeine"],
    rating: "4.35",
    reviewCount: 1654,
    stock: 80,
  },
];

// Kits — bundled products for specific concerns
const kitsData = [
  {
    name: "Acne Control Kit",
    description: "A complete 3-step system to fight active breakouts, control oil, and prevent future acne. Clinically validated actives for acne-prone Indian skin.",
    price: "1399",
    originalPrice: "1997",
    concern: "Acne",
    imageUrl: "https://images.unsplash.com/photo-1556228841-a3c527ebefe5?w=600&q=80",
    productNames: ["Oil Control Foaming Cleanser", "10% Niacinamide Serum", "Invisible Sunscreen SPF 50 PA++++"],
  },
  {
    name: "Glow & Pigmentation Kit",
    description: "Fade dark spots, uneven skin tone, and post-acne marks with this curated 3-step brightening routine. Formulated for Indian skin's unique melanin needs.",
    price: "1649",
    originalPrice: "2247",
    concern: "Hyperpigmentation",
    imageUrl: "https://images.unsplash.com/photo-1612817288484-6f916006741a?w=600&q=80",
    productNames: ["Alpha Arbutin 2% + Hyaluronic Acid Toner", "Vitamin C Brightening Serum", "Invisible Sunscreen SPF 50 PA++++"],
  },
  {
    name: "Anti-Aging Starter Kit",
    description: "Everything you need to slow visible aging — fine lines, loss of firmness, and dull skin. A dermatologist-curated 3-step nighttime and morning routine.",
    price: "1787",
    originalPrice: "2337",
    concern: "Anti-aging",
    imageUrl: "https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=600&q=80",
    productNames: ["Retinol 0.3% Anti-Aging Serum", "Moisturizing Cream with Ceramides", "Peptide Eye Serum"],
  },
  {
    name: "Sensitive Skin Barrier Kit",
    description: "Restore and strengthen a compromised skin barrier with gentle, fragrance-free formulas. Ideal for reactive, sensitive, or eczema-prone skin types.",
    price: "1497",
    originalPrice: "1947",
    concern: "Sensitivity",
    imageUrl: "https://images.unsplash.com/photo-1631730486784-74757073c3f9?w=600&q=80",
    productNames: ["Gentle Hydrating Cleanser", "Hyaluronic Acid 2% + B5 Serum", "Barrier Repair Moisturiser"],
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

  console.log("Seeding products (with Indian ₹ pricing)...");
  const existingP = await db.select().from(productsTable);
  if (existingP.length === 0) {
    await db.insert(productsTable).values(products as any);
    console.log(`Inserted ${products.length} products`);
  } else {
    // Update existing products to Indian prices
    console.log("Updating existing products to Indian ₹ pricing...");
    for (const product of products) {
      await db.update(productsTable)
        .set({ price: product.price, originalPrice: product.originalPrice, stock: product.stock, isActive: true })
        .where(eq(productsTable.name, product.name));
    }
    console.log(`Updated ${products.length} product prices`);
  }

  console.log("Seeding kits...");
  const allProducts = await db.select().from(productsTable);
  const productMap = new Map(allProducts.map(p => [p.name, p]));
  const existingKits = await db.select().from(kitsTable);

  if (existingKits.length === 0) {
    for (const kit of kitsData) {
      const [insertedKit] = await db.insert(kitsTable).values({
        name: kit.name,
        description: kit.description,
        price: kit.price,
        originalPrice: kit.originalPrice,
        concern: kit.concern,
        imageUrl: kit.imageUrl,
        isActive: true,
      }).returning();

      for (const productName of kit.productNames) {
        const product = productMap.get(productName);
        if (product) {
          await db.insert(kitProductsTable).values({ kitId: insertedKit.id, productId: product.id });
        } else {
          console.warn(`Product not found for kit: ${productName}`);
        }
      }
      console.log(`Inserted kit: ${kit.name}`);
    }
  } else {
    console.log(`Kits already seeded (${existingKits.length} found)`);
  }

  console.log("Seed complete!");
  process.exit(0);
}

seed().catch(err => {
  console.error("Seed failed:", err);
  process.exit(1);
});
