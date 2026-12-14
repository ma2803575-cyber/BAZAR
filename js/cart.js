/* ==========================================================================
   cart.js - the shopping cart (Local Storage), the cart drawer and orders
   The cart is a small array: [{ id: 3, qty: 2 }, ...]
   Load order: products.js -> cart.js -> validation.js -> main.js
   ========================================================================== */

var CART_KEY = "bazar.cart.v1";
var ORDERS_KEY = "bazar.orders.v1";
var FREE_SHIPPING_OVER = 500;
var SHIPPING_CAIRO_GIZA = 40;
var SHIPPING_OTHER = 60;
var DEFAULT_GOVERNORATE = "cairo";

/* The governorate chosen at checkout drives the delivery cost */
var selectedGovernorate = DEFAULT_GOVERNORATE;

/* Which of the three drawer steps is showing: items, checkout or done */
var cartStep = "items";
var lastCartTrigger = null;

var SVG_MINUS = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg>';
var SVG_PLUS = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
var SVG_TRASH = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/></svg>';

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
    renderCartDrawer();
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
    renderCartDrawer();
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
    renderCartDrawer();
  },

  clear: function () {
    saveCartRaw([]);
    updateCartBadge();
    renderCartDrawer();
  },

  /* Delivery cost for a governorate id. Free over the threshold. */
  shipping: function (governorate) {
    var subtotal = Cart.subtotal();
    if (subtotal === 0) return 0;
    if (subtotal >= FREE_SHIPPING_OVER) return 0;
    if (governorate === "cairo" || governorate === "giza") return SHIPPING_CAIRO_GIZA;
    return SHIPPING_OTHER;
  },

  governorate: function () {
    return selectedGovernorate;
  },

  setGovernorate: function (value) {
    selectedGovernorate = value || DEFAULT_GOVERNORATE;
  }
};

/* ---------- Header badge and the small counters ---------- */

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
  var counters = document.querySelectorAll("[data-cart-count-text]");
  for (var j = 0; j < counters.length; j++) counters[j].textContent = total;
}

function setText(id, value) {
  var node = document.getElementById(id);
  if (node) node.textContent = value;
}

/* The readable name of a governorate id, read from the checkout select */
function governorateName(id) {
  var select = document.getElementById("cart-gov");
  if (select) {
    for (var i = 0; i < select.options.length; i++) {
      if (select.options[i].value === id) return select.options[i].text;
    }
  }
  return id === "giza" ? "Giza" : "Cairo";
}

/* ---------- Drawer rendering ---------- */

function buildCartLine(line) {
  var product = line.product;

  var item = document.createElement("li");
  item.className = "cart-line";

  var media = document.createElement("a");
  media.className = "cart-line__media";
  media.href = "product-details.html?id=" + product.id;
  var image = document.createElement("img");
  image.src = product.image;
  image.alt = product.name;
  image.width = 72;
  image.height = 72;
  media.appendChild(image);
  item.appendChild(media);

  var body = document.createElement("div");
  body.className = "cart-line__body";

  var name = document.createElement("h3");
  name.className = "cart-line__name";
  var link = document.createElement("a");
  link.href = media.href;
  link.textContent = product.name;
  name.appendChild(link);
  body.appendChild(name);

  var meta = document.createElement("p");
  meta.className = "cart-line__meta";
  meta.textContent = getCategoryName(product.category) + " \u00b7 " + formatPrice(product.price) + " each";
  body.appendChild(meta);

  var row = document.createElement("div");
  row.className = "cart-line__row";

  var stepper = document.createElement("div");
  stepper.className = "stepper stepper--sm";

  var decrease = document.createElement("button");
  decrease.type = "button";
  decrease.setAttribute("data-cart-action", "dec");
  decrease.setAttribute("data-id", product.id);
  decrease.setAttribute("aria-label", "Decrease quantity");
  decrease.innerHTML = SVG_MINUS;
  stepper.appendChild(decrease);

  var input = document.createElement("input");
  input.type = "number";
  input.min = "1";
  input.max = String(product.stock);
  input.value = String(line.qty);
  input.setAttribute("data-cart-action", "set");
  input.setAttribute("data-id", product.id);
  input.setAttribute("aria-label", "Quantity for " + product.name);
  stepper.appendChild(input);

  var increase = document.createElement("button");
  increase.type = "button";
  increase.setAttribute("data-cart-action", "inc");
  increase.setAttribute("data-id", product.id);
  increase.setAttribute("aria-label", "Increase quantity");
  increase.innerHTML = SVG_PLUS;
  stepper.appendChild(increase);

  row.appendChild(stepper);

  var lineTotal = document.createElement("strong");
  lineTotal.className = "cart-line__total";
  lineTotal.textContent = formatPrice(line.lineTotal);
  row.appendChild(lineTotal);
  body.appendChild(row);

  var remove = document.createElement("button");
  remove.type = "button";
  remove.className = "cart-line__remove";
  remove.setAttribute("data-cart-action", "remove");
  remove.setAttribute("data-id", product.id);
  remove.innerHTML = SVG_TRASH + " Remove";
  body.appendChild(remove);

  item.appendChild(body);
  return item;
}

function renderCartDrawer() {
  var list = document.getElementById("cart-lines");
  if (!list) return;

  var lines = Cart.lines();
  var count = Cart.count();
  var empty = document.getElementById("cart-empty");

  setText("cart-drawer-count", count + (count === 1 ? " item" : " items"));
  if (empty) empty.hidden = lines.length !== 0;

  list.innerHTML = "";
  for (var i = 0; i < lines.length; i++) list.appendChild(buildCartLine(lines[i]));

  updateCartTotals();
  updateCartFoot();

  /* an emptied cart must fall back to the first step, but never while the
     confirmation is on screen */
  if (count === 0 && cartStep !== "items" && cartStep !== "done") setCartStep("items");
}

function updateCartTotals() {
  var subtotal = Cart.subtotal();
  var shipping = Cart.shipping(selectedGovernorate);

  setText("cart-subtotal", formatPrice(subtotal));
  setText("cart-shipping", shipping === 0 ? "Free" : formatPrice(shipping));
  setText("cart-total", formatPrice(subtotal + shipping));
  setText("cart-shipping-label", "Delivery (" + governorateName(selectedGovernorate) + ")");

  var note = document.getElementById("cart-free-shipping");
  if (note) {
    if (subtotal >= FREE_SHIPPING_OVER) {
      note.className = "summary__note";
      note.textContent = "Free delivery unlocked. Orders over EGP 500 ship for free.";
    } else {
      note.className = "summary__note summary__note--plain";
      note.textContent = "Add " + formatPrice(FREE_SHIPPING_OVER - subtotal) + " more to get free delivery.";
    }
  }
}

function updateCartFoot() {
  var foot = document.getElementById("cart-foot");
  if (foot) foot.hidden = cartStep !== "items" || Cart.count() === 0;
}

function setCartStep(step) {
  if (step === "checkout" && Cart.count() === 0) step = "items";
  cartStep = step;

  var items = document.getElementById("cart-step-items");
  var form = document.getElementById("cart-checkout-form");
  var done = document.getElementById("cart-step-done");
  if (items) items.hidden = step !== "items";
  if (form) form.hidden = step !== "checkout";
  if (done) done.hidden = step !== "done";

  updateCartFoot();

  var body = document.querySelector(".cart-drawer__body");
  if (body) body.scrollTop = 0;

  if (step === "checkout") {
    prefillCheckoutForm();
    updateCheckoutSummary();
  }
}

/* ---------- Open and close ---------- */

function openCartDrawer(step) {
  var drawer = document.getElementById("cart-drawer");
  if (!drawer) return;

  lastCartTrigger = document.activeElement;
  renderCartDrawer();
  setCartStep(step || "items");

  /* the drawer shows the cart already, so drop any "added to cart" toasts */
  var stack = document.querySelector(".toast-stack");
  if (stack) stack.innerHTML = "";

  drawer.classList.add("is-open");
  drawer.setAttribute("aria-hidden", "false");
  var backdrop = document.getElementById("cart-backdrop");
  if (backdrop) backdrop.classList.add("is-open");
  document.body.classList.add("is-locked");

  var close = document.getElementById("cart-close");
  if (close) close.focus();
}

function closeCartDrawer() {
  var drawer = document.getElementById("cart-drawer");
  if (!drawer) return;

  drawer.classList.remove("is-open");
  drawer.setAttribute("aria-hidden", "true");
  var backdrop = document.getElementById("cart-backdrop");
  if (backdrop) backdrop.classList.remove("is-open");
  document.body.classList.remove("is-locked");

  if (lastCartTrigger && typeof lastCartTrigger.focus === "function") lastCartTrigger.focus();
  lastCartTrigger = null;
}

/* ---------- Checkout step ---------- */

function prefillCheckoutForm() {
  var user = typeof getCurrentUser === "function" ? getCurrentUser() : null;
  if (!user) return;
  var name = document.getElementById("cart-name");
  var phone = document.getElementById("cart-phone");
  if (name && !name.value) name.value = user.name || "";
  if (phone && !phone.value) phone.value = user.phone || "";
}

function updateCheckoutSummary() {
  var subtotal = Cart.subtotal();
  var shipping = Cart.shipping(selectedGovernorate);
  var count = Cart.count();

  setText("co-count", count + (count === 1 ? " item" : " items"));
  setText("co-subtotal", formatPrice(subtotal));
  setText("co-shipping", shipping === 0 ? "Free" : formatPrice(shipping));
  setText("co-total", formatPrice(subtotal + shipping));
}

function placeOrder(form) {
  var gov = document.getElementById("cart-gov");
  var governorateId = gov && gov.value ? gov.value : DEFAULT_GOVERNORATE;
  Cart.setGovernorate(governorateId);

  var lines = Cart.lines();
  var subtotal = Cart.subtotal();
  var shipping = Cart.shipping(governorateId);
  var now = new Date();

  var order = {
    number: "BZ-" + String(now.getFullYear()).slice(2) +
      String(now.getMonth() + 1).padStart(2, "0") + "-" +
      String(Math.floor(1000 + Math.random() * 9000)),
    date: now.toISOString(),
    items: lines.map(function (line) {
      return { id: line.product.id, name: line.product.name, qty: line.qty, price: line.product.price };
    }),
    subtotal: subtotal,
    shipping: shipping,
    total: subtotal + shipping,
    payment: "cash on delivery",
    name: document.getElementById("cart-name").value.trim(),
    phone: document.getElementById("cart-phone").value.trim(),
    address: document.getElementById("cart-address").value.trim(),
    city: document.getElementById("cart-city").value.trim(),
    governorate: governorateName(governorateId)
  };

  var orders = typeof readJson === "function" ? readJson(ORDERS_KEY, []) : [];
  if (!Array.isArray(orders)) orders = [];
  orders.unshift(order);
  if (typeof writeJson === "function") writeJson(ORDERS_KEY, orders);

  Cart.clear();
  showOrderDone(order);
  return order;
}

function showOrderDone(order) {
  setText("done-name", order.name.split(" ")[0] || "customer");
  setText("done-phone", order.phone);
  setText("done-number", order.number);
  setText("done-items", order.items.length + (order.items.length === 1 ? " item" : " items"));
  setText("done-total", formatPrice(order.total));
  var addressParts = [order.address, order.city, order.governorate].filter(function (part, index, all) {
    return part && all.indexOf(part) === index;
  });
  setText("done-address", addressParts.join(", "));

  var eta = new Date();
  var days = order.governorate === "Cairo" || order.governorate === "Giza" ? 3 : 5;
  eta.setDate(eta.getDate() + days);
  setText("done-eta", eta.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }));

  setCartStep("done");
}

/* ---------- Wiring ---------- */

function initCartDrawer() {
  var drawer = document.getElementById("cart-drawer");
  if (!drawer) return;

  /* Every "open cart" button on the page, including the one inside a toast */
  document.addEventListener("click", function (event) {
    if (event.target.closest("[data-open-cart]")) {
      event.preventDefault();
      openCartDrawer("items");
      return;
    }
    if (event.target.closest("[data-close-cart]")) {
      event.preventDefault();
      closeCartDrawer();
    }
  });

  var close = document.getElementById("cart-close");
  if (close) close.addEventListener("click", closeCartDrawer);

  var backdrop = document.getElementById("cart-backdrop");
  if (backdrop) backdrop.addEventListener("click", closeCartDrawer);

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && drawer.classList.contains("is-open")) closeCartDrawer();
  });

  /* Quantity buttons and remove links, by event delegation */
  var list = document.getElementById("cart-lines");
  if (list) {
    list.addEventListener("click", function (event) {
      var trigger = event.target.closest("[data-cart-action]");
      if (!trigger || trigger.tagName === "INPUT") return;
      var id = parseInt(trigger.getAttribute("data-id"), 10);
      var action = trigger.getAttribute("data-cart-action");
      var line = findLine(id);
      if (!line) return;

      if (action === "inc") {
        if (line.qty >= line.product.stock) {
          if (typeof showToast === "function") showToast("Only " + line.product.stock + " left in stock.", "info");
          return;
        }
        Cart.setQty(id, line.qty + 1);
      } else if (action === "dec") {
        if (line.qty <= 1) {
          Cart.remove(id);
          if (typeof showToast === "function") showToast(line.product.name + " removed from your cart.", "info");
        } else {
          Cart.setQty(id, line.qty - 1);
        }
      } else if (action === "remove") {
        Cart.remove(id);
        if (typeof showToast === "function") showToast(line.product.name + " removed from your cart.", "info");
      }
    });

    list.addEventListener("change", function (event) {
      var input = event.target.closest('input[data-cart-action="set"]');
      if (!input) return;
      var id = parseInt(input.getAttribute("data-id"), 10);
      var value = parseInt(input.value, 10);
      if (isNaN(value) || value < 1) value = 1;
      Cart.setQty(id, value);
    });
  }

  /* Step 1 -> step 2 */
  var checkout = document.getElementById("cart-checkout");
  if (checkout) {
    checkout.addEventListener("click", function () {
      if (Cart.count() === 0) return;
      setCartStep("checkout");
    });
  }

  var back = document.getElementById("cart-back");
  if (back) back.addEventListener("click", function () { setCartStep("items"); });

  var clear = document.getElementById("cart-clear");
  if (clear) {
    clear.addEventListener("click", function () {
      if (Cart.count() === 0) return;
      Cart.clear();
      if (typeof showToast === "function") showToast("Your cart is empty again.", "info");
    });
  }

  /* Delivery cost follows the governorate */
  var gov = document.getElementById("cart-gov");
  if (gov) {
    gov.addEventListener("change", function () {
      Cart.setGovernorate(gov.value);
      updateCheckoutSummary();
    });
  }

  var form = document.getElementById("cart-checkout-form");
  if (form) {
    initFormValidation(form);
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      hideAlert("cart-alert");
      if (!validateForm(form)) {
        showAlert("cart-alert", "Please check the highlighted fields before placing the order.", "error");
        return;
      }
      if (Cart.count() === 0) {
        setCartStep("items");
        return;
      }
      placeOrder(form);
    });
  }

  renderCartDrawer();
  updateCartBadge();
}

function findLine(id) {
  var lines = Cart.lines();
  for (var i = 0; i < lines.length; i++) {
    if (lines[i].product.id === id) return lines[i];
  }
  return null;
}
