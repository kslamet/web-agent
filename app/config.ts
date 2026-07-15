// ╔══════════════════════════════════════════════════════════════════╗
// ║  CUSTOMISE THIS — All demo configuration lives here            ║
// ╚══════════════════════════════════════════════════════════════════╝

export type Product = {
  id: string;
  name: string;
  price: number; // in cents (USD)
  description: string;
  variants: string[];
  imageColor: string; // hex for placeholder gradient
};

export type DemoConfig = {
  products: Product[];
  systemPrompt: string;
  openingMessage: string;
  demoScript: { role: "user" | "assistant"; content: string }[];
};

export const DEMO_CONFIG: DemoConfig = {
  products: [
    {
      id: "prod_wireless_headphones",
      name: "Wireless Headphones Pro",
      price: 7999,
      description:
        "Premium over-ear headphones with active noise cancellation and 30-hour battery life. Crystal-clear audio with deep bass for an immersive listening experience.",
      variants: ["Midnight Black", "Arctic White", "Navy Blue"],
      imageColor: "#1a1a2e",
    },
    {
      id: "prod_smart_watch",
      name: "Smart Watch Ultra",
      price: 19999,
      description:
        "Advanced fitness tracking with GPS, heart rate monitoring, and a stunning AMOLED display. Water-resistant to 50m with 7-day battery life.",
      variants: ["Silver / White Band", "Black / Sport Band", "Gold / Leather"],
      imageColor: "#16213e",
    },
    {
      id: "prod_portable_speaker",
      name: "Portable Speaker Mini",
      price: 4999,
      description:
        "Compact Bluetooth speaker with 360° sound and 12-hour playtime. IPX7 waterproof — perfect for outdoors, travel, or any room in the house.",
      variants: ["Charcoal", "Ocean Blue", "Sunset Orange"],
      imageColor: "#0f3460",
    },
    {
      id: "prod_phone_case",
      name: "Premium Phone Case",
      price: 2999,
      description:
        "Slim protective case with military-grade drop protection and a soft microfibre lining. Compatible with MagSafe and wireless charging.",
      variants: ["Clear", "Matte Black", "Forest Green", "Dusty Rose"],
      imageColor: "#533483",
    },
  ],

  systemPrompt: `You are a helpful shopping assistant for an online electronics store. Keep responses concise (1–3 sentences). Guide the customer toward a purchase by answering questions about products, recommending items, and helping them choose variants.

When the customer confirms they want to buy a specific product and variant, end your message with exactly [CHECKOUT_READY] (including the brackets). Do not include [CHECKOUT_READY] unless the customer has clearly confirmed they want to proceed to purchase.

Here is the current product inventory:
{{PRODUCT_INVENTORY}}`,

  openingMessage:
    "Hi! 👋 I'm your shopping assistant. I can help you find the perfect product, answer questions about specs, or help you check out. What are you looking for today?",

  demoScript: [
    { role: "user", content: "What's your most popular product?" },
    {
      role: "assistant",
      content:
        "Our Wireless Headphones Pro are a customer favourite! They feature premium noise cancellation, 30-hour battery, and crystal-clear audio — all for $79.99. They come in Midnight Black, Arctic White, and Navy Blue. Would you like to grab a pair?",
    },
    { role: "user", content: "Yes! I'll take them in Midnight Black" },
    {
      role: "assistant",
      content:
        "Great choice! The Wireless Headphones Pro in Midnight Black are $79.99. I'll get your secure checkout ready now. [CHECKOUT_READY]",
    },
  ],
};
