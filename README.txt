Bazar - online store, three page version (HTML5 / CSS3 / vanilla JavaScript)
===============================================================================

The Bazar store front end, rebuilt to fit a brief that allows at most three
pages. Same look, same 16 real products and prices, same responsive layout, but
now only three HTML files. No frameworks, no libraries, no CSS frameworks, no
templates and no CDN scripts: every line of HTML, CSS and JavaScript is written
for this project.

Store concept: a modern Egyptian online store, English interface, prices in
Egyptian pounds (EGP), cash on delivery.


1. The three pages
------------------
  index.html            The shop. Search, category and price filters, sorting,
                        the product grid, and the cart itself in a slide-in
                        drawer (add, quantity, remove, totals, checkout).
  product-details.html  One product: gallery image, price, quantity, tabs for
                        description, specifications and reviews, related
                        products, and "add to cart" / "buy now" into that cart.
  login.html            Sign in with JavaScript validation, and create account
                        with a password strength meter, as two tabs of one page.

That is the whole site: three HTML files. The cart and the checkout are a step
inside the shop page (a drawer), not pages of their own, so the count stays at
three while nothing that used to work was dropped.

What happened to the old pages:

  old page              now
  --------------------  ---------------------------------------------------
  index.html (home)     removed; the shop page is the entry point
  products.html         index.html
  product-details.html  product-details.html (unchanged in purpose)
  cart.html             the cart drawer on index.html and product-details.html
  checkout.html         step 2 of the same drawer (delivery details + total)
  login.html            login.html, tab 1
  register.html         login.html, tab 2 (same page, no extra file)


2. Folder structure
-------------------
bazar/
  index.html            Shop page with the cart drawer
  product-details.html  Single product page
  login.html            Sign in and create account

  css/
    style.css           The single stylesheet for the whole site
    fonts/
      inter-var.woff2   Inter typeface (SIL Open Font License), stored locally

  js/
    products.js         Product catalogue (16 items) and product helpers
    cart.js             Cart state in Local Storage, the drawer, the order flow
    validation.js       Reusable field validators, error messages, strength meter
    main.js             Shared behaviour and the controller for each page

  images/
    products/           16 product photos (jpg, 900 x 900)
    banners/            fashion.jpg, used by the account page

  favicon.svg           Site icon
  README.txt            This file


3. How to run it
----------------
The site is fully static. Open index.html directly from the folder, or serve the
folder so that relative paths behave exactly like a real host:

    cd bazar
    python3 -m http.server 8000
    # then open http://localhost:8000/

Any static server works. There is no build step and nothing is fetched from the
internet at run time: the font and every image are inside the folder.


4. Features
-----------
Semantic HTML5
  header, nav, main, section, article, aside, figure, table, form, footer, plus
  ARIA labels, a skip link, alt text on every image and a logical heading order.

External CSS and JavaScript
  One stylesheet with CSS custom properties for the palette, the type scale and
  the spacing. Four external scripts, no inline scripts.

DOM manipulation and events by hand
  Every product card, cart row, filter chip and confirmation row is created with
  document.createElement or innerHTML from our own templates, and wired with
  addEventListener. Event delegation is used for the product grid, the cart
  lines, the filter chips and every "open cart" button on the page.

Cart in Local Storage
  Key "bazar.cart.v1" holds [{id, qty}]. The cart survives a refresh and a
  closed tab, the header count updates on every change, and quantities are
  capped by the real stock of each product.

Cart drawer
  Opens from the header button, the "Your cart" button and from a toast after
  adding a product. Inside: a quantity stepper and a typed quantity box per line,
  a remove link, a subtotal, the delivery cost and a total. Escape, the close
  button and the backdrop all close it, and focus returns to the button that
  opened it.

Checkout inside the drawer
  Full name, mobile number, street address, city and governorate, each validated
  on blur and on submit. Delivery is EGP 40 in Cairo and Giza, EGP 60 elsewhere,
  and free over EGP 500, so the total updates when the governorate changes.
  Placing the order shows a confirmation with an order number, the items, the
  total, the delivery address and an estimated delivery date, then empties the
  cart. Orders are stored in "bazar.orders.v1".

Search, filter and sort
  Search matches product name, category, short description and keywords, word by
  word. Filters: category checkboxes, maximum price slider, minimum rating and
  in stock only. Sort: featured, price low to high, price high to low, top rated,
  name A to Z. The state is written to the URL (for example
  index.html?category=fashion&sort=price-asc) so any view can be shared or
  refreshed, and active filters appear as removable chips.

Login and registration
  Both forms validate on blur and on submit and show a clear message under each
  invalid field plus a summary alert. Registration checks the name, email,
  Egyptian mobile number (11 digits, 01[0125]), password strength (8+
  characters with letters and numbers), the confirmation field and the terms
  checkbox, then signs the new account in. Accounts live in "bazar.users.v1"
  and the session in "bazar.user.v1". A demo account is created on the first
  visit to the account page:
      demo@bazar.eg / Demo1234
  The header shows the first name of the signed in user, and the account page
  offers a sign out button.

Responsive layout
  Desktop, tablet and mobile breakpoints at 1080px, 900px and 640px. The filters
  become a slide-in drawer, the product grid drops from three to two columns,
  the cart becomes a full width sheet, the product page stacks its image above
  the details, and the header collapses into a menu button with a full width
  search bar.


5. Design
---------
Palette: deep navy ink (#14213d), terracotta accent (#e4572e), warm sand page
background (#faf6ef) and white surfaces. Type: Inter (400 to 800) with tight
tracking on headings, loaded from a local woff2 file. Rounded cards (18px), soft
shadows, and a consistent 4/8px spacing rhythm. All colours, radii and shadows
are CSS custom properties declared once at the top of style.css.


6. Notes and limitations
------------------------
- This is a front end project. There is no server, so accounts, orders and the
  cart are kept in the browser's Local Storage. Passwords are stored in plain
  text in that storage for demonstration only; never do this in a real shop.
- Payment is cash on delivery. There is no card form, so no card data is ever
  entered or stored.
- The 16 products are real listings from noon Egypt (noon.com/egypt-en): real
  brand, model, price in EGP, rating and review count. The prices were read from
  the live listings on 11 December 2026, and prices on a real store change daily,
  so treat them as a snapshot rather than a live feed.
- Product photos are the listing images from those noon pages, downloaded once
  and stored in images/products/ so the site has no runtime network dependency.
  The Inter typeface is licensed under the SIL Open Font License 1.1.
- Tested in current Chrome and Firefox, desktop and mobile widths.


7. Testing checklist used
-------------------------
- All three pages load with no console errors, no broken images and no missing
  links, opened straight from the folder and over a local server.
- Cart: add from the grid and from the product page, change quantity with the
  buttons and by typing, remove a line, refresh and confirm the cart is still
  there, then check the totals by hand.
- Checkout: submit with empty fields, a bad mobile number and no governorate,
  then a valid order, and confirm the confirmation panel and the emptied cart.
- Shop: search "coffee", filter by category, drag the price slider, sort both
  price directions, remove a filter chip, clear the filters, check the empty
  state, and check that index.html?category=beauty&sort=price-asc opens filtered.
- Account page: empty submit, wrong password, duplicate email, weak password,
  mismatched confirmation, then a successful sign in and sign out.
- Layout: 1440px, 900px and 390px widths, with no horizontal scrolling.


8. Answering questions about the code
-------------------------------------
- Why three pages? The brief caps the page count, so the cart and checkout moved
  into a drawer that belongs to the shop page. The HTML file count is the page
  count; a drawer is a component of a page, not a page.
- Where is the cart stored? js/cart.js, key "bazar.cart.v1", a plain array of
  {id, qty} joined to the catalogue in js/products.js when it is rendered.
- How does the total work? Cart.subtotal() adds price x quantity for every line,
  Cart.shipping(governorate) adds the delivery cost, and the drawer prints both.
- How is the form validated? Rules live in the markup (data-validate="required|
  phone"), js/validation.js holds one function per rule and the messages, and
  initFormValidation wires blur, input and change so errors appear as the user
  leaves a field and clear as they fix it.
- What happens to the order? placeOrder() builds the order object, saves it in
  "bazar.orders.v1", empties the cart and shows the confirmation step.
