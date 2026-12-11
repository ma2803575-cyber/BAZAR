Dokan - online store (HTML5 / CSS3 / vanilla JavaScript)
===========================================================

A complete seven page e-commerce front end built as a university web development
course project. No frameworks, no libraries, no CSS frameworks, no templates and
no CDN scripts. Every line of HTML, CSS and JavaScript is written for this
project.

Store concept: a modern Egyptian online store, English interface, prices in
Egyptian pounds (EGP), cash on delivery as the default payment method.


1. Folder structure
-------------------
dokan/
  index.html            Home page: hero, categories, best sellers, deals, FAQ
  products.html         Shop page: search, filters, sorting, results grid
  product-details.html  Single product: gallery, price, quantity, tabs, related
  cart.html             Cart page: quantities, remove, totals, checkout button
  checkout.html         Checkout form, payment method, order confirmation
  login.html            Sign in with JavaScript validation
  register.html         Create account with validation and a strength meter

  css/
    style.css           The single stylesheet for the whole site
    fonts/
      inter-var.woff2   Inter typeface (SIL Open Font License), stored locally

  js/
    products.js         Product catalogue and product helpers
    cart.js             Cart state in Local Storage plus cart and checkout rendering
    validation.js       Reusable form validators, error messages, strength meter
    main.js             Shared behaviour and the controller for each page

  images/
    products/           16 product photos (jpg, 900 x 900)
    banners/            3 lifestyle banner photos (jpg)

  README.txt            This file


2. How to run it
----------------
The site is fully static. Open index.html directly, or serve the folder so that
relative paths behave exactly like a real host:

    cd dokan
    python3 -m http.server 8000
    # then open http://localhost:8000/

Any static server works (python, node, nginx, GitHub Pages). There is no build
step and nothing is fetched from the internet at run time: fonts and images are
stored in the project folder.


3. Features that map to the brief
---------------------------------
Semantic HTML5
  header, nav, main, section, article, aside, figure, footer, table, form,
  fieldset style grouping, plus ARIA labels, a skip link, alt text on every
  image and a logical heading order on every page.

External CSS and JavaScript
  One stylesheet (css/style.css) with CSS custom properties for the palette,
  the type scale and the spacing. Four external scripts, no inline scripts.

DOM manipulation and events by hand
  Every product card, cart row, filter chip, order row and confirmation panel is
  created with document.createElement or innerHTML from our own templates, and
  wired with addEventListener. Event delegation is used for the product grids,
  the cart table and the filter chips.

Cart in Local Storage
  Key "dokan.cart.v1" holds [{id, qty}]. The cart survives a refresh and a
  closed tab, the header count updates on every change, and quantities are
  capped by the real stock of each product.

Search, filter and sort
  Search matches product name, category and short description, word by word.
  Filters: category checkboxes, maximum price slider, minimum rating, in stock
  only, and a deals view. Sort: featured, price low to high, price high to low,
  top rated, name A to Z. The state is written to the URL (for example
  products.html?category=fashion&sort=price-asc) so any view can be shared or
  refreshed, and active filters appear as removable chips.

Quantity, remove, totals
  Plus and minus steppers on the product page and in the cart, a typed quantity
  input, a remove link per row, an "empty cart" button, automatic subtotal,
  delivery cost and total, and the item count in the header.

Checkout and confirmation
  Full name, email, mobile number, street address, city, governorate, optional
  postal code and delivery notes, an order summary, and a payment method choice
  between cash on delivery and a simulated card payment (card number, expiry and
  security code validated with a Luhn check). Delivery cost changes with the
  governorate: EGP 40 in Cairo and Giza, EGP 60 elsewhere, free over EGP 500.
  Placing the order shows a confirmation panel with an order number, the
  delivery address, the estimated delivery date and the total, and empties the
  cart. Orders are stored in "dokan.orders.v1".

Login and registration
  Both forms validate on blur and on submit, show a clear message under each
  invalid field, and show a success or error alert at the top of the form.
  Registration checks the name, email, Egyptian mobile number (11 digits,
  01[0125]), password strength (8+ characters with letters and numbers), the
  confirmation field and the terms checkbox, then signs the new account in.
  Accounts live in "dokan.users.v1" and the session in "dokan.user.v1".
  A demo account is created on first visit to the login page:
      demo@dokan.eg / Demo1234
  The header shows the first name of the signed in user, and the login page
  offers a sign out button.

Responsive layout
  Desktop, tablet and mobile breakpoints at 1080px, 900px and 640px. The shop
  filters become a slide-in drawer, the cart table becomes stacked cards, the
  product grid drops from four to three to two columns, and the header collapses
  into a menu button with a full width search bar.


4. Design
---------
Palette: deep navy ink (#14213d), terracotta accent (#e4572e), warm sand page
background (#faf6ef) and white surfaces. Type: Inter (400 to 800) with a tight
tracking on headings, loaded from a local woff2 file. Rounded cards (18px), soft
shadows, and a consistent 4/8px spacing rhythm. All colours, radii and shadows
are CSS custom properties declared once at the top of style.css.


5. Notes and limitations
------------------------
- This is a front end project. There is no server, so accounts, orders and the
  cart are kept in the browser's Local Storage. Passwords are stored in plain
  text in that storage for demonstration only; never do this in a real shop.
- The "pay online" option is simulated. No card data leaves the page.
- The 16 products are Dokan's own house brands: Sawt Audio (headphones,
  earbuds, speaker), Zaman (smartwatch, classic watch), Kayan (phone, laptop),
  Khatt (sneakers, sunglasses), Rihla (backpack), Beit (espresso machine, mugs,
  lamp) and Ward (serum, cleanser, perfume). Brand names, model names and all
  copy are invented for this project; none of them is a real company.
- Photos come from Pexels, which allows free commercial use with no attribution
  required (Pexels License). Each one was downloaded once and stored in
  images/products/ so the site has no runtime network dependency. Sources:
      headphones   pexels.com/photo/1649771
      earbuds      pexels.com/photo/16703772
      smartwatch   pexels.com/photo/12007330
      speaker      pexels.com/photo/1034653
      phone        pexels.com/photo/10902915
      laptop       pexels.com/photo/4884119
      sneakers     pexels.com/photo/14174467
      sunglasses   pexels.com/photo/28843756
      watch        pexels.com/photo/128206
      backpack     pexels.com/photo/16359252
      coffee       pexels.com/photo/32206208
      mugs         pexels.com/photo/10202725
      lamp         pexels.com/photo/1552616
      serum        pexels.com/photo/13573724
      cleanser     pexels.com/photo/2587177
      perfume      pexels.com/photo/11216292
  The Inter typeface is licensed under the SIL Open Font License 1.1.
- Prices are not random: each one sits inside the real Egyptian market range
  for the same kind of product, checked on 11 December 2026 against equivalent
  listings on noon Egypt and Jumia. Examples of the anchors used:
      ANC over-ear headphones   EGP 3,910 on noon   -> Halo priced 3,499
      true wireless earbuds     EGP   825 on noon   -> Air Buds priced 899
      smartwatch 1.4" AMOLED    EGP 2,800 on noon   -> Zaman Fit priced 2,650
      portable speaker          EGP 1,826 on noon   -> Go Mini priced 1,749
      espresso machine          EGP 8,778 on noon   -> Beit Brew priced 8,450
      4-piece mug set           EGP   368 on noon   -> Beit Clay priced 429
      LED desk lamp             EGP   449 on noon   -> Beit Task priced 399
      vitamin C serum           EGP   606 on noon   -> Ward Glow priced 575
      face wash                 EGP    75 on noon   -> Ward Daily priced 145
      eau de parfum             EGP 1,697 on noon   -> Oud Bloom priced 1,399
      sneakers                  EGP 3,770 on noon   -> Khatt Court priced 2,950
      sunglasses                EGP 7,103 on noon   -> Khatt Sun priced 3,450
      analog steel watch        EGP 1,775 on noon   -> Zaman Classic priced 1,690
      laptop backpack           EGP   699 on noon   -> Rihla Daypack priced 749
      phone 8/256               EGP 14,349 on noon  -> Kayan K7 priced 13,900
      14" laptop                EGP 39,999 on noon  -> Kayan Slim priced 36,500
  A house brand usually undercuts the international brand it competes with,
  which is why most of our prices sit slightly under the anchor.
- Tested in current Chrome and Firefox, desktop and mobile widths.


6. Testing checklist used
-------------------------
- All seven pages load with no console errors and no broken images.
- Every internal link resolves to a real page or a real anchor.
- Cart: add from the grid and from the product page, change quantity, remove,
  refresh and confirm the cart is still there, then check the totals by hand.
- Shop: search "coffee", filter by category, drag the price slider, sort both
  price directions, clear the filters, and check the empty state.
- Checkout: submit with empty fields, a bad email, a bad mobile number, then a
  valid order, and confirm the confirmation panel and the emptied cart.
- Login and register: empty submit, wrong password, duplicate email, weak
  password, mismatched confirmation, then a successful sign in.
