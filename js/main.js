/* ==========================================================================
   main.js - shared page behaviour and the page specific controllers
   Load order: products.js -> cart.js -> validation.js -> main.js
   Pages: index.html (data-page="shop"), product-details.html ("product"),
          login.html ("login")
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
  toast.innerHTML = icon + "<span>" + escapeHtml(message) + "</span>" +
    '<button class="toast__action" type="button" data-open-cart>View cart</button>';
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
      var url = "index.html";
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
  var user = getCurrentUser();
  if (label) label.textContent = user ? user.name.split(" ")[0] : "Sign in";
}

/* ---------- Shop page ---------- */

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
      '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>' +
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
        '<a class="btn btn--primary" href="index.html">Browse all products</a>' +
      "</div>";
    return;
  }

  document.title = product.name + " | Bazar";
  var categoryName = getCategoryName(product.category);
  var discount = discountPercent(product);
  var crumbs = qs("#pdp-category");
  if (crumbs) {
    crumbs.textContent = categoryName;
    crumbs.href = "index.html?category=" + product.category;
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
          '<span class="sep"></span><span>SKU BZ-' + (1000 + product.id) + "</span>" +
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
      openCartDrawer("checkout");
    });
  }

  var related = qs("#related-grid");
  if (related) {
    related.innerHTML = getRelatedProducts(product, 4).map(productCardHtml).join("");
  }
  initAddToCart(document);
}

/* ---------- Accounts (simulated, Local Storage only) ---------- */

var USERS_KEY = "bazar.users.v1";
var SESSION_KEY = "bazar.user.v1";
var DEMO_USER = { name: "Demo Shopper", email: "demo@bazar.eg", phone: "01012345678", password: "Demo1234" };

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

/* ---------- Account page: sign in and create account in two tabs ---------- */

function selectAuthTab(tab) {
  var tabs = qsa(".auth-tab");
  for (var i = 0; i < tabs.length; i++) {
    var on = tabs[i] === tab;
    tabs[i].setAttribute("aria-selected", on ? "true" : "false");
    tabs[i].classList.toggle("is-active", on);
    var pane = document.getElementById(tabs[i].getAttribute("aria-controls"));
    if (pane) pane.hidden = !on;
  }
}

function initAuthTabs() {
  var tabs = qsa(".auth-tab");
  if (!tabs.length) return;

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      selectAuthTab(tab);
      hideAlert("login-alert");
      hideAlert("register-alert");
    });
  });

  /* login.html#signup opens the create account tab directly */
  if (window.location.hash === "#signup") {
    var signup = qs("#tab-signup");
    if (signup) selectAuthTab(signup);
  }
}

/* Show the signed in card, or the two forms when nobody is signed in */
function renderAccountState() {
  var user = getCurrentUser();
  var panel = qs("#account-panel");
  var forms = qs("#auth-forms");
  var switchLine = qs(".auth__switch");

  if (panel) panel.hidden = !user;
  if (forms) forms.hidden = !!user;
  if (switchLine) switchLine.hidden = !!user;

  if (user) {
    var name = qs("#account-name");
    var email = qs("#account-email");
    if (name) name.textContent = user.name;
    if (email) email.textContent = user.email;
  }
}

function initAuthPage() {
  var loginForm = qs("#login-form");
  var registerForm = qs("#register-form");
  if (!loginForm && !registerForm) return;

  /* the demo account exists on first visit, so the form can be tried at once */
  var users = getUsers();
  var hasDemo = users.some(function (user) { return user.email === DEMO_USER.email; });
  if (!hasDemo) {
    users.push(DEMO_USER);
    writeJson(USERS_KEY, users);
  }

  initAuthTabs();
  renderAccountState();

  var signOutButton = qs("#sign-out");
  if (signOutButton) {
    signOutButton.addEventListener("click", function () {
      signOut();
      renderAccountState();
      var signin = qs("#tab-signin");
      if (signin) selectAuthTab(signin);
      showAlert("login-alert", "You have been signed out.", "info");
    });
  }

  if (loginForm) {
    initFormValidation(loginForm);
    loginForm.addEventListener("submit", function (event) {
      event.preventDefault();
      hideAlert("login-alert");
      if (!validateForm(loginForm)) {
        showAlert("login-alert", "Please check the email and password fields.", "error");
        return;
      }

      var email = qs("#login-email").value.trim().toLowerCase();
      var password = qs("#login-password").value;

      var match = getUsers().filter(function (user) { return user.email.toLowerCase() === email; })[0];
      if (!match) {
        showAlert("login-alert", "We could not find an account with that email. Please create one first.", "error");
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

  if (registerForm) {
    initFormValidation(registerForm);
    initStrengthMeter("register-password", "strength-meter", "strength-label");
    registerForm.addEventListener("submit", function (event) {
      event.preventDefault();
      hideAlert("register-alert");
      if (!validateForm(registerForm)) {
        showAlert("register-alert", "Please check the highlighted fields.", "error");
        return;
      }

      var name = qs("#register-name").value.trim();
      var email = qs("#register-email").value.trim().toLowerCase();
      var phone = qs("#register-phone").value.replace(/[\s-]/g, "");
      var password = qs("#register-password").value;

      var accounts = getUsers();
      var exists = accounts.some(function (user) { return user.email.toLowerCase() === email; });
      if (exists) {
        showAlert("register-alert", "An account with this email already exists. Try signing in instead.", "error");
        return;
      }

      accounts.push({ name: name, email: email, phone: phone, password: password, joined: new Date().toISOString() });
      writeJson(USERS_KEY, accounts);
      setCurrentUser({ name: name, email: email, phone: phone });
      showAlert("register-alert", "Account created. Welcome to Bazar, " + name.split(" ")[0] + "!", "success");
      window.setTimeout(function () { window.location.href = "index.html"; }, 1200);
    });
  }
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
  initCartDrawer();

  var page = document.body.getAttribute("data-page");
  if (page === "shop") initShopPage();
  if (page === "product") initProductPage();
  if (page === "login") initAuthPage();

  initPasswordToggles();
  initAddToCart(document);

  var year = qs("[data-year]");
  if (year) year.textContent = new Date().getFullYear();
});
