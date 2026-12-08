// Shreejal Bista – portfolio scripts
(function () {
  "use strict";

  var root = document.documentElement;

  // ---- Intro: terminal boot -> name decode -> split reveal ----
  (function intro() {
    var el = document.getElementById("intro");
    if (!el || !root.classList.contains("intro-on")) {
      root.classList.add("intro-revealed");
      return;
    }
    var nameEl = document.getElementById("introName");
    var finalText = nameEl ? nameEl.getAttribute("data-text") : "";
    var glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&@<>/\\*";
    var finished = false;
    var timers = [];

    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }

    function scramble() {
      if (!nameEl) return;
      var frame = 0, total = 26;
      (function step() {
        if (finished) return;
        var out = "";
        for (var i = 0; i < finalText.length; i++) {
          var ch = finalText[i];
          var lockAt = Math.floor((i / finalText.length) * total * 0.8) + 4;
          if (ch === " " || frame >= lockAt) out += ch;
          else out += '<span class="sc">' + glyphs[Math.floor(Math.random() * glyphs.length)] + "</span>";
        }
        nameEl.innerHTML = out;
        frame++;
        if (frame <= total) requestAnimationFrame(function () { setTimeout(step, 34); });
        else {
          nameEl.textContent = finalText;
          nameEl.classList.add("glitch");
        }
      })();
    }

    function finish() {
      if (finished) return;
      finished = true;
      timers.forEach(clearTimeout);
      if (nameEl) nameEl.textContent = finalText;
      try { sessionStorage.setItem("sb-intro", "1"); } catch (e) {}
      el.classList.add("done");
      root.classList.add("intro-revealed");
      setTimeout(function () {
        el.classList.add("gone");
        root.classList.remove("intro-on");
      }, 950);
      document.removeEventListener("keydown", finish);
    }

    later(scramble, 1300);
    later(finish, 3300);
    el.addEventListener("click", finish);
    document.addEventListener("keydown", finish);
  })();

  // ---- Scroll progress bar ----
  var progress = document.getElementById("progress");
  if (progress) {
    var updateProgress = function () {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.transform = "scaleX(" + (h > 0 ? window.scrollY / h : 0) + ")";
    };
    window.addEventListener("scroll", updateProgress, { passive: true });
    updateProgress();
  }

  // ---- Hero network animation (lightweight canvas) ----
  (function network() {
    var canvas = document.getElementById("net");
    if (!canvas || !canvas.getContext) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var ctx = canvas.getContext("2d");
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w, h, nodes = [], mouse = { x: -999, y: -999 }, running = true;

    function resize() {
      var r = canvas.getBoundingClientRect();
      w = r.width; h = r.height;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.min(70, Math.floor((w * h) / 18000));
      nodes = [];
      for (var i = 0; i < count; i++) {
        nodes.push({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35 });
      }
    }

    function draw() {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < nodes.length; i++) {
        var a = nodes[i];
        a.x += a.vx; a.y += a.vy;
        if (a.x < 0 || a.x > w) a.vx *= -1;
        if (a.y < 0 || a.y > h) a.vy *= -1;
        for (var j = i + 1; j < nodes.length; j++) {
          var b = nodes[j], dx = a.x - b.x, dy = a.y - b.y, d = dx * dx + dy * dy;
          if (d < 14000) {
            ctx.strokeStyle = "rgba(56,189,248," + (0.18 * (1 - d / 14000)) + ")";
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
        var mdx = a.x - mouse.x, mdy = a.y - mouse.y, md = mdx * mdx + mdy * mdy;
        if (md < 26000) {
          ctx.strokeStyle = "rgba(167,139,250," + (0.35 * (1 - md / 26000)) + ")";
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
        ctx.fillStyle = "rgba(56,189,248,.7)";
        ctx.beginPath(); ctx.arc(a.x, a.y, 1.6, 0, Math.PI * 2); ctx.fill();
      }
      requestAnimationFrame(draw);
    }

    var hero = canvas.parentElement;
    hero.addEventListener("mousemove", function (e) {
      var r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    });
    hero.addEventListener("mouseleave", function () { mouse.x = mouse.y = -999; });

    // pause when hero is off-screen to save battery
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) {
        var vis = en[0].isIntersecting;
        if (vis && !running) { running = true; requestAnimationFrame(draw); }
        else if (!vis) running = false;
      }).observe(hero);
    }
    window.addEventListener("resize", resize);
    resize();
    requestAnimationFrame(draw);
  })();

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
