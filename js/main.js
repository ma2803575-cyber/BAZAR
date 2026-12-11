/* ==========================================================================
   main.js - shared page behaviour and the page specific controllers
   Load order: products.js -> cart.js -> validation.js -> main.js
   ========================================================================== */

/* ---------- Small helpers ---------- */

function qs(selector, scope) { return (scope || document).querySelector(selector); }
function qsa(selector, scope) { return Array.prototype.slice.call((scope || document).querySelectorAll(selector)); }

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/* Star row: five stars, filled up to the rounded rating */
function starsHtml(rating) {
  var full = Math.round(rating);
  var out = '<span class="rating" aria-hidden="true">';
  for (var i = 1; i <= 5; i++) {
    out +=
      '<svg width="13" height="13" viewBox="0 0 24 24" fill="' + (i <= full ? "currentColor" : "none") +
      '" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round">' +
      '<path d="M12 3l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.8 6.2 20.9l1.1-6.5L2.6 9.8l6.5-.9z"/></svg>';
  }
  return out + "</span>";
}

/* Toast message, auto dismissed after 3.2s */
function showToast(message, type) {
  var stack = qs(".toast-stack");
  if (!stack) {
    stack = document.createElement("div");
    stack.className = "toast-stack";
    stack.setAttribute("role", "status");
    stack.setAttribute("aria-live", "polite");
    document.body.appendChild(stack);
  }
  var toast = document.createElement("div");
  toast.className = "toast";
  var icon = type === "info"
    ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>'
    : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>';
  toast.innerHTML = icon + "<span>" + escapeHtml(message) + '</span><a href="cart.html">View cart</a>';
  stack.appendChild(toast);
  window.setTimeout(function () {
    toast.classList.add("is-out");
    window.setTimeout(function () {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 260);
  }, 3200);
}
window.showToast = showToast;

/* ---------- Product card ---------- */

function productCardHtml(product) {
  var discount = discountPercent(product);
  var flags = "";
  if (discount > 0) flags += '<span class="badge badge--sale">-' + discount + "%</span>";
  if (product.badge === "new") flags += '<span class="badge badge--new">New</span>';
  if (product.stock <= 10) flags += '<span class="badge badge--soft">Only ' + product.stock + " left</span>";

  return (
    '<article class="product-card">' +
      '<a class="product-card__media" href="product-details.html?id=' + product.id + '">' +
        '<img src="' + product.image + '" alt="' + escapeHtml(product.name) + '" loading="lazy" width="400" height="400">' +
        (flags ? '<span class="product-card__flags">' + flags + "</span>" : "") +
      "</a>" +
      '<div class="product-card__body">' +
        '<span class="product-card__cat">' + getCategoryName(product.category) + "</span>" +
        '<h3 class="product-card__title"><a href="product-details.html?id=' + product.id + '">' + escapeHtml(product.name) + "</a></h3>" +
        '<div class="product-card__rating">' + starsHtml(product.rating) +
          '<span class="rating-text">' + product.rating.toFixed(1) + " (" + product.reviews + ")</span>" +
        "</div>" +
        '<div class="product-card__price">' +
          "<strong>" + formatPrice(product.price) + "</strong>" +
          (product.oldPrice ? "<del>" + formatPrice(product.oldPrice) + "</del>" : "") +
        "</div>" +
        '<div class="product-card__foot">' +
          '<button class="btn btn--primary btn--sm" type="button" data-add="' + product.id + '">Add to cart</button>' +
          '<a class="btn btn--ghost btn--sm" href="product-details.html?id=' + product.id + '" aria-label="View details of ' + escapeHtml(product.name) + '">Details</a>' +
        "</div>" +
      "</div>" +
    "</article>"
  );
}

/* Any element with data-add adds that product to the cart */
var addToCartBound = false;
function initAddToCart(root) {
  if (addToCartBound) return;
  addToCartBound = true;
  (root || document).addEventListener("click", function (event) {
    var button = event.target.closest("[data-add]");
    if (!button) return;
    var id = parseInt(button.getAttribute("data-add"), 10);
    var product = getProductById(id);
    if (!product) return;
    Cart.add(id, 1);
    showToast(product.name + " added to your cart.");
  });
}

/* ---------- Header ---------- */

function initHeader() {
  var toggle = qs(".nav-toggle");
  var nav = qs(".main-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  var search = qs("[data-search-form]");
  if (search) {
    search.addEventListener("submit", function (event) {
      event.preventDefault();
      var input = qs("input[name='q']", search);
      var term = input ? input.value.trim() : "";
      var url = "products.html";
      if (term) url += "?q=" + encodeURIComponent(term);
      window.location.href = url;
    });
  }

  updateCartBadge();
  updateAccountLabel();
}

/* Show the signed in name in the header, or "Sign in" */
function updateAccountLabel() {
  var label = qs("[data-account-label]");
  var sub = qs("[data-account-sub]");
  var user = getCurrentUser();
  if (label) label.textContent = user ? user.name.split(" ")[0] : "Sign in";
  if (sub) sub.textContent = user ? "My account" : "Account";
}

/* ---------- Home page ---------- */

function initHome() {
  var grid = qs("#featured-grid");
  if (grid) {
    var featured = PRODUCTS.slice().sort(function (a, b) { return b.rating - a.rating; }).slice(0, 8);
    grid.innerHTML = featured.map(productCardHtml).join("");
  }

  var dealsGrid = qs("#deals-grid");
  if (dealsGrid) {
    var deals = PRODUCTS.filter(function (p) { return discountPercent(p) >= 15; }).slice(0, 4);
    dealsGrid.innerHTML = deals.map(productCardHtml).join("");
  }
}

/* ---------- Products page ---------- */

var shopState = {
  q: "",
  categories: [],
  max: 45000,
  rating: 0,
  stockOnly: false,
  deals: false,
  sort: "featured"
};

var PRICE_CEILING = 45000;

function readShopStateFromUrl() {
  var params = new URLSearchParams(window.location.search);
  shopState.q = (params.get("q") || "").trim();
  shopState.sort = params.get("sort") || "featured";
  shopState.max = parseInt(params.get("max"), 10) || PRICE_CEILING;
  shopState.rating = parseFloat(params.get("rating")) || 0;
  shopState.stockOnly = params.get("stock") === "1";
  shopState.deals = params.get("deals") === "1";
  var category = params.get("category");
  shopState.categories = category ? category.split(",").filter(Boolean) : [];
}

function writeShopStateToUrl() {
  var params = new URLSearchParams();
  if (shopState.q) params.set("q", shopState.q);
  if (shopState.categories.length) params.set("category", shopState.categories.join(","));
  if (shopState.sort !== "featured") params.set("sort", shopState.sort);
  if (shopState.max < PRICE_CEILING) params.set("max", shopState.max);
  if (shopState.rating) params.set("rating", shopState.rating);
  if (shopState.stockOnly) params.set("stock", "1");
  if (shopState.deals) params.set("deals", "1");
  var query = params.toString();
  var url = window.location.pathname + (query ? "?" + query : "");
  window.history.replaceState(null, "", url);
}

/* Extra search words per product, so "coffee" finds the espresso machine */
var SEARCH_KEYWORDS = {
  1: "headphones headphone audio bluetooth wireless noise cancelling over ear music",
  2: "earbuds earphones airpods wireless in ear buds music",
  3: "watch smartwatch fitness tracker gps heart rate sport",
  4: "speaker bluetooth portable audio sound music",
  5: "phone smartphone mobile android 5g camera",
  6: "laptop notebook computer pc macbook study coding",
  7: "backpack bag school laptop travel",
  8: "sneakers shoes trainers sport running",
  9: "bag handbag purse shoulder women",
  10: "sunglasses eyewear glasses sun uv",
  11: "mugs cups coffee tea kitchen stoneware set",
  12: "coffee espresso machine barista latte cappuccino kitchen",
  13: "lamp light desk study led",
  14: "serum skincare vitamin c face brightening",
  15: "cream moisturiser moisturizer face skincare spf",
  16: "perfume fragrance parfum oud scent rose"
};

function matchesFilters(product) {
  if (shopState.categories.length && shopState.categories.indexOf(product.category) === -1) return false;
  if (product.price > shopState.max) return false;
  if (shopState.rating && product.rating < shopState.rating) return false;
  if (shopState.stockOnly && product.stock <= 0) return false;
  if (shopState.deals && discountPercent(product) === 0) return false;
  if (shopState.q) {
    var haystack = (product.name + " " + product.short + " " + getCategoryName(product.category) + " " +
      (SEARCH_KEYWORDS[product.id] || "")).toLowerCase();
    var words = shopState.q.toLowerCase().split(/\s+/);
    for (var i = 0; i < words.length; i++) {
      if (words[i] && haystack.indexOf(words[i]) === -1) return false;
    }
  }
  return true;
}

function sortProducts(list) {
  var sorted = list.slice();
  if (shopState.sort === "price-asc") {
    sorted.sort(function (a, b) { return a.price - b.price; });
  } else if (shopState.sort === "price-desc") {
    sorted.sort(function (a, b) { return b.price - a.price; });
  } else if (shopState.sort === "rating") {
    sorted.sort(function (a, b) { return b.rating - a.rating; });
  } else if (shopState.sort === "name") {
    sorted.sort(function (a, b) { return a.name.localeCompare(b.name); });
  }
  return sorted;
}

function renderShop() {
  var grid = qs("#shop-grid");
  if (!grid) return;

  var results = sortProducts(PRODUCTS.filter(matchesFilters));
  grid.innerHTML = results.map(productCardHtml).join("");

  var count = qs("#shop-count");
  if (count) {
    count.innerHTML = results.length === 1
      ? "<strong>1</strong> product"
      : "<strong>" + results.length + "</strong> products";
  }

  var empty = qs("#shop-empty");
  if (empty) empty.hidden = results.length !== 0;

  renderActiveFilters();
  writeShopStateToUrl();
}

function renderActiveFilters() {
  var bar = qs("#active-filters");
  if (!bar) return;
  var chips = [];

  if (shopState.q) chips.push({ label: '"' + shopState.q + '"', type: "q" });
  for (var i = 0; i < shopState.categories.length; i++) {
    chips.push({ label: getCategoryName(shopState.categories[i]), type: "category", value: shopState.categories[i] });
  }
  if (shopState.max < PRICE_CEILING) chips.push({ label: "Under " + formatPrice(shopState.max), type: "max" });
  if (shopState.rating) chips.push({ label: shopState.rating + " stars and up", type: "rating" });
  if (shopState.stockOnly) chips.push({ label: "In stock", type: "stock" });
  if (shopState.deals) chips.push({ label: "On sale", type: "deals" });

  bar.innerHTML = chips.map(function (chip) {
    return '<span class="pill">' + escapeHtml(chip.label) +
      '<button type="button" data-chip="' + chip.type + '" data-value="' + escapeHtml(chip.value || "") + '" aria-label="Remove filter ' + escapeHtml(chip.label) + '">' +
      '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>' +
      "</button></span>";
  }).join("");

  var clear = qs("#clear-filters");
  if (clear) clear.disabled = chips.length === 0;
}

function resetShopFilters() {
  shopState.q = "";
  shopState.categories = [];
  shopState.max = PRICE_CEILING;
  shopState.rating = 0;
  shopState.stockOnly = false;
  shopState.deals = false;
  syncShopControls();
  renderShop();
}

/* Push the state back into the form controls */
function syncShopControls() {
  var search = qs("#filter-search");
  if (search) search.value = shopState.q;

  var boxes = qsa('input[name="category"]');
  for (var i = 0; i < boxes.length; i++) {
    boxes[i].checked = shopState.categories.indexOf(boxes[i].value) !== -1;
  }

  var range = qs("#price-range");
  if (range) {
    range.value = shopState.max;
    var label = qs("#price-value");
    if (label) label.textContent = formatPrice(shopState.max) + (shopState.max >= PRICE_CEILING ? "+" : "");
  }

  var ratings = qsa('input[name="rating"]');
  for (var j = 0; j < ratings.length; j++) {
    ratings[j].checked = parseFloat(ratings[j].value) === shopState.rating;
  }

  var stock = qs("#stock-only");
  if (stock) stock.checked = shopState.stockOnly;

  var sort = qs("#sort-select");
  if (sort) sort.value = shopState.sort;
}

function initShopPage() {
  var grid = qs("#shop-grid");
  if (!grid) return;

  readShopStateFromUrl();
  syncShopControls();
  renderShop();

  /* Search box with a small debounce so it feels instant but stays cheap */
  var search = qs("#filter-search");
  if (search) {
    var timer = null;
    search.addEventListener("input", function () {
      window.clearTimeout(timer);
      timer = window.setTimeout(function () {
        shopState.q = search.value.trim();
        renderShop();
      }, 220);
    });
  }

  var categoryBoxes = qsa('input[name="category"]');
  for (var i = 0; i < categoryBoxes.length; i++) {
    categoryBoxes[i].addEventListener("change", function () {
      var selected = [];
      var all = qsa('input[name="category"]');
      for (var k = 0; k < all.length; k++) {
        if (all[k].checked) selected.push(all[k].value);
      }
      shopState.categories = selected;
      renderShop();
    });
  }

  var range = qs("#price-range");
  if (range) {
    range.addEventListener("input", function () {
      shopState.max = parseInt(range.value, 10);
      var label = qs("#price-value");
      if (label) label.textContent = formatPrice(shopState.max) + (shopState.max >= PRICE_CEILING ? "+" : "");
      renderShop();
    });
  }

  var ratings = qsa('input[name="rating"]');
  for (var j = 0; j < ratings.length; j++) {
    ratings[j].addEventListener("change", function () {
      shopState.rating = parseFloat(this.value) || 0;
      renderShop();
    });
  }

  var stock = qs("#stock-only");
  if (stock) {
    stock.addEventListener("change", function () {
      shopState.stockOnly = stock.checked;
      renderShop();
    });
  }

  var sort = qs("#sort-select");
  if (sort) {
    sort.addEventListener("change", function () {
      shopState.sort = sort.value;
      renderShop();
    });
  }

  var clear = qs("#clear-filters");
  if (clear) clear.addEventListener("click", resetShopFilters);

  var emptyReset = qs("#empty-reset");
  if (emptyReset) emptyReset.addEventListener("click", resetShopFilters);

  var chips = qs("#active-filters");
  if (chips) {
    chips.addEventListener("click", function (event) {
      var button = event.target.closest("[data-chip]");
      if (!button) return;
      var type = button.getAttribute("data-chip");
      if (type === "q") shopState.q = "";
      if (type === "max") shopState.max = PRICE_CEILING;
      if (type === "rating") shopState.rating = 0;
      if (type === "stock") shopState.stockOnly = false;
      if (type === "deals") shopState.deals = false;
      if (type === "category") {
        var value = button.getAttribute("data-value");
        shopState.categories = shopState.categories.filter(function (item) { return item !== value; });
      }
      syncShopControls();
      renderShop();
    });
  }

  /* Mobile filter drawer */
  var drawer = qs("#filters");
  var backdrop = qs("#filters-backdrop");
  var open = qs("#filters-toggle");
  var close = qs("#filters-close");
  function setDrawer(state) {
    if (!drawer) return;
    drawer.classList.toggle("is-open", state);
    if (backdrop) backdrop.classList.toggle("is-open", state);
    document.body.style.overflow = state ? "hidden" : "";
  }
  if (open) open.addEventListener("click", function () { setDrawer(true); });
  if (close) close.addEventListener("click", function () { setDrawer(false); });
  if (backdrop) backdrop.addEventListener("click", function () { setDrawer(false); });

  initAddToCart(document);
}

/* ---------- Product details page ---------- */

function initProductPage() {
  var root = qs("#pdp-root");
  if (!root) return;

  var params = new URLSearchParams(window.location.search);
  var product = getProductById(params.get("id"));

  if (!product) {
    root.innerHTML =
      '<div class="empty-state" style="margin-block:30px">' +
        '<div class="icon-badge">' +
          '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>' +
        "</div>" +
        "<h2>We could not find that product</h2>" +
        "<p>The link may be out of date. Everything else is still in the shop.</p>" +
        '<a class="btn btn--primary" href="products.html">Browse all products</a>' +
      "</div>";
    return;
  }

  document.title = product.name + " | Dokan";
  var categoryName = getCategoryName(product.category);
  var discount = discountPercent(product);
  var crumbs = qs("#pdp-category");
  if (crumbs) {
    crumbs.textContent = categoryName;
    crumbs.href = "products.html?category=" + product.category;
  }
  var crumbName = qs("#pdp-crumb-name");
  if (crumbName) crumbName.textContent = product.name;

  var flags = "";
  if (discount > 0) flags += '<span class="badge badge--sale">Save ' + discount + "%</span>";
  if (product.badge === "new") flags += '<span class="badge badge--new">New arrival</span>';

  var stockClass = product.stock === 0 ? "pdp__stock--out" : product.stock <= 10 ? "pdp__stock--low" : "";
  var stockText = product.stock === 0 ? "Out of stock" : product.stock <= 10 ? "Only " + product.stock + " left in stock" : "In stock, ready to ship";

  var featuresHtml = product.features.map(function (feature) {
    return '<li><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg><span>' + escapeHtml(feature) + "</span></li>";
  }).join("");

  var specsHtml = Object.keys(product.specs).map(function (key) {
    return "<tr><th>" + escapeHtml(key) + "</th><td>" + escapeHtml(product.specs[key]) + "</td></tr>";
  }).join("");

  var reviewsHtml =
    '<div class="review"><div class="review__head"><span class="review__avatar">MH</span>' +
      "<div><strong>Mostafa H.</strong><span>Verified purchase, 2 weeks ago</span></div>" +
      '<span class="rating-text" style="margin-left:auto">' + starsHtml(5) + "</span></div>" +
      "<p>Arrived in two days and the quality is better than I expected for the price. Packed well, nothing damaged.</p></div>" +
    '<div class="review"><div class="review__head"><span class="review__avatar">SA</span>' +
      "<div><strong>Sara A.</strong><span>Verified purchase, 1 month ago</span></div>" +
      '<span class="rating-text" style="margin-left:auto">' + starsHtml(4) + "</span></div>" +
      "<p>Exactly as described and works well. Delivery took one day longer than the estimate, but the seller kept me updated.</p></div>";

  root.innerHTML =
    '<div class="pdp">' +
      '<div class="pdp__media">' +
        (flags ? '<div class="pdp__flags">' + flags + "</div>" : "") +
        '<img id="pdp-image" src="' + product.image + '" alt="' + escapeHtml(product.name) + '" width="900" height="900">' +
      "</div>" +
      '<div class="pdp__info">' +
        '<span class="eyebrow">' + escapeHtml(categoryName) + "</span>" +
        "<h1>" + escapeHtml(product.name) + "</h1>" +
        '<div class="pdp__meta">' + starsHtml(product.rating) +
          "<span><strong>" + product.rating.toFixed(1) + "</strong> (" + product.reviews + " reviews)</span>" +
          '<span class="sep"></span><span>SKU NM-' + (1000 + product.id) + "</span>" +
          '<span class="sep"></span><span>' + (product.stock > 0 ? "In stock" : "Out of stock") + "</span>" +
        "</div>" +
        '<div class="pdp__price"><strong>' + formatPrice(product.price) + "</strong>" +
          (product.oldPrice ? "<del>" + formatPrice(product.oldPrice) + "</del>" : "") +
          (discount > 0 ? '<span class="save">Save ' + formatPrice(product.oldPrice - product.price) + "</span>" : "") +
        "</div>" +
        '<p class="pdp__desc">' + escapeHtml(product.short) + "</p>" +
        '<p class="pdp__stock ' + stockClass + '"><span class="dot"></span>' + stockText + "</p>" +
        '<div class="pdp__buy">' +
          '<div class="stepper">' +
            '<button type="button" id="pdp-minus" aria-label="Decrease quantity">' +
              '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M5 12h14"/></svg>' +
            "</button>" +
            '<input type="number" id="pdp-qty" value="1" min="1" max="' + product.stock + '" aria-label="Quantity">' +
            '<button type="button" id="pdp-plus" aria-label="Increase quantity">' +
              '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>' +
            "</button>" +
          "</div>" +
          '<button class="btn btn--primary btn--lg" type="button" id="pdp-add"' + (product.stock === 0 ? " disabled" : "") + ">Add to cart</button>" +
          '<button class="btn btn--ghost btn--lg" type="button" id="pdp-buy"' + (product.stock === 0 ? " disabled" : "") + ">Buy now</button>" +
        "</div>" +
        '<ul class="pdp__perks">' +
          '<li><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="1.6"/><circle cx="17.5" cy="18" r="1.6"/></svg><span>Free delivery on orders over EGP 500, cash on delivery available.</span></li>' +
          '<li><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1015-6.7"/><path d="M3 5v5h5"/></svg><span>14 day returns, no questions asked.</span></li>' +
          '<li><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v6c0 4.2-2.9 7.6-7 9-4.1-1.4-7-4.8-7-9V6z"/><path d="M9 12l2 2 4-4"/></svg><span>Genuine product with a manufacturer warranty.</span></li>' +
        "</ul>" +
      "</div>" +
    "</div>" +
    '<div class="tabs">' +
      '<div class="tabs__list" role="tablist">' +
        '<button type="button" role="tab" aria-selected="true" aria-controls="tab-desc" id="tabbtn-desc">Description</button>' +
        '<button type="button" role="tab" aria-selected="false" aria-controls="tab-specs" id="tabbtn-specs">Specifications</button>' +
        '<button type="button" role="tab" aria-selected="false" aria-controls="tab-reviews" id="tabbtn-reviews">Reviews (' + product.reviews + ")</button>" +
      "</div>" +
      '<div class="tabs__panel" id="tab-desc" role="tabpanel" aria-labelledby="tabbtn-desc">' +
        "<h3>About this product</h3><p>" + escapeHtml(product.description) + "</p>" +
        '<ul class="pdp__perks" style="margin-top:16px;border:0;padding:0">' + featuresHtml + "</ul>" +
      "</div>" +
      '<div class="tabs__panel" id="tab-specs" role="tabpanel" aria-labelledby="tabbtn-specs" hidden>' +
        '<h3>Specifications</h3><table class="spec-table"><tbody>' + specsHtml + "</tbody></table>" +
      "</div>" +
      '<div class="tabs__panel" id="tab-reviews" role="tabpanel" aria-labelledby="tabbtn-reviews" hidden>' +
        "<h3>Customer reviews</h3>" + reviewsHtml +
      "</div>" +
    "</div>";

  /* Tabs */
  var tabButtons = qsa("[role='tab']", root);
  tabButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      tabButtons.forEach(function (other) {
        var selected = other === button;
        other.setAttribute("aria-selected", selected ? "true" : "false");
        var panel = document.getElementById(other.getAttribute("aria-controls"));
        if (panel) panel.hidden = !selected;
      });
    });
  });

  /* Quantity stepper */
  var qtyInput = qs("#pdp-qty");
  var minus = qs("#pdp-minus");
  var plus = qs("#pdp-plus");
  function readQty() {
    var value = parseInt(qtyInput.value, 10);
    if (isNaN(value) || value < 1) value = 1;
    if (value > product.stock) value = product.stock;
    qtyInput.value = value;
    return value;
  }
  if (minus) minus.addEventListener("click", function () { qtyInput.value = Math.max(1, readQty() - 1); });
  if (plus) plus.addEventListener("click", function () { qtyInput.value = Math.min(product.stock, readQty() + 1); });
  if (qtyInput) qtyInput.addEventListener("change", readQty);

  var add = qs("#pdp-add");
  if (add) {
    add.addEventListener("click", function () {
      Cart.add(product.id, readQty());
      showToast(product.name + " added to your cart.");
    });
  }
  var buy = qs("#pdp-buy");
  if (buy) {
    buy.addEventListener("click", function () {
      Cart.add(product.id, readQty());
      window.location.href = "checkout.html";
    });
  }

  var related = qs("#related-grid");
  if (related) {
    related.innerHTML = getRelatedProducts(product, 4).map(productCardHtml).join("");
  }
  initAddToCart(document);
}

/* ---------- Accounts (simulated, Local Storage only) ---------- */

var USERS_KEY = "dokan.users.v1";
var SESSION_KEY = "dokan.user.v1";
var ORDERS_KEY = "dokan.orders.v1";
var DEMO_USER = { name: "Demo Shopper", email: "demo@dokan.eg", phone: "01012345678", password: "Demo1234" };

function readJson(key, fallback) {
  try {
    var raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (error) {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    /* ignore blocked storage */
  }
}

function getUsers() {
  var users = readJson(USERS_KEY, []);
  return Array.isArray(users) ? users : [];
}

function getCurrentUser() {
  var user = readJson(SESSION_KEY, null);
  return user && user.email ? user : null;
}

function setCurrentUser(user) {
  writeJson(SESSION_KEY, user);
  updateAccountLabel();
}

function signOut() {
  try {
    window.localStorage.removeItem(SESSION_KEY);
  } catch (error) {
    /* ignore */
  }
  updateAccountLabel();
}

function showAlert(id, message, type) {
  var box = document.getElementById(id);
  if (!box) return;
  box.className = "alert alert--" + (type || "error") + " is-visible";
  box.innerHTML = "";
  var icon = type === "success"
    ? '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>'
    : '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg>';
  box.innerHTML = icon + "<span></span>";
  box.querySelector("span").textContent = message;
}

function hideAlert(id) {
  var box = document.getElementById(id);
  if (box) box.className = "alert";
}

/* ---------- Login page ---------- */

function initLoginPage() {
  var form = qs("#login-form");
  if (!form) return;

  var users = getUsers();
  var hasDemo = users.some(function (user) { return user.email === DEMO_USER.email; });
  if (!hasDemo) {
    users.push(DEMO_USER);
    writeJson(USERS_KEY, users);
  }

  var current = getCurrentUser();
  var panel = qs("#account-panel");
  if (current && panel) {
    panel.hidden = false;
    qs("#account-name").textContent = current.name;
    qs("#account-email").textContent = current.email;
    form.closest(".auth__form").classList.add("is-hidden");
    var signOutButton = qs("#sign-out");
    if (signOutButton) {
      signOutButton.addEventListener("click", function () {
        signOut();
        panel.hidden = true;
        form.closest(".auth__form").classList.remove("is-hidden");
        showAlert("login-alert", "You have been signed out.", "info");
      });
    }
  }

  initFormValidation(form);

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    hideAlert("login-alert");
    if (!validateForm(form)) return;

    var email = qs("#login-email").value.trim().toLowerCase();
    var password = qs("#login-password").value;

    var match = getUsers().filter(function (user) { return user.email.toLowerCase() === email; })[0];
    if (!match) {
      showAlert("login-alert", "We could not find an account with that email. Please register first.", "error");
      return;
    }
    if (match.password !== password) {
      showAlert("login-alert", "That password is not correct. Please try again.", "error");
      return;
    }

    setCurrentUser({ name: match.name, email: match.email, phone: match.phone || "" });
    showAlert("login-alert", "Welcome back, " + match.name.split(" ")[0] + ". Taking you to the shop...", "success");
    window.setTimeout(function () { window.location.href = "index.html"; }, 1100);
  });
}

/* ---------- Register page ---------- */

function initRegisterPage() {
  var form = qs("#register-form");
  if (!form) return;

  initFormValidation(form);
  initStrengthMeter("register-password", "strength-meter", "strength-label");

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    hideAlert("register-alert");
    if (!validateForm(form)) return;

    var name = qs("#register-name").value.trim();
    var email = qs("#register-email").value.trim().toLowerCase();
    var phone = qs("#register-phone").value.replace(/[\s-]/g, "");
    var password = qs("#register-password").value;

    var users = getUsers();
    var exists = users.some(function (user) { return user.email.toLowerCase() === email; });
    if (exists) {
      showAlert("register-alert", "An account with this email already exists. Try signing in instead.", "error");
      return;
    }

    users.push({ name: name, email: email, phone: phone, password: password, joined: new Date().toISOString() });
    writeJson(USERS_KEY, users);
    setCurrentUser({ name: name, email: email, phone: phone });
    showAlert("register-alert", "Account created. Welcome to Dokan, " + name.split(" ")[0] + "!", "success");
    window.setTimeout(function () { window.location.href = "index.html"; }, 1200);
  });
}

/* ---------- Checkout page ---------- */

function initCheckoutPage() {
  var form = qs("#checkout-form");
  if (!form) return;

  var layout = qs("#checkout-layout");
  var empty = qs("#checkout-empty");
  var success = qs("#order-success");

  if (Cart.count() === 0) {
    if (layout) layout.hidden = true;
    if (empty) empty.hidden = false;
    return;
  }

  if (layout) layout.hidden = false;
  if (empty) empty.hidden = true;

  var user = getCurrentUser();
  if (user) {
    if (qs("#checkout-name") && !qs("#checkout-name").value) qs("#checkout-name").value = user.name || "";
    if (qs("#checkout-email") && !qs("#checkout-email").value) qs("#checkout-email").value = user.email || "";
    if (qs("#checkout-phone") && !qs("#checkout-phone").value) qs("#checkout-phone").value = user.phone || "";
  }

  var gov = qs("#checkout-gov");
  function currentShipping() {
    return Cart.shipping(gov ? gov.value : "cairo");
  }

  updateCheckoutSummary(currentShipping());
  if (gov) {
    gov.addEventListener("change", function () {
      updateCheckoutSummary(currentShipping());
    });
  }

  /* Payment method: card fields only matter for the online option */
  var cardFields = qs("#card-fields");
  var cardInputs = qsa("[data-card]", cardFields || document);
  var paymentRadios = qsa('input[name="payment"]');
  function syncPayment() {
    var selected = qs('input[name="payment"]:checked');
    var online = selected && selected.value === "online";
    if (cardFields) cardFields.classList.toggle("is-visible", !!online);
    cardInputs.forEach(function (input) {
      if (online) {
        input.setAttribute("data-validate", input.getAttribute("data-card-rules"));
      } else {
        input.removeAttribute("data-validate");
        clearFieldError(input);
      }
    });
  }
  paymentRadios.forEach(function (radio) { radio.addEventListener("change", syncPayment); });
  syncPayment();

  initFormValidation(form);

  /* Format the card number in groups of four as the customer types */
  var cardNumber = qs("#card-number");
  if (cardNumber) {
    cardNumber.addEventListener("input", function () {
      var digits = cardNumber.value.replace(/\D/g, "").slice(0, 16);
      cardNumber.value = digits.replace(/(.{4})/g, "$1 ").trim();
    });
  }
  var expiry = qs("#card-expiry");
  if (expiry) {
    expiry.addEventListener("input", function () {
      var digits = expiry.value.replace(/\D/g, "").slice(0, 4);
      expiry.value = digits.length > 2 ? digits.slice(0, 2) + "/" + digits.slice(2) : digits;
    });
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    hideAlert("checkout-alert");
    if (!validateForm(form)) {
      showAlert("checkout-alert", "Please check the highlighted fields before placing your order.", "error");
      return;
    }

    var selectedPayment = qs('input[name="payment"]:checked');
    var payment = selectedPayment ? selectedPayment.value : "cod";
    var lines = Cart.lines();
    var subtotal = Cart.subtotal();
    var shipping = currentShipping();
    var total = subtotal + shipping;
    var now = new Date();
    var orderNumber = "NM-" + String(now.getFullYear()).slice(2) + String(now.getMonth() + 1).padStart(2, "0") + "-" +
      String(Math.floor(1000 + Math.random() * 9000));

    var order = {
      number: orderNumber,
      date: now.toISOString(),
      items: lines.map(function (line) {
        return { id: line.product.id, name: line.product.name, qty: line.qty, price: line.product.price };
      }),
      subtotal: subtotal,
      shipping: shipping,
      total: total,
      payment: payment,
      name: qs("#checkout-name").value.trim(),
      email: qs("#checkout-email").value.trim(),
      phone: qs("#checkout-phone").value.trim(),
      address: qs("#checkout-address").value.trim(),
      city: qs("#checkout-city").value.trim(),
      governorate: gov ? gov.options[gov.selectedIndex].text : "",
      notes: qs("#checkout-notes") ? qs("#checkout-notes").value.trim() : ""
    };

    var orders = readJson(ORDERS_KEY, []);
    if (!Array.isArray(orders)) orders = [];
    orders.unshift(order);
    writeJson(ORDERS_KEY, orders);

    Cart.clear();
    renderConfirmation(order, form, layout, success);
  });
}

function renderConfirmation(order, form, layout, success) {
  if (layout) layout.hidden = true;
  if (!success) return;
  success.hidden = false;

  setText("conf-number", order.number);
  setText("conf-email", order.email);
  setText("conf-total", formatPrice(order.total));
  setText("conf-payment", order.payment === "online" ? "Paid online (simulated)" : "Cash on delivery");
  setText("conf-address", order.address + ", " + order.city + ", " + order.governorate);
  setText("conf-name", order.name);
  setText("conf-phone", order.phone);
  setText("conf-items", order.items.length + (order.items.length === 1 ? " item" : " items"));

  var eta = new Date();
  var days = order.governorate === "Cairo" || order.governorate === "Giza" ? 3 : 5;
  eta.setDate(eta.getDate() + days);
  var options = { weekday: "long", day: "numeric", month: "long" };
  setText("conf-eta", eta.toLocaleDateString("en-GB", options));

  var list = qs("#conf-items-list");
  if (list) {
    list.innerHTML = "";
    order.items.forEach(function (item) {
      var row = document.createElement("div");
      row.className = "order-item";
      row.innerHTML = '<div class="order-item__info"><h3></h3><p>Qty ' + item.qty + "</p></div>" +
        '<span class="order-item__price">' + formatPrice(item.price * item.qty) + "</span>";
      row.querySelector("h3").textContent = item.name;
      list.appendChild(row);
    });
  }

  /* mark the progress steps as complete */
  var stepItems = qsa(".steps li").filter(function (item) { return !item.classList.contains("line"); });
  if (stepItems.length === 3) {
    stepItems[1].classList.remove("is-current");
    stepItems[1].classList.add("is-done");
    stepItems[2].classList.add("is-done");
  }

  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* ---------- Password visibility toggle ---------- */

function initPasswordToggles() {
  document.addEventListener("click", function (event) {
    var button = event.target.closest("[data-toggle-password]");
    if (!button) return;
    var input = document.getElementById(button.getAttribute("data-toggle-password"));
    if (!input) return;
    var show = input.type === "password";
    input.type = show ? "text" : "password";
    button.setAttribute("aria-label", show ? "Hide password" : "Show password");
  });
}

/* ---------- Boot ---------- */

document.addEventListener("DOMContentLoaded", function () {
  initHeader();

  var page = document.body.getAttribute("data-page");
  if (page === "home") initHome();
  if (page === "products") initShopPage();
  if (page === "product") initProductPage();
  if (page === "cart") initCartPage();
  if (page === "checkout") initCheckoutPage();
  if (page === "login") initLoginPage();
  if (page === "register") initRegisterPage();

  initPasswordToggles();
  initAddToCart(document);

  var year = qs("[data-year]");
  if (year) year.textContent = new Date().getFullYear();
});
