// Jasmeet Johal portfolio. Progressive enhancement only:
// the page reads fine with JavaScript off.
(function () {
  "use strict";

  var root = document.documentElement;

  /* Footer year */
  var yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* Dark mode toggle, persisted */
  var themeToggle = document.getElementById("themeToggle");
  var themeIcon = document.getElementById("themeIcon");
  var themeLabel = document.getElementById("themeLabel");

  function currentTheme() {
    var set = root.getAttribute("data-theme");
    if (set === "dark" || set === "light") return set;
    if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      return "dark";
    }
    return "light";
  }

  function renderTheme(theme) {
    var dark = theme === "dark";
    if (themeToggle) {
      themeToggle.setAttribute("aria-pressed", String(dark));
      themeToggle.setAttribute("aria-label", dark ? "Turn dark mode off" : "Turn dark mode on");
    }
    if (themeIcon) themeIcon.textContent = dark ? "\u2600" : "\u263E";
    if (themeLabel) themeLabel.textContent = dark ? "Light" : "Dark";
  }

  // Respect the visitor's system preference on first visit.
  if (!root.getAttribute("data-theme")) {
    root.setAttribute("data-theme", currentTheme());
  }
  renderTheme(currentTheme());

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var next = currentTheme() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("jj-theme", next); } catch (e) { /* ignore */ }
      renderTheme(next);
    });
  }

  /* Pause animation toggle, persisted */
  var motionToggle = document.getElementById("motionToggle");
  var motionIcon = document.getElementById("motionIcon");
  var motionLabel = document.getElementById("motionLabel");

  function renderMotion(paused) {
    if (motionToggle) {
      motionToggle.setAttribute("aria-pressed", String(paused));
      motionToggle.setAttribute("aria-label", paused ? "Resume animations" : "Pause animations");
    }
    if (motionIcon) motionIcon.textContent = paused ? "\u25B6" : "\u275A\u275A";
    if (motionLabel) motionLabel.textContent = paused ? "Play" : "Pause";
  }

  var motionPaused = false;
  try { motionPaused = localStorage.getItem("jj-motion") === "paused"; } catch (e) { /* ignore */ }
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    motionPaused = true;
  }
  root.setAttribute("data-motion", motionPaused ? "paused" : "running");
  renderMotion(motionPaused);

  if (motionToggle) {
    motionToggle.addEventListener("click", function () {
      motionPaused = !motionPaused;
      root.setAttribute("data-motion", motionPaused ? "paused" : "running");
      try { localStorage.setItem("jj-motion", motionPaused ? "paused" : "running"); } catch (e) { /* ignore */ }
      renderMotion(motionPaused);
    });
  }

  /* Featured stops dock */
  var stops = [
    {
      title: "App Support Incident Platform",
      summary: "A small, complete version of the tools a support team uses every day. Incidents carry severities and SLAs, escalate by policy, and can be opened by a simulated service health failure. From there you search the logs, check SQL investigation queries, match a knowledge base article, resolve with a root cause, and export analytics as CSV for BI tools. Python standard library and SQLite, synthetic data only.",
      tags: ["Incident management", "SLAs and escalation", "Logs", "SQL", "Knowledge base", "CSV exports"],
      repo: "https://github.com/jasjohal200/app-support-incident-platform"
    },
    {
      title: "Deployment and Monitoring Platform",
      summary: "A Python app with /health, /metrics and /version endpoints, containerised with Docker and watched by Prometheus and Grafana. GitHub Actions runs the tests and scans, Terraform describes the setup, and health-check plus rollback scripts cover the bad day. A Linux runbook ties the operations side together.",
      tags: ["Docker", "Prometheus", "Grafana", "GitHub Actions CI", "Terraform", "Rollback"],
      repo: "https://github.com/jasjohal200/deployment-monitoring-platform"
    },
    {
      title: "Helpdesk Ticketing API",
      summary: "A support ticketing app: an ASP.NET Core (.NET 10) REST API with a small browser dashboard, backed by PostgreSQL 17. It runs as a non-root Docker container and ships with Helm charts for GKE behind an HTTPS gateway with Identity-Aware Proxy. Separate live and ready health checks stop a database outage turning into a restart loop. Contributor project, original repository linked in the repo.",
      tags: [".NET 10", "PostgreSQL 17", "REST API", "Docker", "Helm", "GKE"],
      repo: "https://github.com/jasjohal200/helpdesk-ticketing-api"
    },
    {
      title: "CloudOps Incident Tracker (AWS)",
      summary: "Incident tracking as a three-tier system on AWS. An ASP.NET Core MVC web front end talks to a .NET 8 Web API with /api/incidents and /healthz, data access is Entity Framework Core, and RDS SQL Server sits in isolated database subnets. Terraform builds the VPC across two availability zones. Contributor project, original repository linked in the repo.",
      tags: ["AWS", ".NET 8", "EF Core", "RDS SQL Server", "Terraform", "Health checks"],
      repo: "https://github.com/jasjohal200/cloudops-incident-tracker-aws"
    }
  ];

  var buttons = Array.prototype.slice.call(document.querySelectorAll(".stop[data-stop]"));
  var noteCounter = document.getElementById("noteCounter");
  var discoveredEl = document.getElementById("discovered");
  var noteTitle = document.getElementById("noteTitle");
  var noteSummary = document.getElementById("noteSummary");
  var noteTags = document.getElementById("noteTags");
  var noteRepo = document.getElementById("noteRepo");
  var discovered = {};
  var notePanel = document.getElementById("notePanel");
  var noteProgress = document.getElementById("noteProgress");
  var accents = ["#ed9a5e", "#a493c9", "#7d9b57", "#d9a92e"];

  function pad(n) { return (n < 10 ? "0" : "") + n; }

  function selectStop(index, focusButton) {
    var stop = stops[index];
    if (!stop) return;
    discovered[index] = true;

    buttons.forEach(function (btn, i) {
      var active = i === index;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    if (noteCounter) noteCounter.textContent = "You\u2019re exploring " + pad(index + 1) + " / " + pad(stops.length);
    if (discoveredEl) {
      var count = Object.keys(discovered).length;
      discoveredEl.textContent = count + " of " + stops.length + " stops discovered";
    }
    if (noteTitle) noteTitle.textContent = stop.title;
    if (noteSummary) noteSummary.textContent = stop.summary;
    if (noteTags) {
      noteTags.innerHTML = "";
      stop.tags.forEach(function (tag) {
        var li = document.createElement("li");
        li.textContent = tag;
        noteTags.appendChild(li);
      });
    }
    if (noteRepo) noteRepo.setAttribute("href", stop.repo);
    if (notePanel) notePanel.style.setProperty("--note-accent", accents[index] || accents[0]);
    if (noteProgress) noteProgress.style.width = ((index + 1) / stops.length * 100) + "%";
    if (focusButton && buttons[index]) buttons[index].focus();
  }

  buttons.forEach(function (btn, i) {
    btn.addEventListener("click", function () { selectStop(i, false); });
    btn.addEventListener("keydown", function (event) {
      var next = null;
      if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (i + 1) % buttons.length;
      if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (i - 1 + buttons.length) % buttons.length;
      if (event.key === "Home") next = 0;
      if (event.key === "End") next = buttons.length - 1;
      if (next !== null) {
        event.preventDefault();
        selectStop(next, true);
      }
    });
  });

  if (buttons.length) selectStop(0, false);

  /* Header shadow after scrolling a little */
  var header = document.querySelector(".site-header");
  function onScroll() {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 12);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Gentle reveal on scroll, only when motion is welcome */
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var revealEls = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));
  if (!reduceMotion && !motionPaused && "IntersectionObserver" in window) {
    revealEls.forEach(function (el) { el.classList.add("reveal"); });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  }

  /* Count up the hero stats once */
  var counters = Array.prototype.slice.call(document.querySelectorAll("[data-count]"));
  if (!reduceMotion && !motionPaused && counters.length) {
    counters.forEach(function (el) {
      var target = parseInt(el.getAttribute("data-count"), 10) || 0;
      var start = null;
      function tick(ts) {
        if (!start) start = ts;
        var p = Math.min((ts - start) / 700, 1);
        el.textContent = String(Math.round(target * p));
        if (p < 1) window.requestAnimationFrame(tick);
      }
      window.requestAnimationFrame(tick);
    });
  }
})();
