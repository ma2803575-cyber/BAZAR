/* ==========================================================================
   products.js - catalogue data and small product helpers
   Own-brand catalogue: every brand, model name and price here is Dokan's
   own. Photos are free-licence stock (Pexels), stored locally in
   images/products/. Prices sit inside the real Egyptian market range for the
   same kind of product (see README.txt).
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
    name: "Sawt Halo ANC Headphones",
    category: "electronics",
    price: 3499,
    oldPrice: 4199,
    rating: 4.6,
    reviews: 842,
    stock: 18,
    badge: "sale",
    image: "images/products/headphones.jpg",
    short: "Over-ear headphones with active noise cancelling and 40 hours of playback.",
    description: "Halo is built for long days: hybrid noise cancelling drops the metro and the coffee shop to a hum, memory-foam cups stay comfortable past hour three, and the folding frame fits a laptop bag. Switch to transparency when someone talks to you, then back again with one tap.",
    features: ["Hybrid active noise cancelling with a transparency mode", "40 hours of playback, 4 hours from a 10 minute charge", "Memory-foam ear cups and a folding frame", "USB-C charging plus a 3.5 mm cable for wired listening"],
    specs: { Brand: "Sawt Audio", Model: "Halo", Type: "Over-ear, closed back", Battery: "40 hours", Warranty: "1 year" }
  },
  {
    id: 2,
    name: "Sawt Air Buds",
    category: "electronics",
    price: 899,
    oldPrice: 1349,
    rating: 4.4,
    reviews: 1210,
    stock: 41,
    badge: "sale",
    image: "images/products/earbuds.jpg",
    short: "True wireless earbuds with a pocket charging case and 30 hours of total playtime.",
    description: "Small enough to forget you are wearing them. Touch controls handle calls and playback, two microphones keep your voice clear on a noisy street, and the case adds three more charges before you need a socket.",
    features: ["6 hours per charge, 30 hours with the case", "Touch controls for calls and music", "Splash resistant for daily use (IPX4)", "USB-C fast charging case"],
    specs: { Brand: "Sawt Audio", Model: "Air", Type: "In-ear, true wireless", Battery: "6 h + 24 h case", Warranty: "1 year" }
  },
  {
    id: 3,
    name: "Zaman Fit Smartwatch",
    category: "electronics",
    price: 2650,
    oldPrice: null,
    rating: 4.2,
    reviews: 236,
    stock: 12,
    badge: "new",
    image: "images/products/smartwatch.jpg",
    short: "1.43 inch AMOLED smartwatch with heart-rate tracking and a 7 day battery.",
    description: "Counts your steps, your sleep and your football match, then shows it all on a bright always-on display. Pair it with your phone for notifications and take calls from your wrist.",
    features: ["1.43 inch HD AMOLED display, always-on", "Heart rate, sleep and activity tracking", "Bluetooth calling with a built-in microphone", "7 day battery in normal use"],
    specs: { Brand: "Zaman", Model: "Fit", Display: "1.43 inch AMOLED", Battery: "7 days", Water: "IP68", Warranty: "1 year" }
  },
  {
    id: 4,
    name: "Sawt Go Mini Speaker",
    category: "electronics",
    price: 1749,
    oldPrice: 2299,
    rating: 4.7,
    reviews: 318,
    stock: 26,
    badge: "sale",
    image: "images/products/speaker.jpg",
    short: "Pocket Bluetooth speaker, waterproof and drop-proof, with 7 hours of playtime.",
    description: "Fabric-wrapped and small enough for a bag, loud enough for a rooftop. Take it to the beach without worrying about a splash, and link two of them for stereo sound.",
    features: ["Up to 7 hours of playtime", "IP67 waterproof and dustproof", "Stereo pairing with a second Go Mini", "Built-in speakerphone for calls"],
    specs: { Brand: "Sawt Audio", Model: "Go Mini", Output: "10 W", Battery: "7 hours", Warranty: "1 year" }
  },
  {
    id: 5,
    name: "Kayan K7 Smartphone 128GB",
    category: "electronics",
    price: 13900,
    oldPrice: null,
    rating: 4.5,
    reviews: 96,
    stock: 9,
    badge: "new",
    image: "images/products/phone.jpg",
    short: "6.5 inch phone with a 50 MP camera, 128 GB of storage and a 5000 mAh battery.",
    description: "A clean, fast phone for photos, lectures and everything in between. The 50 MP sensor keeps detail in low light, the 90 Hz screen stays smooth while you scroll, and the battery gets through a long day away from a charger.",
    features: ["50 MP main camera with night mode", "128 GB storage, 8 GB RAM", "5000 mAh battery with 33 W charging", "Dual SIM, 4G"],
    specs: { Brand: "Kayan", Model: "K7", Display: "6.5 inch 90 Hz", Storage: "128 GB", Battery: "5000 mAh", Warranty: "1 year" }
  },
  {
    id: 6,
    name: "Kayan Slim 14 Laptop",
    category: "electronics",
    price: 36500,
    oldPrice: null,
    rating: 4.1,
    reviews: 54,
    stock: 6,
    badge: null,
    image: "images/products/laptop.jpg",
    short: "14 inch laptop with 16 GB of RAM and a 512 GB SSD for study and code.",
    description: "Light enough to carry all day, strong enough for Python, Jupyter and a dozen browser tabs. The backlit keyboard and the 12 hour battery make it a good companion for long days on campus.",
    features: ["14 inch full HD matte display", "16 GB RAM, 512 GB NVMe SSD", "Up to 12 hours of battery", "Backlit keyboard, two USB-C ports"],
    specs: { Brand: "Kayan", Model: "Slim 14", Display: "14 inch FHD", Memory: "16 GB", Storage: "512 GB SSD", Warranty: "2 years" }
  },
  {
    id: 7,
    name: "Khatt Court Low Sneakers",
    category: "fashion",
    price: 2950,
    oldPrice: 3899,
    rating: 4.3,
    reviews: 187,
    stock: 21,
    badge: "sale",
    image: "images/products/sneakers.jpg",
    short: "Everyday low-top sneakers with a leather-look upper and a cushioned sole.",
    description: "The pair you keep by the door. A soft upper that wipes clean in a second, a cushioned midsole for long walks, and a shape that works with jeans or chinos.",
    features: ["Low-top court silhouette", "Leather-look upper, easy to wipe clean", "Cushioned foam midsole", "Rubber outsole with a grippy tread"],
    specs: { Brand: "Khatt", Upper: "Synthetic leather", Sole: "Rubber", Sizes: "EU 39 to 45", Care: "Wipe clean" }
  },
  {
    id: 8,
    name: "Khatt Sun Frames",
    category: "fashion",
    price: 3450,
    oldPrice: 4900,
    rating: 4.4,
    reviews: 62,
    stock: 14,
    badge: "sale",
    image: "images/products/sunglasses.jpg",
    short: "Lightweight frames with full UV400 protection and a hard case.",
    description: "A slim metal frame that suits most faces, with lenses that cut the glare on the Corniche without darkening everything. Comes with a hard case and a cleaning cloth.",
    features: ["UV400 protection", "Lightweight metal frame, 24 g", "Hard case and cleaning cloth included", "Unisex shape"],
    specs: { Brand: "Khatt", Frame: "Metal", Lens: "UV400", Weight: "24 g", Includes: "Case and cloth" }
  },
  {
    id: 9,
    name: "Zaman Classic Steel Watch",
    category: "fashion",
    price: 1690,
    oldPrice: 2290,
    rating: 4.5,
    reviews: 143,
    stock: 33,
    badge: "sale",
    image: "images/products/watch.jpg",
    short: "Stainless steel analog watch with a white dial, water resistant to 30 metres.",
    description: "A clean analog watch that works with a shirt or a t-shirt. Stainless steel case and bracelet, mineral glass, and a battery that lasts for years rather than days.",
    features: ["Stainless steel case and bracelet", "Water resistant to 30 metres", "Mineral glass", "Simple three-hand analog display"],
    specs: { Brand: "Zaman", Case: "Stainless steel", Water: "30 m", Glass: "Mineral", Warranty: "1 year" }
  },
  {
    id: 10,
    name: "Rihla Daypack 25L",
    category: "fashion",
    price: 749,
    oldPrice: null,
    rating: 4.6,
    reviews: 512,
    stock: 27,
    badge: null,
    image: "images/products/backpack.jpg",
    short: "Water-resistant daypack with a padded 15.6 inch laptop sleeve and a USB port.",
    description: "Built for the commute: a padded laptop compartment, a hidden pocket against your back for a wallet, and side pockets that actually hold a bottle. The fabric shrugs off a sudden rain.",
    features: ["25 litre capacity with a 15.6 inch laptop sleeve", "Water-resistant recycled fabric", "Hidden anti-theft back pocket", "External USB charging port"],
    specs: { Brand: "Rihla", Capacity: "25 L", Material: "Recycled polyester", Laptop: "Up to 15.6 inch", Warranty: "1 year" }
  },
  {
    id: 11,
    name: "Beit Brew Espresso Machine",
    category: "home",
    price: 8450,
    oldPrice: 10900,
    rating: 4.7,
    reviews: 389,
    stock: 8,
    badge: "sale",
    image: "images/products/coffee.jpg",
    short: "15 bar pump espresso machine with a steam wand and a 1.2 litre water tank.",
    description: "A compact machine that pulls a proper shot and steams milk for a flat white. The tank comes off for refilling, the drip tray lifts out for washing, and the cup warmer keeps your glass hot.",
    features: ["15 bar Italian pump", "Adjustable steam wand for milk frothing", "1.2 litre removable water tank", "Removable drip tray and cup warmer"],
    specs: { Brand: "Beit", Pressure: "15 bar", Tank: "1.2 L", Power: "1350 W", Warranty: "2 years" }
  },
  {
    id: 12,
    name: "Beit Clay Mug Set (4 pieces)",
    category: "home",
    price: 429,
    oldPrice: 550,
    rating: 4.4,
    reviews: 271,
    stock: 52,
    badge: "sale",
    image: "images/products/mugs.jpg",
    short: "Four stoneware mugs with a matte glaze, 320 ml each.",
    description: "Thick walls keep your tea warm for longer, and the matte glaze looks good on an open shelf. Dishwasher and microwave safe, so they survive a normal week.",
    features: ["4 stoneware mugs, 320 ml each", "Matte glaze, speckled finish", "Dishwasher and microwave safe", "Stackable design"],
    specs: { Brand: "Beit", Pieces: "4", Capacity: "320 ml", Material: "Stoneware", Care: "Dishwasher safe" }
  },
  {
    id: 13,
    name: "Beit Task LED Desk Lamp",
    category: "home",
    price: 399,
    oldPrice: 549,
    rating: 4.2,
    reviews: 418,
    stock: 23,
    badge: "sale",
    image: "images/products/lamp.jpg",
    short: "Adjustable desk lamp with three brightness levels and a warm light mode.",
    description: "A quiet shape for a study desk. The arm tilts where you need it, and the warm setting is easier on the eyes at 1 AM than a bright white bulb.",
    features: ["Three colour temperatures, stepless dimming", "Adjustable arm and head", "USB-C powered, 5 W LED", "Memory function keeps your last setting"],
    specs: { Brand: "Beit", Power: "5 W LED", Light: "3000-6000 K", Port: "USB-C", Height: "42 cm" }
  },
  {
    id: 14,
    name: "Ward Glow Vitamin C Serum",
    category: "beauty",
    price: 575,
    oldPrice: null,
    rating: 4.5,
    reviews: 604,
    stock: 47,
    badge: "new",
    image: "images/products/serum.jpg",
    short: "30 ml brightening serum with 10% vitamin C and hyaluronic acid.",
    description: "A light serum that sinks in fast and leaves no sticky film. Ten percent vitamin C brightens uneven tone, hyaluronic acid keeps the skin comfortable, and the amber glass protects the formula.",
    features: ["10% vitamin C with hyaluronic acid", "Lightweight, fragrance-free formula", "30 ml amber glass dropper bottle", "Dermatologist tested"],
    specs: { Brand: "Ward", Volume: "30 ml", Key: "Vitamin C 10%", Skin: "All skin types", Use: "Morning, before moisturiser" }
  },
  {
    id: 15,
    name: "Ward Daily Cleanser",
    category: "beauty",
    price: 145,
    oldPrice: null,
    rating: 4.3,
    reviews: 892,
    stock: 39,
    badge: null,
    image: "images/products/cream.jpg",
    short: "Gentle foaming cleanser with glycerin, for morning and evening use.",
    description: "A soft foam that lifts sunscreen and city grime without leaving the skin tight. Fragrance-free, so it is a safe first step for skin that reacts easily.",
    features: ["Gentle foaming formula", "Glycerin and panthenol to keep skin comfortable", "Fragrance-free, for sensitive skin", "150 ml pump bottle"],
    specs: { Brand: "Ward", Volume: "150 ml", Type: "Foaming cleanser", Skin: "All skin types", Use: "Morning and evening" }
  },
  {
    id: 16,
    name: "Ward Oud Bloom Eau de Parfum",
    category: "beauty",
    price: 1399,
    oldPrice: 1899,
    rating: 4.8,
    reviews: 121,
    stock: 11,
    badge: "sale",
    image: "images/products/perfume.jpg",
    short: "Warm oud and rose eau de parfum, 100 ml, long lasting.",
    description: "Opens with rose and saffron, settles into oud and amber. Strong enough for an evening, soft enough for an office. Comes in a heavy glass bottle with a wooden cap.",
    features: ["Eau de parfum, 20% concentration", "100 ml glass bottle", "Notes: rose, saffron, oud, amber", "6 to 8 hours on skin"],
    specs: { Brand: "Ward", Volume: "100 ml", Family: "Oriental woody", Notes: "Rose, saffron, oud, amber", Longevity: "6-8 hours" }
  }
];

/* Extra search words per product, so "coffee" finds the espresso machine */
var SEARCH_KEYWORDS = {
  1: "headphones headphone over ear audio bluetooth noise cancelling sawt halo music",
  2: "earbuds earphones airpods true wireless sawt air buds music",
  3: "watch smartwatch fitness tracker zaman fit heart rate sport",
  4: "speaker bluetooth portable sawt go mini waterproof audio sound music",
  5: "phone smartphone mobile kayan android 4g camera",
  6: "laptop notebook computer pc kayan slim study coding windows",
  7: "sneakers shoes trainers khatt court sport running",
  8: "sunglasses eyewear glasses khatt sun uv frames",
  9: "watch zaman classic analog steel men",
  10: "backpack bag rihla daypack laptop school travel usb",
  11: "coffee espresso machine beit brew barista latte cappuccino kitchen",
  12: "mugs cups ceramic coffee tea kitchen beit clay set",
  13: "lamp light desk study led beit task",
  14: "serum skincare vitamin c brightening ward glow face",
  15: "face wash cleanser ward daily skincare",
  16: "perfume fragrance parfum oud ward bloom scent rose"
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
