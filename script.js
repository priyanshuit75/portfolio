/**
 * Priyanshu Kumar — Game Developer Portfolio Logic
 */

(function () {
  "use strict";

  const data = window.PORTFOLIO_DATA;
  if (!data) return;

  const { profile, stats, games, otherWork, skills, tools } = data;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Fallback SVG cover generator (used if an external itch.io image is blocked/offline)
  function makeFallbackSvg(title, accent) {
    const safeTitle = String(title).replace(/[<>&'"]/g, "");
    const safeAccent = String(accent || "#ffb703");
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#1a1d31"/>
          <stop offset="100%" stop-color="#0f1226"/>
        </linearGradient>
      </defs>
      <rect width="800" height="500" fill="url(#g)"/>
      <circle cx="680" cy="90" r="180" fill="${safeAccent}" fill-opacity="0.18"/>
      <text x="56" y="255" font-family="system-ui,sans-serif" font-size="56" font-weight="700" fill="#f2f2f7">${safeTitle}</text>
      <text x="56" y="300" font-family="monospace" font-size="22" fill="${safeAccent}">Unreal Engine 5.7</text>
    </svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  function bindImageFallback(img, title, accent) {
    if (!img) return;
    img.addEventListener("error", () => {
      if (img.dataset.fallbackApplied) return;
      img.dataset.fallbackApplied = "1";
      img.src = makeFallbackSvg(title, accent);
    }, { once: true });
  }

  // Toast helper
  let toastTimer = null;
  function showToast(message) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = message;
    el.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("is-visible"), 2600);
  }

  // Copy text helper
  async function copyText(text, label) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(`Copied ${label}: ${text}`);
    } catch {
      const input = document.createElement("textarea");
      input.value = text;
      input.style.position = "fixed";
      input.style.opacity = "0";
      document.body.appendChild(input);
      input.select();
      try {
        document.execCommand("copy");
        showToast(`Copied ${label}`);
      } catch {
        showToast("Copy unavailable — please copy manually");
      }
      input.remove();
    }
  }

  // Escape HTML helper for template strings
  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* -----------------------------------------------------------------------
   * 1. Populate Profile, Stats, About, Socials
   * ----------------------------------------------------------------------- */
  function initProfile() {
    document.getElementById("hero-eyebrow").textContent = profile.eyebrow;
    document.getElementById("hero-name").textContent = profile.headline;
    document.getElementById("hero-subline").textContent = profile.headlineAccent;
    document.getElementById("hero-bio").textContent = profile.bio;
    document.getElementById("year").textContent = new Date().getFullYear();

    const statsEl = document.getElementById("stats-strip");
    statsEl.innerHTML = stats
      .map(
        (s) => `
        <div class="stat-item">
          <span class="stat-val">${esc(s.value)}</span>
          <span class="stat-label">${esc(s.label)}</span>
        </div>`
      )
      .join("");

    const aboutEl = document.getElementById("about-paragraphs");
    aboutEl.innerHTML = profile.aboutExtended
      .map((p) => `<p>${esc(p)}</p>`)
      .join("");

    const aboutEmailEl = document.getElementById("about-email-val");
    if (aboutEmailEl && profile.socials && profile.socials.email) {
      aboutEmailEl.innerHTML = `<a href="mailto:${esc(profile.socials.email)}" class="inline-link">${esc(profile.socials.email)}</a>`;
    }

    // Render any optional social links configured in games.js
    const socialRow = document.getElementById("social-row");
    const socialDefs = [
      { key: "youtube", label: "YouTube ↗" },
      { key: "github", label: "GitHub ↗" },
      { key: "linkedin", label: "LinkedIn ↗" }
    ];
    socialDefs.forEach(({ key, label }) => {
      const value = (profile.socials && profile.socials[key]) || "";
      if (!value) return;
      const a = document.createElement("a");
      a.className = "btn btn-sm btn-ghost";
      a.href = value;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = label;
      socialRow.appendChild(a);
    });

    if (profile.socials && profile.socials.email) {
      const email = profile.socials.email;
      const mailLink = document.createElement("a");
      mailLink.className = "btn btn-sm btn-ghost";
      mailLink.href = `mailto:${email}`;
      mailLink.textContent = `Email: ${email}`;
      socialRow.appendChild(mailLink);

      const copyEmailBtn = document.createElement("button");
      copyEmailBtn.type = "button";
      copyEmailBtn.className = "btn btn-sm btn-ghost";
      copyEmailBtn.textContent = "Copy Email";
      copyEmailBtn.addEventListener("click", () => copyText(email, "email"));
      socialRow.appendChild(copyEmailBtn);
    }

    document.getElementById("copy-itch-btn").addEventListener("click", () => {
      copyText(profile.itchUrl, "itch.io link");
    });
  }

  /* -----------------------------------------------------------------------
   * 2. Hero Featured Showcase Carousel
   * ----------------------------------------------------------------------- */
  let activeShowcaseIdx = 0;
  let showcaseTimer = null;
  let showcasePaused = false;

  function renderShowcase(idx) {
    activeShowcaseIdx = (idx + games.length) % games.length;
    const game = games[activeShowcaseIdx];
    const frame = document.getElementById("showcase-frame");
    const img = document.getElementById("showcase-img");

    frame.style.setProperty("--card-accent", game.accent);
    img.dataset.fallbackApplied = "";
    img.src = game.cover;
    img.alt = `${game.title} cover artwork`;
    bindImageFallback(img, game.title, game.accent);

    document.getElementById("showcase-platform").textContent = game.platform;
    document.getElementById("showcase-genre").textContent = game.genre;
    document.getElementById("showcase-index").textContent = `${String(activeShowcaseIdx + 1).padStart(2, "0")} / ${String(games.length).padStart(2, "0")}`;
    document.getElementById("showcase-engine").textContent = game.engine;
    document.getElementById("showcase-title").textContent = game.title;
    document.getElementById("showcase-tagline").textContent = game.tagline;
    document.getElementById("showcase-itch-link").href = game.url;

    const tabs = document.querySelectorAll(".showcase-tab");
    tabs.forEach((tab, i) => {
      const active = i === activeShowcaseIdx;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
      // Restart progress bar animation cleanly
      if (active) {
        tab.classList.remove("is-active");
        void tab.offsetWidth;
        tab.classList.add("is-active");
      }
    });
  }

  function startShowcaseAuto() {
    if (reducedMotion) return;
    clearInterval(showcaseTimer);
    showcaseTimer = setInterval(() => {
      if (!showcasePaused && document.getElementById("game-modal").hidden) {
        renderShowcase(activeShowcaseIdx + 1);
      }
    }, 6000);
  }

  function initShowcase() {
    const tabsContainer = document.getElementById("showcase-tabs");
    tabsContainer.innerHTML = games
      .map(
        (g, i) => `
        <button class="showcase-tab ${i === 0 ? "is-active" : ""}" role="tab" aria-selected="${i === 0}" data-idx="${i}" type="button">
          <img src="${esc(g.coverCard)}" alt="" loading="lazy" />
          <span>${esc(g.title)}</span>
        </button>`
      )
      .join("");

    tabsContainer.querySelectorAll("img").forEach((img, i) => {
      bindImageFallback(img, games[i].title, games[i].accent);
    });

    tabsContainer.addEventListener("click", (e) => {
      const btn = e.target.closest(".showcase-tab");
      if (!btn) return;
      renderShowcase(Number(btn.dataset.idx));
      startShowcaseAuto();
    });

    const wrap = document.querySelector(".hero-showcase");
    wrap.addEventListener("mouseenter", () => (showcasePaused = true));
    wrap.addEventListener("mouseleave", () => (showcasePaused = false));

    document.getElementById("showcase-details-btn").addEventListener("click", () => {
      openGameModal(games[activeShowcaseIdx].id, "overview");
    });

    document.getElementById("showcase-play-btn").addEventListener("click", () => {
      openGameModal(games[activeShowcaseIdx].id, "trailer");
    });

    renderShowcase(0);
    startShowcaseAuto();
  }

  /* -----------------------------------------------------------------------
   * 3. Games Gallery + Filtering
   * ----------------------------------------------------------------------- */
  const filterDefs = [
    { id: "all", label: "All Games", test: () => true },
    { id: "Windows", label: "Windows", test: (g) => g.platform === "Windows" },
    { id: "Android", label: "Android", test: (g) => g.platform === "Android" },
    { id: "3D", label: "3D", test: (g) => g.dimension === "3D" },
    { id: "2D", label: "2D", test: (g) => g.dimension === "2D" },
    { id: "Platformer", label: "Platformer", test: (g) => g.genres.includes("Platformer") }
  ];

  let activeFilter = "all";

  function renderFilters() {
    const bar = document.getElementById("filter-bar");
    bar.innerHTML = filterDefs
      .map((f) => {
        const count = games.filter(f.test).length;
        return `<button type="button" class="filter-btn ${activeFilter === f.id ? "is-active" : ""}" data-filter="${esc(f.id)}">
          ${esc(f.label)} <span class="filter-count">${count}</span>
        </button>`;
      })
      .join("");

    bar.addEventListener("click", (e) => {
      const btn = e.target.closest(".filter-btn");
      if (!btn) return;
      activeFilter = btn.dataset.filter;
      bar.querySelectorAll(".filter-btn").forEach((b) => {
        b.classList.toggle("is-active", b.dataset.filter === activeFilter);
      });
      renderGamesGrid();
    });
  }

  function renderGamesGrid() {
    const grid = document.getElementById("games-grid");
    const def = filterDefs.find((f) => f.id === activeFilter) || filterDefs[0];
    const list = games.filter(def.test);

    if (!list.length) {
      grid.innerHTML = `<div class="empty-state">No games match this filter yet.</div>`;
      return;
    }

    grid.innerHTML = list
      .map(
        (g) => `
        <article class="game-card reveal is-in" style="--card-accent: ${esc(g.accent)}" data-game-id="${esc(g.id)}">
          <div class="game-card-media" data-open-game="${esc(g.id)}" data-open-tab="overview" role="button" tabindex="0" aria-label="Inspect ${esc(g.title)} details">
            <img src="${esc(g.cover)}" alt="${esc(g.title)} screenshot cover" loading="lazy" />
            <div class="game-card-scrim" aria-hidden="true"></div>
            <div class="game-card-top">
              <div style="display:flex;gap:0.4rem;flex-wrap:wrap;">
                <span class="pill pill-accent">${esc(g.platform)}</span>
                <span class="pill pill-glass">${esc(g.dimension)}</span>
              </div>
              <button class="game-card-play" type="button" data-open-game="${esc(g.id)}" data-open-tab="trailer" aria-label="Watch ${esc(g.title)} trailer" title="Watch Trailer">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
                  <path d="M8 5v14l11-7z"/>
                </svg>
              </button>
            </div>
            <span class="game-card-size">${esc(g.fileSize)} · ${esc(g.price)}</span>
          </div>

          <div class="game-card-body">
            <div class="game-card-meta">
              <span class="game-card-genre">${esc(g.genres.join(" / "))}</span>
              <span class="mono-label">${esc(g.status)} · ${esc(g.updated)}</span>
            </div>
            <h3 class="game-card-title">${esc(g.title)}</h3>
            <p class="game-card-desc">${esc(g.shortDesc)}</p>

            <div class="tag-row">
              ${g.tags.slice(0, 5).map((t) => `<span class="tag-chip">${esc(t)}</span>`).join("")}
            </div>

            <div class="game-card-actions">
              <button class="btn btn-sm btn-primary" type="button" data-open-game="${esc(g.id)}" data-open-tab="overview">
                View Details
              </button>
              <a class="btn btn-sm btn-ghost" href="${esc(g.url)}" target="_blank" rel="noopener noreferrer">
                itch.io ↗
              </a>
            </div>
          </div>
        </article>`
      )
      .join("");

    grid.querySelectorAll(".game-card-media img").forEach((img, idx) => {
      bindImageFallback(img, list[idx].title, list[idx].accent);
    });
  }

  /* -----------------------------------------------------------------------
   * 4. Other Work, Skills (Blueprint Nodes) & Tools
   * ----------------------------------------------------------------------- */
  function renderSkillsAndTools() {
    const otherWorkList = document.getElementById("other-work-list");
    if (otherWorkList && Array.isArray(otherWork)) {
      otherWorkList.innerHTML = otherWork
        .map((item) => {
          const actionHtml = item.url
            ? `<div class="other-work-action">
                <a href="${esc(item.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">
                  Open Web App <span aria-hidden="true">↗</span>
                </a>
              </div>`
            : "";
          const roleHtml = item.roleNote
            ? `<p class="other-work-role"><strong>My role:</strong> ${esc(item.roleNote)}</p>`
            : "";
          return `
            <article class="other-work-card reveal">
              <div class="other-work-main">
                <div class="other-work-badges">
                  <span class="pill pill-accent">${esc(item.badge)}</span>
                  <span class="pill pill-glass">${esc(item.type)}</span>
                </div>
                <h3 class="other-work-title">${esc(item.title)}</h3>
                <p class="other-work-desc">${esc(item.description)}</p>
                ${roleHtml}
                <div class="tag-row" style="margin-bottom:0;margin-top:0.25rem;">
                  ${item.tech.map((t) => `<span class="tag-chip">${esc(t)}</span>`).join("")}
                </div>
              </div>
              ${actionHtml}
            </article>`;
        })
        .join("");
    }

    const skillsGrid = document.getElementById("skills-grid");
    skillsGrid.innerHTML = skills
      .map(
        (s) => `
        <article class="bp-node reveal" style="--pin-color: ${esc(s.pinColor)}">
          <div class="bp-header">
            <span class="bp-node-label"><span class="bp-pin" aria-hidden="true"></span>${esc(s.node)}</span>
            <span class="bp-exec" aria-hidden="true">▷</span>
          </div>
          <div class="bp-body">
            <span class="bp-cat">${esc(s.category)}</span>
            <h3 class="bp-title">${esc(s.title)}</h3>
            <p class="bp-desc">${esc(s.description)}</p>
            <ul class="bp-items">
              ${s.items.map((item) => `<li>${esc(item)}</li>`).join("")}
            </ul>
          </div>
        </article>`
      )
      .join("");

    const toolsGrid = document.getElementById("tools-grid");
    if (toolsGrid && Array.isArray(tools)) {
      toolsGrid.innerHTML = tools
        .map(
          (t) => `
          <article class="tool-card reveal" style="--tool-accent: ${esc(t.accent)}">
            <div class="tool-logo">${t.svg}</div>
            <div>
              <h3 class="tool-name">${esc(t.name)}</h3>
              <p class="tool-cat">${esc(t.category)}</p>
            </div>
          </article>`
        )
        .join("");
    }
  }

  /* -----------------------------------------------------------------------
   * 5. Game Detail Modal & Tabs
   * ----------------------------------------------------------------------- */
  const modal = document.getElementById("game-modal");
  const modalShell = modal.querySelector(".modal-shell");
  const modalBody = document.getElementById("modal-body");
  let currentGame = null;
  let currentTab = "overview";
  let lastFocused = null;

  function openGameModal(gameId, tab = "overview") {
    const game = games.find((g) => g.id === gameId);
    if (!game) return;

    currentGame = game;
    currentTab = tab;
    lastFocused = document.activeElement;

    modalShell.style.setProperty("--modal-accent", game.accent);

    const bannerImg = document.getElementById("modal-banner-img");
    bannerImg.dataset.fallbackApplied = "";
    bannerImg.src = game.banner || game.cover;
    bannerImg.alt = `${game.title} banner`;
    bindImageFallback(bannerImg, game.title, game.accent);

    document.getElementById("modal-badges").innerHTML = `
      <span class="pill pill-accent">${esc(game.platform)}</span>
      <span class="pill pill-glass">${esc(game.dimension)}</span>
      <span class="pill pill-glass">${esc(game.engine)}</span>
      <span class="pill pill-glass">${esc(game.fileSize)}</span>
    `;
    document.getElementById("modal-title").textContent = game.title;
    document.getElementById("modal-tagline").textContent = game.tagline;
    document.getElementById("modal-itch-btn").href = game.url;
    document.getElementById("modal-shot-count").textContent = `(${game.screenshots.length})`;

    modal.hidden = false;
    document.body.classList.add("modal-open");
    renderModalTab(tab);

    document.getElementById("modal-close").focus();
  }

  function closeGameModal() {
    if (modal.hidden) return;
    modal.hidden = true;
    // Clear body so any playing YouTube iframe stops immediately
    modalBody.innerHTML = "";
    document.body.classList.remove("modal-open");
    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
    }
  }

  function renderModalTab(tab) {
    if (!currentGame) return;
    currentTab = tab;
    const g = currentGame;

    modal.querySelectorAll(".modal-tab").forEach((btn) => {
      const active = btn.dataset.tab === tab;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });

    if (tab === "overview") {
      modalBody.innerHTML = `
        <div class="modal-prose">
          <h3 class="modal-subhead">About ${esc(g.title)}</h3>
          ${g.description.map((p) => `<p>${esc(p)}</p>`).join("")}
        </div>
        <h3 class="modal-subhead">Key Features & Mechanics</h3>
        <div class="features-grid">
          ${g.features
            .map(
              (f) => `
              <div class="feature-box">
                <h4>${esc(f.title)}</h4>
                <p>${esc(f.detail)}</p>
              </div>`
            )
            .join("")}
        </div>
        <h3 class="modal-subhead">Tags</h3>
        <div class="tag-row" style="margin-bottom:0;">
          ${g.tags.map((t) => `<span class="tag-chip">${esc(t)}</span>`).join("")}
        </div>
      `;
    } else if (tab === "trailer") {
      const ytUrl = `https://www.youtube.com/watch?v=${encodeURIComponent(g.youtubeId)}`;
      const embedUrl = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(g.youtubeId)}?rel=0&modestbranding=1`;
      modalBody.innerHTML = `
        <h3 class="modal-subhead">Gameplay Trailer</h3>
        <div class="trailer-wrap">
          <iframe
            src="${embedUrl}"
            title="${esc(g.title)} gameplay trailer"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowfullscreen
            loading="lazy"
          ></iframe>
        </div>
        <div class="trailer-note">
          <span>If the embed is blocked in your browser, watch directly on YouTube.</span>
          <a class="btn btn-sm btn-ghost" href="${ytUrl}" target="_blank" rel="noopener noreferrer">Open on YouTube ↗</a>
        </div>
      `;
    } else if (tab === "screenshots") {
      modalBody.innerHTML = `
        <h3 class="modal-subhead">Screenshots — Click any image to zoom</h3>
        <div class="shots-grid">
          ${g.screenshots
            .map(
              (s, i) => `
              <button type="button" class="shot-card" data-shot-idx="${i}" aria-label="View screenshot ${i + 1}: ${esc(s.caption)}">
                <img src="${esc(s.thumb || s.url)}" alt="${esc(s.caption)}" loading="lazy" />
                <span class="shot-overlay">${esc(s.caption)}</span>
              </button>`
            )
            .join("")}
        </div>
      `;
      modalBody.querySelectorAll(".shot-card img").forEach((img, i) => {
        bindImageFallback(img, `${g.title} #${i + 1}`, g.accent);
      });
    } else if (tab === "controls") {
      modalBody.innerHTML = `
        <h3 class="modal-subhead">Controls</h3>
        <div class="controls-grid">
          ${g.controls
            .map(
              (c) => `
              <div class="control-row">
                <kbd>${esc(c.key)}</kbd>
                <span class="control-action">${esc(c.action)}</span>
              </div>`
            )
            .join("")}
        </div>

        <h3 class="modal-subhead">Build Specs</h3>
        <div class="specs-table">
          <div class="spec-box"><span class="mono-label">Engine</span><span class="spec-val">${esc(g.engine)}</span></div>
          <div class="spec-box"><span class="mono-label">Workflow</span><span class="spec-val">${esc(g.workflow)}</span></div>
          <div class="spec-box"><span class="mono-label">Download</span><span class="spec-val">${esc(g.fileName)} (${esc(g.fileSize)})</span></div>
          <div class="spec-box"><span class="mono-label">Status / Price</span><span class="spec-val">${esc(g.status)} · ${esc(g.price)}</span></div>
          <div class="spec-box"><span class="mono-label">Published</span><span class="spec-val">${esc(g.published)}</span></div>
          <div class="spec-box"><span class="mono-label">Last Updated</span><span class="spec-val">${esc(g.updated)}</span></div>
        </div>

        <h3 class="modal-subhead">Install Instructions</h3>
        <ol class="install-list">
          ${g.installSteps.map((step) => `<li>${esc(step)}</li>`).join("")}
        </ol>
      `;
    }
    modalBody.scrollTop = 0;
  }

  /* -----------------------------------------------------------------------
   * 6. Screenshot Lightbox
   * ----------------------------------------------------------------------- */
  const lightbox = document.getElementById("lightbox");
  let lightboxIdx = 0;

  function openLightbox(idx) {
    if (!currentGame || !currentGame.screenshots.length) return;
    lightboxIdx = (idx + currentGame.screenshots.length) % currentGame.screenshots.length;
    const shot = currentGame.screenshots[lightboxIdx];
    const img = document.getElementById("lightbox-img");
    img.dataset.fallbackApplied = "";
    img.src = shot.url;
    img.alt = shot.caption;
    bindImageFallback(img, currentGame.title, currentGame.accent);

    document.getElementById("lightbox-caption-text").textContent = shot.caption;
    document.getElementById("lightbox-counter").textContent = `${lightboxIdx + 1} / ${currentGame.screenshots.length}`;
    lightbox.hidden = false;
  }

  function closeLightbox() {
    lightbox.hidden = true;
  }

  /* -----------------------------------------------------------------------
   * 7. Event Delegation & Navigation
   * ----------------------------------------------------------------------- */
  function initInteractions() {
    // Open game modal from cards
    document.addEventListener("click", (e) => {
      const opener = e.target.closest("[data-open-game]");
      if (opener) {
        e.stopPropagation();
        openGameModal(opener.dataset.openGame, opener.dataset.openTab || "overview");
        return;
      }

      const shotCard = e.target.closest(".shot-card");
      if (shotCard) {
        openLightbox(Number(shotCard.dataset.shotIdx));
        return;
      }
    });

    // Keyboard activation for clickable card covers
    document.addEventListener("keydown", (e) => {
      if ((e.key === "Enter" || e.key === " ") && e.target.matches("[data-open-game][role='button']")) {
        e.preventDefault();
        openGameModal(e.target.dataset.openGame, e.target.dataset.openTab || "overview");
        return;
      }

      if (e.key === "Escape") {
        if (!lightbox.hidden) closeLightbox();
        else if (!modal.hidden) closeGameModal();
      } else if (!lightbox.hidden && e.key === "ArrowLeft") {
        openLightbox(lightboxIdx - 1);
      } else if (!lightbox.hidden && e.key === "ArrowRight") {
        openLightbox(lightboxIdx + 1);
      }
    });

    // Modal controls
    document.getElementById("modal-close").addEventListener("click", closeGameModal);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeGameModal();
    });
    modal.querySelectorAll(".modal-tab").forEach((btn) => {
      btn.addEventListener("click", () => renderModalTab(btn.dataset.tab));
    });

    // Lightbox controls
    document.getElementById("lightbox-close").addEventListener("click", closeLightbox);
    document.getElementById("lightbox-prev").addEventListener("click", () => openLightbox(lightboxIdx - 1));
    document.getElementById("lightbox-next").addEventListener("click", () => openLightbox(lightboxIdx + 1));
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    // Mobile menu
    const menuToggle = document.getElementById("menu-toggle");
    const navLinks = document.getElementById("nav-links");
    menuToggle.addEventListener("click", () => {
      const open = navLinks.classList.toggle("is-open");
      menuToggle.setAttribute("aria-expanded", String(open));
    });
    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("is-open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });

    // Scroll reveal + active nav spy
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

    const sections = ["games", "other-work", "skills", "tools", "about", "contact"].map((id) => document.getElementById(id));
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          document.querySelectorAll(".nav-link").forEach((a) => {
            a.classList.toggle("is-active", a.getAttribute("href") === `#${id}`);
          });
        });
      },
      { rootMargin: "-40% 0px -50% 0px" }
    );
    sections.forEach((sec) => sec && spyObserver.observe(sec));
  }

  /* -----------------------------------------------------------------------
   * 8. Subtle Blueprint Grid & Node Canvas Background
   * ----------------------------------------------------------------------- */
  function initCanvasBackground() {
    const canvas = document.getElementById("bg-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let nodes = [];

    function resize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      const count = Math.min(42, Math.max(18, Math.floor((width * height) / 38000)));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.22,
        r: Math.random() * 1.6 + 1
      }));
    }

    function drawFrame() {
      ctx.clearRect(0, 0, width, height);

      // Subtle Blueprint dot grid
      ctx.fillStyle = "rgba(138, 164, 255, 0.12)";
      const step = 48;
      for (let x = 24; x < width; x += step) {
        for (let y = 24; y < height; y += step) {
          ctx.fillRect(x, y, 1.5, 1.5);
        }
      }

      // Connected floating nodes
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        if (!reducedMotion) {
          a.x += a.vx;
          a.y += a.vy;
          if (a.x < 0 || a.x > width) a.vx *= -1;
          if (a.y < 0 || a.y > height) a.vy *= -1;
        }

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 145) {
            ctx.strokeStyle = `rgba(255, 183, 3, ${(1 - dist / 145) * 0.11})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        ctx.fillStyle = "rgba(255, 183, 3, 0.36)";
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reducedMotion) requestAnimationFrame(drawFrame);
    }

    window.addEventListener("resize", resize);
    resize();
    drawFrame();
  }

  // Boot
  initProfile();
  initShowcase();
  renderFilters();
  renderGamesGrid();
  renderSkillsAndTools();
  initInteractions();
  initCanvasBackground();
})();
