/* ==========================================================================
   cart.js - the shopping cart (Local Storage) and cart related rendering
   The cart is a small array: [{ id: 3, qty: 2 }, ...]
   ========================================================================== */

var CART_KEY = "dokan.cart.v1";
var FREE_SHIPPING_OVER = 500;
var SHIPPING_CAIRO_GIZA = 40;
var SHIPPING_OTHER = 60;

/* ---------- Storage ---------- */

/* Read the raw array from Local Storage, ignoring anything malformed */
function readCartRaw() {
  try {
    var raw = window.localStorage.getItem(CART_KEY);
    if (!raw) return [];
    var parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    var clean = [];
    for (var i = 0; i < parsed.length; i++) {
      var id = parseInt(parsed[i].id, 10);
      var qty = parseInt(parsed[i].qty, 10);
      if (!isNaN(id) && !isNaN(qty) && qty > 0) clean.push({ id: id, qty: qty });
    }
    return clean;
  } catch (error) {
    return [];
  }
}

function saveCartRaw(items) {
  try {
    window.localStorage.setItem(CART_KEY, JSON.stringify(items));
  } catch (error) {
    /* Storage can be blocked (private mode). The page still works for this visit. */
  }
}

/* ---------- Cart API ---------- */

var Cart = {
  /* Line items joined with their product record: [{ product, qty, lineTotal }] */
  lines: function () {
    var raw = readCartRaw();
    var lines = [];
    for (var i = 0; i < raw.length; i++) {
      var product = getProductById(raw[i].id);
      if (!product) continue;
      var qty = Math.min(raw[i].qty, product.stock);
      lines.push({ product: product, qty: qty, lineTotal: product.price * qty });
    }
    return lines;
  },

  count: function () {
    var raw = readCartRaw();
    var total = 0;
    for (var i = 0; i < raw.length; i++) total += raw[i].qty;
    return total;
  },

  subtotal: function () {
    var lines = Cart.lines();
    var total = 0;
    for (var i = 0; i < lines.length; i++) total += lines[i].lineTotal;
    return total;
  },

  /* Add a quantity to a product, capped by the available stock */
  add: function (id, qty) {
    var product = getProductById(id);
    if (!product) return false;
    var amount = Math.max(1, parseInt(qty, 10) || 1);
    var raw = readCartRaw();
    var found = false;
    for (var i = 0; i < raw.length; i++) {
      if (raw[i].id === product.id) {
        raw[i].qty = Math.min(raw[i].qty + amount, product.stock);
        found = true;
      }
    }
    if (!found) raw.push({ id: product.id, qty: Math.min(amount, product.stock) });
    saveCartRaw(raw);
    updateCartBadge();
    return true;
  },

  /* Set an exact quantity. 0 or less removes the line. */
  setQty: function (id, qty) {
    var product = getProductById(id);
    var amount = parseInt(qty, 10);
    if (!product || isNaN(amount)) return;
    var raw = readCartRaw();
    var next = [];
    for (var i = 0; i < raw.length; i++) {
      if (raw[i].id === product.id) {
        var capped = Math.min(amount, product.stock);
        if (capped > 0) next.push({ id: product.id, qty: capped });
      } else {
        next.push(raw[i]);
      }
    }
    saveCartRaw(next);
    updateCartBadge();
  },

  remove: function (id) {
    var numeric = parseInt(id, 10);
    var raw = readCartRaw();
    var next = [];
    for (var i = 0; i < raw.length; i++) {
      if (raw[i].id !== numeric) next.push(raw[i]);
    }
    saveCartRaw(next);
    updateCartBadge();
  },

  clear: function () {
    saveCartRaw([]);
    updateCartBadge();
  },

  /* Delivery cost for a governorate id. Free over the threshold. */
  shipping: function (governorate) {
    var subtotal = Cart.subtotal();
    if (subtotal === 0) return 0;
    if (subtotal >= FREE_SHIPPING_OVER) return 0;
    if (governorate === "cairo" || governorate === "giza") return SHIPPING_CAIRO_GIZA;
    return SHIPPING_OTHER;
  }
};

/* ---------- Header badge ---------- */

function updateCartBadge() {
  var total = Cart.count();
  var nodes = document.querySelectorAll("[data-cart-count]");
  for (var i = 0; i < nodes.length; i++) {
    nodes[i].textContent = total;
    nodes[i].setAttribute("aria-label", total + " items in your cart");
    if (total > 0) {
      nodes[i].classList.remove("is-hidden");
    } else {
      nodes[i].classList.add("is-hidden");
    }
  }
}

/* ---------- Cart page ---------- */

function renderCartPage() {
  var body = document.getElementById("cart-body");
  if (!body) return;

  var lines = Cart.lines();
  var layout = document.getElementById("cart-layout");
  var empty = document.getElementById("cart-empty");

  if (lines.length === 0) {
    if (layout) layout.hidden = true;
    if (empty) empty.hidden = false;
    return;
  }

  if (layout) layout.hidden = false;
  if (empty) empty.hidden = true;

  body.innerHTML = "";
  for (var i = 0; i < lines.length; i++) {
    var line = lines[i];
    var product = line.product;
    var row = document.createElement("tr");

    var cellItem = document.createElement("td");
    cellItem.className = "cell-item";
    cellItem.innerHTML =
      '<div class="cart-item">' +
        '<a class="cart-item__media" href="product-details.html?id=' + product.id + '">' +
          '<img src="' + product.image + '" alt="" width="84" height="84">' +
        "</a>" +
        '<div class="cart-item__info">' +
          "<h3><a></a></h3>" +
          "<p></p>" +
          '<button class="cart-item__remove" type="button" data-action="remove" data-id="' + product.id + '">' +
            '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/></svg>' +
            "Remove" +
          "</button>" +
        "</div>" +
      "</div>";
    /* product name is written as text, never as markup */
    var link = cellItem.querySelector(".cart-item__info h3 a");
    link.href = "product-details.html?id=" + product.id;
    link.textContent = product.name;
    cellItem.querySelector(".cart-item__media img").alt = product.name;
    cellItem.querySelector(".cart-item__info p").textContent = getCategoryName(product.category);
    row.appendChild(cellItem);

    var cellPrice = document.createElement("td");
    cellPrice.className = "cell-price";
    cellPrice.textContent = formatPrice(product.price);
    row.appendChild(cellPrice);

    var cellQty = document.createElement("td");
    cellQty.className = "cell-qty";
    var stepper = document.createElement("div");
    stepper.className = "stepper stepper--sm";
    stepper.innerHTML =
      '<button type="button" data-action="dec" data-id="' + product.id + '" aria-label="Decrease quantity">' +
        '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg>' +
      "</button>" +
      '<input type="number" min="1" max="' + product.stock + '" value="' + line.qty + '" aria-label="Quantity for ' + product.name + '" data-action="set" data-id="' + product.id + '">' +
      '<button type="button" data-action="inc" data-id="' + product.id + '" aria-label="Increase quantity">' +
        '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>' +
      "</button>";
    cellQty.appendChild(stepper);
    row.appendChild(cellQty);

    var cellTotal = document.createElement("td");
    cellTotal.className = "cell-total";
    cellTotal.textContent = formatPrice(line.lineTotal);
    row.appendChild(cellTotal);

    body.appendChild(row);
  }

  updateCartSummary();
}

function updateCartSummary() {
  var subtotal = Cart.subtotal();
  var shipping = Cart.shipping("cairo");
  var count = Cart.count();

  setText("cart-count-label", count + (count === 1 ? " item" : " items"));
  setText("cart-subtotal", formatPrice(subtotal));
  setText("cart-shipping", shipping === 0 ? "Free" : formatPrice(shipping));
  setText("cart-total", formatPrice(subtotal + shipping));

  var note = document.getElementById("cart-free-shipping");
  if (!note) return;

  if (subtotal >= FREE_SHIPPING_OVER) {
    note.className = "summary__note";
    note.style.background = "";
    note.style.color = "";
    note.innerHTML = "";
    note.appendChild(iconCheck());
    var text = document.createElement("span");
    text.textContent = "Free delivery unlocked. Orders over EGP 500 ship for free.";
    note.appendChild(text);
  } else {
    note.className = "summary__note";
    note.style.background = "var(--sand-deep)";
    note.style.color = "var(--ink-soft)";
    note.textContent = "Add " + formatPrice(FREE_SHIPPING_OVER - subtotal) + " more to get free delivery.";
  }
}

function iconCheck() {
  var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("width", "16");
  svg.setAttribute("height", "16");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2.5");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  var path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", "M20 6L9 17l-5-5");
  svg.appendChild(path);
  return svg;
}

function setText(id, value) {
  var node = document.getElementById(id);
  if (node) node.textContent = value;
}

/* Wire the quantity buttons and the remove button on the cart page */
function initCartPage() {
  var body = document.getElementById("cart-body");
  if (!body) return;

  body.addEventListener("click", function (event) {
    var trigger = event.target.closest("[data-action]");
    if (!trigger) return;
    var id = parseInt(trigger.getAttribute("data-id"), 10);
    var action = trigger.getAttribute("data-action");
    var line = findLine(id);
    if (!line) return;

    if (action === "inc") {
      if (line.qty >= line.product.stock) {
        notify("Only " + line.product.stock + " left in stock.", "info");
        return;
      }
      Cart.setQty(id, line.qty + 1);
      renderCartPage();
    } else if (action === "dec") {
      if (line.qty <= 1) {
        Cart.remove(id);
        notify(line.product.name + " removed from your cart.", "info");
      } else {
        Cart.setQty(id, line.qty - 1);
      }
      renderCartPage();
    } else if (action === "remove") {
      Cart.remove(id);
      notify(line.product.name + " removed from your cart.", "info");
      renderCartPage();
    }
  });

  body.addEventListener("change", function (event) {
    var input = event.target.closest('[data-action="set"]');
    if (!input) return;
    var id = parseInt(input.getAttribute("data-id"), 10);
    var value = parseInt(input.value, 10);
    if (isNaN(value) || value < 1) value = 1;
    Cart.setQty(id, value);
    renderCartPage();
  });

  var clearButton = document.getElementById("cart-clear");
  if (clearButton) {
    clearButton.addEventListener("click", function () {
      if (Cart.count() === 0) return;
      Cart.clear();
      renderCartPage();
      notify("Your cart is empty again.", "info");
    });
  }

  renderCartPage();
}

function findLine(id) {
  var lines = Cart.lines();
  for (var i = 0; i < lines.length; i++) {
    if (lines[i].product.id === id) return lines[i];
  }
  return null;
}

/* Small wrapper so cart.js does not crash if main.js has not loaded yet */
function notify(message, type) {
  if (typeof window.showToast === "function") window.showToast(message, type);
}

/* ---------- Checkout summary ---------- */

function updateCheckoutSummary(shipping) {
  var lines = Cart.lines();
  var list = document.getElementById("order-items");
  if (!list) return;

  list.innerHTML = "";
  for (var i = 0; i < lines.length; i++) {
    var line = lines[i];
    var row = document.createElement("div");
    row.className = "order-item";
    row.innerHTML =
      '<div class="order-item__media">' +
        '<img src="' + line.product.image + '" alt="" width="54" height="54">' +
      "</div>" +
      '<div class="order-item__info"><h3></h3><p>Qty ' + line.qty + "</p></div>" +
      '<span class="order-item__price">' + formatPrice(line.lineTotal) + "</span>";
    row.querySelector("h3").textContent = line.product.name;
    list.appendChild(row);
  }

  var subtotal = Cart.subtotal();
  setText("co-count", Cart.count() + (Cart.count() === 1 ? " item" : " items"));
  setText("co-subtotal", formatPrice(subtotal));
  setText("co-shipping", shipping === 0 ? "Free" : formatPrice(shipping));
  setText("co-total", formatPrice(subtotal + shipping));
}
