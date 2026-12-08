// Shreejal Bista – portfolio scripts
(function () {
  "use strict";

  // ---- Smooth scrolling for in-page links (kept from the original) ----
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener("click", function (e) {
      var id = this.getAttribute("href");
      var target = id.length > 1 && document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: "smooth" });
      closeMenu();
    });
  });

  // ---- Mobile menu ----
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  function closeMenu() {
    if (!nav) return;
    nav.classList.remove("open");
    if (toggle) {
      toggle.setAttribute("aria-expanded", "false");
      toggle.innerHTML = '<i class="fas fa-bars"></i>';
    }
  }
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.innerHTML = open ? '<i class="fas fa-xmark"></i>' : '<i class="fas fa-bars"></i>';
    });
  }

  // ---- Navbar shadow, back-to-top, active section ----
  var navbar = document.querySelector(".navbar");
  var toTop = document.getElementById("toTop");
  var sections = Array.prototype.slice.call(document.querySelectorAll("main section[id]"));
  var navLinks = Array.prototype.slice.call(document.querySelectorAll("#site-nav a"));

  function onScroll() {
    var y = window.scrollY;
    if (navbar) navbar.classList.toggle("scrolled", y > 10);
    if (toTop) toTop.classList.toggle("show", y > 600);

    var current = "";
    sections.forEach(function (s) {
      if (y >= s.offsetTop - 120) current = s.id;
    });
    navLinks.forEach(function (a) {
      a.classList.toggle("active", a.getAttribute("href") === "#" + current);
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  if (toTop) toTop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });

  // ---- Reveal on scroll ----
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("visible"); });
  }

  // ---- Typing effect ----
  var typedEl = document.getElementById("typed");
  var phrases = [
    "whoami → Shreejal Bista",
    "wazuh --detect --mitre-attack",
    "elastic-siem query --kql",
    "iso27001 --gap-analysis",
    "npm run build && ship"
  ];
  if (typedEl) {
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      typedEl.textContent = phrases[0];
    } else {
      var p = 0, i = 0, deleting = false;
      (function tick() {
        var word = phrases[p];
        i += deleting ? -1 : 1;
        typedEl.textContent = word.slice(0, i);
        var delay = deleting ? 35 : 70;
        if (!deleting && i === word.length) { deleting = true; delay = 1600; }
        else if (deleting && i === 0) { deleting = false; p = (p + 1) % phrases.length; delay = 300; }
        setTimeout(tick, delay);
      })();
    }
  }

  // ---- Project filters ----
  var filters = document.querySelectorAll(".filter");
  var cards = document.querySelectorAll(".projects .card");
  filters.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var f = btn.getAttribute("data-filter");
      filters.forEach(function (b) {
        b.classList.toggle("active", b === btn);
        b.setAttribute("aria-selected", String(b === btn));
      });
      cards.forEach(function (c) {
        c.classList.toggle("hide", f !== "all" && c.getAttribute("data-cat") !== f);
      });
    });
  });

  // ---- Card spotlight follows the mouse ----
  cards.forEach(function (card) {
    card.addEventListener("mousemove", function (e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty("--mx", (e.clientX - r.left) + "px");
      card.style.setProperty("--my", (e.clientY - r.top) + "px");
    });
  });

  // ---- Toast (replaces alert pop-ups) ----
  var toast = document.getElementById("toast");
  var toastTimer;
  function showToast(msg, type) {
    if (!toast) return;
    toast.textContent = msg;
    toast.className = "show " + (type || "");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.className = ""; }, 4000);
  }

  // ---- Contact form: same Web3Forms endpoint and key as before ----
  var form = document.getElementById("contact-form");
  if (form) {
    form.addEventListener("submit", async function (e) {
      e.preventDefault();

      var submitBtn = document.getElementById("submitBtn");
      var original = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending...";

      var data = Object.fromEntries(new FormData(form));
      // Phone is optional: don't send an empty field
      if (!data.phone || !data.phone.trim()) delete data.phone;

      try {
        var response = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(data)
        });
        var result = await response.json().catch(function () { return {}; });

        if (response.ok && result.success !== false) {
          showToast("Message sent successfully! I'll get back to you soon.", "success");
          form.reset();
        } else {
          showToast(result.message || "Failed to send message. Please try again.", "error");
        }
      } catch (error) {
        console.error("Error:", error);
        showToast("An error occurred. Please try again.", "error");
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = original;
      }
    });
  }

  // ---- Footer year ----
  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
})();
