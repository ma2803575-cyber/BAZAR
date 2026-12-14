/* ==========================================================================
   products.js - catalogue data and small product helpers
   Product names, prices, ratings and photos are taken from live listings on
   noon Egypt (noon.com/egypt-en) and stored locally in images/products/.
   Prices are the noon prices at the time of writing, in Egyptian pounds.
   Loaded on every page, before cart.js and main.js
   ========================================================================== */

/* Category definitions (order matters: it drives the shop filters) */
var CATEGORIES = [
  { id: "electronics", name: "Electronics", tagline: "Phones, audio and laptops", image: "images/products/headphones.jpg" },
  { id: "fashion", name: "Fashion", tagline: "Shoes, bags and accessories", image: "images/products/sneakers.jpg" },
  { id: "home", name: "Home & Living", tagline: "Kitchen and desk essentials", image: "images/products/coffee.jpg" },
  { id: "beauty", name: "Beauty", tagline: "Skin, scent and self-care", image: "images/products/perfume.jpg" }
];

/* The catalogue. Prices are in Egyptian pounds (EGP). */
var PRODUCTS = [
  {
    id: 1,
    name: "Soundcore Q30 Hybrid ANC Headphones",
    category: "electronics",
    price: 3910,
    oldPrice: 4200,
    rating: 4.5,
    reviews: 18200,
    stock: 18,
    badge: "sale",
    image: "images/products/headphones.jpg",
    short: "Over-ear headphones with hybrid active noise cancelling and up to 40 hours of playtime.",
    description: "Soundcore's Q30 pairs hybrid noise cancelling with memory-foam ear cups, so the metro noise drops away and a long study session stays comfortable. Fold them flat, switch to transparency when someone talks to you, and charge over USB-C.",
    features: ["Hybrid active noise cancelling with a transparency mode", "Up to 40 hours of playtime, 4 hours on a quick charge", "Memory-foam ear cups and a foldable frame", "USB-C charging plus a 3.5 mm cable for wired listening"],
    specs: { "Brand": "Soundcore", "Model": "Q30", "Type": "Over-ear, closed back", "Battery": "Up to 40 hours", "Warranty": "1 year" }
  },
  {
    id: 2,
    name: "Soundcore by Anker R50i True Wireless Earbuds",
    category: "electronics",
    price: 825,
    oldPrice: 1332,
    rating: 4.2,
    reviews: 39900,
    stock: 41,
    badge: "sale",
    image: "images/products/earbuds.jpg",
    short: "True wireless earbuds with a pocket charging case and 30 hours of total playtime.",
    description: "A light pair of earbuds for calls and commutes. Touch controls handle playback and calls, the case tops them up on the go, and they are splash resistant for a walk in the rain.",
    features: ["Up to 30 hours of playtime with the charging case", "Touch controls for calls and music", "Splash resistant for daily use", "USB-C charging case"],
    specs: { "Brand": "Soundcore", "Model": "R50i", "Type": "In-ear, true wireless", "Battery": "30 hours with case", "Warranty": "1 year" }
  },
  {
    id: 3,
    name: "Amazfit Pop 3R Smart Watch",
    category: "electronics",
    price: 2800,
    oldPrice: null,
    rating: 4.2,
    reviews: 499,
    stock: 12,
    badge: null,
    image: "images/products/smartwatch.jpg",
    short: "1.43 inch AMOLED smartwatch with health tracking, Bluetooth calling and a long battery.",
    description: "A bright 1.43 inch AMOLED screen, an always-on display and the health sensors you actually use: heart rate, sleep and activity. Pair it with your phone for notifications and take calls from your wrist.",
    features: ["1.43 inch HD AMOLED display", "Heart rate, sleep and activity tracking", "Bluetooth calling", "Multi-day battery life"],
    specs: { "Brand": "Amazfit", "Model": "Pop 3R", "Display": "1.43 inch AMOLED", "Calling": "Bluetooth calling", "Warranty": "1 year" }
  },
  {
    id: 4,
    name: "JBL Go4 Portable Waterproof Speaker",
    category: "electronics",
    price: 1826,
    oldPrice: 3200,
    rating: 4.7,
    reviews: 3200,
    stock: 26,
    badge: "sale",
    image: "images/products/speaker.jpg",
    short: "Pocket-sized JBL speaker, waterproof and dustproof, with 7 hours of playtime.",
    description: "JBL's smallest speaker still puts out a proper sound. Take it to the beach or the shower: it is IP67 waterproof and dustproof, and two Go4 speakers pair for stereo.",
    features: ["JBL Pro Sound in a pocket size", "IP67 waterproof and dustproof", "Up to 7 hours of playtime", "Bluetooth 5.3 with stereo pairing"],
    specs: { "Brand": "JBL", "Model": "Go4", "Water resistance": "IP67", "Battery": "Up to 7 hours", "Warranty": "1 year" }
  },
  {
    id: 5,
    name: "Samsung Galaxy A07, 8 GB RAM, 256 GB",
    category: "electronics",
    price: 14349,
    oldPrice: null,
    rating: 4.6,
    reviews: 22,
    stock: 9,
    badge: null,
    image: "images/products/phone.jpg",
    short: "Everyday Samsung phone with 8 GB of RAM, 256 GB of storage and a 5000 mAh battery.",
    description: "A reliable 4G phone for calls, social apps and photos. 256 GB of storage means you stop deleting things, and the 5000 mAh battery gets through a long day away from a charger.",
    features: ["8 GB RAM and 256 GB of storage", "Dual SIM, 4G", "5000 mAh battery", "Samsung One UI with security updates"],
    specs: { "Brand": "Samsung", "Model": "Galaxy A07", "Memory": "8 GB", "Storage": "256 GB", "SIM": "Dual SIM" }
  },
  {
    id: 6,
    name: "Lenovo IdeaPad Slim 3 15IRH8",
    category: "electronics",
    price: 39999,
    oldPrice: null,
    rating: 4.0,
    reviews: 3,
    stock: 6,
    badge: null,
    image: "images/products/laptop.jpg",
    short: "15.6 inch laptop for coursework, code and everyday work, with upgraded memory and storage.",
    description: "The IdeaPad Slim 3 is the workhorse of the range: a 15.6 inch full HD screen, a comfortable keyboard with a number pad, and enough memory to keep a browser, an editor and a notebook open at once.",
    features: ["15.6 inch full HD display", "Upgraded memory and SSD storage", "Full-size keyboard with a number pad", "Windows 11 pre-installed"],
    specs: { "Brand": "Lenovo", "Model": "IdeaPad Slim 3 15IRH8", "Display": "15.6 inch FHD", "Operating system": "Windows 11", "Warranty": "1 year" }
  },
  {
    id: 7,
    name: "Nike Court Vision Low Next Nature",
    category: "fashion",
    price: 3770,
    oldPrice: 7749,
    rating: 3.8,
    reviews: 86,
    stock: 21,
    badge: "sale",
    image: "images/products/sneakers.jpg",
    short: "Low-top Nike sneakers with a leather look and a cushioned foam midsole.",
    description: "Court Vision takes the basketball look of the eighties and makes it an everyday shoe. The upper wipes clean in a second and the foam midsole keeps a full day of walking comfortable.",
    features: ["Low-top court silhouette", "Leather-look upper", "Foam midsole for all-day comfort", "Rubber outsole with a pivot tread"],
    specs: { "Brand": "Nike", "Model": "Court Vision Lo NN", "Upper": "Synthetic leather", "Sole": "Rubber", "Sizes": "EU 39 to 45" }
  },
  {
    id: 8,
    name: "Ray-Ban Clubmaster RB3016",
    category: "fashion",
    price: 7103,
    oldPrice: 12850,
    rating: 4.6,
    reviews: 13,
    stock: 14,
    badge: "sale",
    image: "images/products/sunglasses.jpg",
    short: "The Ray-Ban Clubmaster: acetate browline frame with G-15 lenses.",
    description: "A browline classic with a tortoise acetate top and a slim metal rim. The G-15 lens cuts glare without changing colours, and the shape suits almost every face.",
    features: ["Acetate and metal browline frame", "G-15 lenses with full UV protection", "Comes with a case and a cleaning cloth", "Unisex fit"],
    specs: { "Brand": "Ray-Ban", "Model": "RB3016 W0366", "Lens": "G-15", "Frame": "Acetate and metal", "Includes": "Case and cloth" }
  },
  {
    id: 9,
    name: "Casio MTP-V002D Analog Watch",
    category: "fashion",
    price: 1775,
    oldPrice: 2410,
    rating: 4.6,
    reviews: 31,
    stock: 33,
    badge: null,
    image: "images/products/watch.jpg",
    short: "Stainless steel Casio with a white dial, water resistant to 30 metres.",
    description: "A clean analog watch that works with a shirt or a t-shirt. Stainless steel case and bracelet, mineral glass, and a battery that lasts for years rather than days.",
    features: ["Stainless steel case and bracelet", "Water resistant to 30 metres", "Mineral glass", "Simple three-hand analog display"],
    specs: { "Brand": "Casio", "Model": "MTP-V002D-7BUDF", "Case": "Stainless steel", "Water resistance": "30 m", "Warranty": "1 year" }
  },
  {
    id: 10,
    name: "BANGE Laptop Backpack with USB Port",
    category: "fashion",
    price: 699,
    oldPrice: null,
    rating: 4.5,
    reviews: 456,
    stock: 27,
    badge: null,
    image: "images/products/backpack.jpg",
    short: "Water-resistant laptop backpack with a USB charging port and a padded 15.6 inch sleeve.",
    description: "Built for the commute: a padded laptop compartment, a hidden anti-theft pocket against your back, and a USB port you can plug a power bank into. The fabric shrugs off rain.",
    features: ["Fits laptops up to 15.6 inch", "Water-resistant fabric", "External USB charging port", "Anti-theft back pocket"],
    specs: { "Brand": "BANGE", "Type": "Laptop backpack", "Capacity": "About 25 L", "Laptop size": "Up to 15.6 inch", "Warranty": "1 year" }
  },
  {
    id: 11,
    name: "De'Longhi Dedica EC685 Espresso Machine",
    category: "home",
    price: 8778,
    oldPrice: 12732,
    rating: 4.3,
    reviews: 1200,
    stock: 8,
    badge: "sale",
    image: "images/products/coffee.jpg",
    short: "Slim 15 bar espresso machine with a steam wand and a 1.1 litre water tank.",
    description: "The Dedica is only 15 cm wide, so it fits a small kitchen. A 15 bar pump pulls a proper shot, the steam wand stretches milk for a flat white, and the thermoblock is ready in about 40 seconds.",
    features: ["15 bar professional pump", "Adjustable steam wand for milk", "1.1 litre removable water tank", "Thermoblock ready in about 40 seconds"],
    specs: { "Brand": "De'Longhi", "Model": "Dedica EC685", "Pressure": "15 bar", "Water tank": "1.1 L", "Warranty": "2 years" }
  },
  {
    id: 12,
    name: "Ceramic Mug Set, 4 pieces, 550 ml",
    category: "home",
    price: 368.49,
    oldPrice: 500,
    rating: 3.7,
    reviews: 7,
    stock: 52,
    badge: "sale",
    image: "images/products/mugs.jpg",
    short: "Four large ceramic mugs, 550 ml each, for tea, coffee and hot chocolate.",
    description: "Big mugs for long mornings. Thick ceramic walls hold the heat, the handle is wide enough for a full grip, and the set stacks neatly in a cupboard.",
    features: ["4 mugs, 550 ml each", "Thick glazed ceramic", "Wide comfortable handle", "Microwave and dishwasher safe"],
    specs: { "Pieces": "4 mugs", "Capacity": "550 ml each", "Material": "Ceramic", "Care": "Dishwasher and microwave safe" }
  },
  {
    id: 13,
    name: "LED Desk Lamp, Multi-colour",
    category: "home",
    price: 449,
    oldPrice: 586,
    rating: 4.3,
    reviews: 482,
    stock: 23,
    badge: "sale",
    image: "images/products/lamp.jpg",
    short: "Adjustable LED desk lamp for study, with a flexible neck and a weighted base.",
    description: "A desk lamp for late study sessions. The neck bends where you need the light, the base is weighted so it stays put, and the LED uses a fraction of the power of a normal bulb.",
    features: ["Adjustable flexible neck", "Energy-saving LED light", "Weighted non-slip base", "Mains powered"],
    specs: { "Type": "LED desk lamp", "Light source": "LED", "Colour": "Multi-colour", "Power": "Mains powered" }
  },
  {
    id: 14,
    name: "BIONNEX The Nordea Vitamin C 15% Serum",
    category: "beauty",
    price: 606,
    oldPrice: null,
    rating: 4.3,
    reviews: 247,
    stock: 47,
    badge: null,
    image: "images/products/serum.jpg",
    short: "Vitamin C 15% with ferulic acid and burdock root extract in a 30 ml dropper bottle.",
    description: "A brightening serum with 15% vitamin C, 0.5% ferulic acid and burdock root extract. It targets dullness and uneven tone; use it in the morning before moisturiser and sunscreen.",
    features: ["15% vitamin C with 0.5% ferulic acid", "Burdock root extract", "30 ml dropper bottle", "For daily morning use"],
    specs: { "Brand": "BIONNEX", "Volume": "30 ml", "Key ingredients": "Vitamin C 15%, ferulic acid", "Skin type": "All skin types", "Use": "Morning" }
  },
  {
    id: 15,
    name: "Garnier Fast Bright Vitamin C Face Wash",
    category: "beauty",
    price: 75,
    oldPrice: null,
    rating: 4.2,
    reviews: 665,
    stock: 39,
    badge: null,
    image: "images/products/cream.jpg",
    short: "Daily vitamin C face wash that cleanses and brightens, from the Skin Active range.",
    description: "A foaming face wash with vitamin C and lemon extract. It lifts sunscreen and city grime without leaving the skin tight, and it is gentle enough for daily use.",
    features: ["Vitamin C and lemon extract", "Daily cleansing for all skin types", "Removes sunscreen and impurities", "Dermatologically tested"],
    specs: { "Brand": "Garnier", "Range": "Skin Active Fast Bright", "Type": "Face wash", "Key ingredient": "Vitamin C", "Skin type": "All skin types" }
  },
  {
    id: 16,
    name: "Le Bonheur Warm Emotion Eau de Parfum",
    category: "beauty",
    price: 1697,
    oldPrice: 3080,
    rating: 5.0,
    reviews: 7,
    stock: 11,
    badge: "sale",
    image: "images/products/perfume.jpg",
    short: "Warm floral eau de parfum from Le Bonheur, built on vanilla and musk.",
    description: "A warm, sweet floral that settles into vanilla and musk. It lasts through a long evening and works in winter as well as on a summer night.",
    features: ["Eau de parfum concentration", "Warm floral and vanilla notes", "Long lasting on skin", "Glass bottle with a spray cap"],
    specs: { "Brand": "Le Bonheur", "Family": "Warm floral", "Notes": "Floral, vanilla, musk", "Type": "Eau de parfum", "Use": "Evening" }
  },
];

/* Extra search words per product, so "coffee" finds the espresso machine */
var SEARCH_KEYWORDS = {
  1: "headphones headphone over ear audio bluetooth noise cancelling soundcore anker music",
  2: "earbuds earphones true wireless soundcore anker airpods music buds",
  3: "watch smartwatch fitness tracker amazfit heart rate sport",
  4: "speaker bluetooth jbl portable waterproof audio sound music",
  5: "phone smartphone samsung mobile android 4g dual sim",
  6: "laptop lenovo notebook computer pc ideapad windows study coding",
  7: "sneakers shoes trainers nike sport court running",
  8: "sunglasses eyewear glasses ray ban uv clubmaster",
  9: "watch casio analog steel classic men",
  10: "backpack bag bange laptop school travel usb",
  11: "coffee espresso machine delonghi dedica barista latte cappuccino kitchen",
  12: "mugs cups ceramic coffee tea kitchen set",
  13: "lamp light desk study led",
  14: "serum skincare vitamin c brightening bionnex face",
  15: "face wash cleanser garnier vitamin c skincare",
  16: "perfume fragrance parfum le bonheur scent vanilla"
};

/* ---------- Helpers ---------- */

/* Format a price: 3910 -> "EGP 3,910", 368.49 -> "EGP 368.49" */
function formatPrice(value) {
  var amount = Number(value) || 0;
  var hasCents = Math.round(amount * 100) % 100 !== 0;
  var text = amount.toLocaleString("en-EG", {
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: hasCents ? 2 : 0
  });
  return "EGP " + text;
}

/* Find one product by its id (accepts a string, e.g. from the URL) */
function getProductById(id) {
  var numeric = parseInt(id, 10);
  for (var i = 0; i < PRODUCTS.length; i++) {
    if (PRODUCTS[i].id === numeric) return PRODUCTS[i];
  }
  return null;
}

/* Human readable category name */
function getCategoryName(id) {
  for (var i = 0; i < CATEGORIES.length; i++) {
    if (CATEGORIES[i].id === id) return CATEGORIES[i].name;
  }
  return "All products";
}

/* How many products sit in one category */
function countByCategory(id) {
  var total = 0;
  for (var i = 0; i < PRODUCTS.length; i++) {
    if (PRODUCTS[i].category === id) total++;
  }
  return total;
}

/* Discount percentage for products with an old price, otherwise 0 */
function discountPercent(product) {
  if (!product.oldPrice || product.oldPrice <= product.price) return 0;
  return Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100);
}

/* Other products from the same category, topped up with the rest, capped */
function getRelatedProducts(product, limit) {
  var max = limit || 4;
  var related = [];
  for (var i = 0; i < PRODUCTS.length; i++) {
    if (PRODUCTS[i].category === product.category && PRODUCTS[i].id !== product.id) {
      related.push(PRODUCTS[i]);
    }
  }
  for (var j = 0; j < PRODUCTS.length && related.length < max; j++) {
    if (PRODUCTS[j].id !== product.id && related.indexOf(PRODUCTS[j]) === -1) {
      related.push(PRODUCTS[j]);
    }
  }
  return related.slice(0, max);
}
