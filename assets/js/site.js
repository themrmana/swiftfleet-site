/* Swift Fleet - progressive enhancement only.
   Everything on the site works with this file absent or blocked. */
(function () {
  "use strict";

  document.documentElement.classList.remove("no-js");
  document.documentElement.classList.add("js");

  /* ---------------------------------------------------------------------
     Mobile navigation
     --------------------------------------------------------------------- */
  var toggle = document.querySelector("[data-nav-toggle]");
  var nav = document.getElementById("primary-nav");

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.getAttribute("data-open") === "true";
      nav.setAttribute("data-open", open ? "false" : "true");
      toggle.setAttribute("aria-expanded", open ? "false" : "true");
    });

    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        nav.setAttribute("data-open", "false");
        toggle.setAttribute("aria-expanded", "false");
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.getAttribute("data-open") === "true") {
        nav.setAttribute("data-open", "false");
        toggle.setAttribute("aria-expanded", "false");
        toggle.focus();
      }
    });
  }

  /* ---------------------------------------------------------------------
     Enquiry form
     Submits normally to whatever endpoint is set in the form action.
     This only adds a spam honeypot check and a friendlier busy state.
     If the action has not been configured yet, it stops the submit and
     says so rather than silently losing the message.
     --------------------------------------------------------------------- */
  var form = document.querySelector("[data-enquiry-form]");

  if (form) {
    var status = form.querySelector("[data-form-status]");
    var submit = form.querySelector("[type=submit]");

    form.addEventListener("submit", function (e) {
      var trap = form.querySelector(".honey input");
      if (trap && trap.value !== "") {
        e.preventDefault();
        return;
      }

      var action = form.getAttribute("action") || "";

      if (action === "" || action.indexOf("REPLACE") !== -1) {
        e.preventDefault();
        if (status) {
          status.hidden = false;
          status.textContent =
            "Sorry, this form is not reaching us yet. Please email your list to " +
            "sales@swiftfleet.ca and we will pick it up from there.";
          status.focus();
        }
        return;
      }

      if (submit) {
        submit.setAttribute("aria-busy", "true");
        submit.textContent = "Sending";
      }
    });
  }

  /* ---------------------------------------------------------------------
     Current year in the footer
     --------------------------------------------------------------------- */
  var year = document.querySelector("[data-year]");
  if (year) { year.textContent = String(new Date().getFullYear()); }
})();
