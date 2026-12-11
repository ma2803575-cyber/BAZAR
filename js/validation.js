/* ==========================================================================
   validation.js - form validation for the login, register and checkout forms
   Rules live in the markup: data-validate="required|email"
   ========================================================================== */

var VALIDATORS = {
  required: {
    test: function (value) { return value.trim().length > 0; },
    message: "This field is required."
  },
  name: {
    test: function (value) {
      return /^[A-Za-z\u0600-\u06FF][A-Za-z\u0600-\u06FF .'-]{1,49}$/.test(value.trim());
    },
    message: "Enter your full name using letters only (at least 2 characters)."
  },
  email: {
    test: function (value) {
      return /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(value.trim());
    },
    message: "Enter a valid email address, for example name@example.com."
  },
  phone: {
    test: function (value) {
      return /^01[0125][0-9]{8}$/.test(value.replace(/[\s-]/g, ""));
    },
    message: "Enter an Egyptian mobile number of 11 digits starting with 01."
  },
  password: {
    test: function (value) {
      return value.length >= 8 && /[A-Za-z]/.test(value) && /[0-9]/.test(value);
    },
    message: "Use at least 8 characters with both letters and numbers."
  },
  address: {
    test: function (value) { return value.trim().length >= 8; },
    message: "Enter a full street address (at least 8 characters)."
  },
  city: {
    test: function (value) { return value.trim().length >= 2; },
    message: "Enter your city or district."
  },
  postal: {
    test: function (value) { return value.trim() === "" || /^[0-9]{5}$/.test(value.trim()); },
    message: "A postal code must be 5 digits."
  },
  cardnumber: {
    test: function (value) {
      var digits = value.replace(/\s/g, "");
      if (!/^[0-9]{16}$/.test(digits)) return false;
      /* Luhn check, the same test a card network uses */
      var sum = 0;
      var double = false;
      for (var i = digits.length - 1; i >= 0; i--) {
        var digit = parseInt(digits.charAt(i), 10);
        if (double) {
          digit *= 2;
          if (digit > 9) digit -= 9;
        }
        sum += digit;
        double = !double;
      }
      return sum % 10 === 0;
    },
    message: "Enter a valid 16 digit card number."
  },
  expiry: {
    test: function (value) {
      var match = /^(0[1-9]|1[0-2])\s*\/\s*([0-9]{2})$/.exec(value.trim());
      if (!match) return false;
      var month = parseInt(match[1], 10);
      var year = 2000 + parseInt(match[2], 10);
      var now = new Date();
      var currentYear = now.getFullYear();
      var currentMonth = now.getMonth() + 1;
      if (year < currentYear) return false;
      if (year === currentYear && month < currentMonth) return false;
      return year <= currentYear + 15;
    },
    message: "Use MM/YY and a date in the future."
  },
  cvv: {
    test: function (value) { return /^[0-9]{3,4}$/.test(value.trim()); },
    message: "The security code is 3 or 4 digits."
  },
  terms: {
    test: function (value, input) { return input.checked; },
    message: "Please accept the terms to continue."
  }
};

/* Show a message under one field */
function setFieldError(input, message) {
  var field = input.closest(".field") || input.closest(".checkline") || input.parentNode;
  if (!field) return;
  field.classList.add("is-invalid");
  field.classList.remove("is-valid");
  var error = field.querySelector(".error");
  if (!error) {
    error = document.createElement("span");
    error.className = "error";
    field.appendChild(error);
  }
  error.textContent = message;
  input.setAttribute("aria-invalid", "true");
}

function clearFieldError(input) {
  var field = input.closest(".field") || input.closest(".checkline") || input.parentNode;
  if (!field) return;
  field.classList.remove("is-invalid");
  var error = field.querySelector(".error");
  if (error) error.textContent = "";
  input.removeAttribute("aria-invalid");
}

/* Validate one input against its data-validate rules. Returns true when valid. */
function validateField(input) {
  var rules = (input.getAttribute("data-validate") || "").split("|");
  var label = input.getAttribute("data-label") || input.name || "This field";

  for (var i = 0; i < rules.length; i++) {
    var ruleName = rules[i].trim();
    if (!ruleName) continue;
    var rule = VALIDATORS[ruleName];
    if (!rule) continue;
    var value = input.type === "checkbox" ? "" : input.value;
    if (!rule.test(value, input)) {
      setFieldError(input, label + ": " + rule.message.replace("This field", "this field"));
      return false;
    }
  }

  /* Optional "must match another field" rule, e.g. confirm password */
  var matchSelector = input.getAttribute("data-match");
  if (matchSelector) {
    var other = document.querySelector(matchSelector);
    if (other && other.value !== input.value) {
      setFieldError(input, "The two passwords do not match.");
      return false;
    }
  }

  clearFieldError(input);
  var field = input.closest(".field");
  if (field && input.type !== "checkbox" && input.value.trim() !== "") {
    field.classList.add("is-valid");
  }
  return true;
}

/* Validate every tagged input inside a form. Focuses the first problem. */
function validateForm(form) {
  var inputs = form.querySelectorAll("[data-validate]");
  var firstInvalid = null;
  for (var i = 0; i < inputs.length; i++) {
    var ok = validateField(inputs[i]);
    if (!ok && !firstInvalid) firstInvalid = inputs[i];
  }
  if (firstInvalid) {
    firstInvalid.focus();
    if (typeof firstInvalid.scrollIntoView === "function") {
      firstInvalid.scrollIntoView({ block: "center", behavior: "smooth" });
    }
    return false;
  }
  return true;
}

/* Live feedback: check a field when the user leaves it, and clear the error as they fix it */
function initFormValidation(form) {
  if (!form) return;
  var inputs = form.querySelectorAll("[data-validate]");
  for (var i = 0; i < inputs.length; i++) {
    (function (input) {
      input.addEventListener("blur", function () {
        if (input.value.trim() === "" && input.getAttribute("data-validate").indexOf("required") === -1) return;
        validateField(input);
      });
      input.addEventListener("input", function () {
        var field = input.closest(".field");
        if (field && field.classList.contains("is-invalid")) validateField(input);
      });
      input.addEventListener("change", function () {
        if (input.type === "checkbox") validateField(input);
      });
    })(inputs[i]);
  }
}

/* Password strength meter used on the register page */
function scorePassword(value) {
  var score = 0;
  if (value.length >= 8) score++;
  if (value.length >= 12) score++;
  if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score++;
  if (/[0-9]/.test(value)) score++;
  if (/[^A-Za-z0-9]/.test(value)) score++;
  return Math.min(score, 4);
}

function initStrengthMeter(inputId, meterId, labelId) {
  var input = document.getElementById(inputId);
  var meter = document.getElementById(meterId);
  var label = document.getElementById(labelId);
  if (!input || !meter) return;

  var bars = meter.querySelectorAll("i");
  var names = ["Too weak", "Weak", "Fair", "Good", "Strong"];

  function update() {
    var score = scorePassword(input.value);
    for (var i = 0; i < bars.length; i++) {
      bars[i].className = "";
      if (input.value === "") continue;
      if (i < score) {
        bars[i].className = score <= 1 ? "on-weak" : score === 2 ? "on-fair" : "on-good";
      }
    }
    if (label) {
      label.textContent = input.value === "" ? "Use 8 or more characters with letters and numbers." : "Password strength: " + names[score];
    }
  }

  input.addEventListener("input", update);
  update();
}

/* Small helpers used by the checkout and auth flows */
function isEmail(value) {
  return VALIDATORS.email.test(value);
}

function isEgyptianPhone(value) {
  return VALIDATORS.phone.test(value);
}
