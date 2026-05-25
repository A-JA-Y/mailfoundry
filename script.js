/* ============================================================
   MailFoundry — interactions
   ============================================================ */
(function () {
  "use strict";

  /* ---------- sticky header shadow ---------- */
  const header = document.querySelector(".site-header");
  if (header) {
    const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------- mobile nav ---------- */
  const nav = document.querySelector(".nav");
  const toggle = document.querySelector(".nav-toggle");
  if (toggle && nav) {
    toggle.addEventListener("click", () => nav.classList.toggle("open"));
    nav.querySelectorAll(".nav-links a").forEach((a) =>
      a.addEventListener("click", () => nav.classList.remove("open"))
    );
  }

  /* ---------- scroll reveal ---------- */
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  /* ============================================================
     Lead-capture modal  (Request a Demo / pricing / etc.)
     ============================================================ */
  const overlay = document.getElementById("leadModal");
  const modalTitle = document.getElementById("modalTitle");
  const modalSub = document.getElementById("modalSub");

  function openModal(title, sub) {
    if (!overlay) return;
    if (title && modalTitle) modalTitle.textContent = title;
    if (sub && modalSub) modalSub.textContent = sub;
    // reset to form view if it was previously submitted
    const form = overlay.querySelector("form");
    const success = overlay.querySelector(".form-success");
    if (form && success) {
      form.style.display = "";
      success.classList.remove("show");
      form.reset();
    }
    overlay.classList.add("open");
    document.body.style.overflow = "hidden";
    const first = overlay.querySelector("input");
    if (first) setTimeout(() => first.focus(), 80);
  }
  function closeModal() {
    if (!overlay) return;
    overlay.classList.remove("open");
    document.body.style.overflow = "";
  }

  // any element with data-open-modal triggers it
  document.querySelectorAll("[data-open-modal]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      openModal(btn.dataset.modalTitle, btn.dataset.modalSub);
    });
  });
  if (overlay) {
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) closeModal();
    });
    const x = overlay.querySelector(".modal-close");
    if (x) x.addEventListener("click", closeModal);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeModal();
    });
  }

  /* ---------- shared form submit ("We'll inform you") ---------- */
  function wireForm(form) {
    if (!form) return;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const success = form.parentElement.querySelector(".form-success");
      if (success) {
        form.style.display = "none";
        success.classList.add("show");
      }
    });
  }
  document.querySelectorAll(".lead-form form").forEach(wireForm);

  /* ============================================================
     Functional demo — AI cold-email "forge"
     ============================================================ */
  const demo = document.getElementById("demo");
  if (!demo) return;

  const els = {
    sender: document.getElementById("d-sender"),
    name: document.getElementById("d-name"),
    company: document.getElementById("d-company"),
    offer: document.getElementById("d-offer"),
    goal: document.getElementById("d-goal"),
    out: document.getElementById("d-output"),
    forge: document.getElementById("d-forge"),
    regen: document.getElementById("d-regen"),
    copy: document.getElementById("d-copy"),
    tones: demo.querySelectorAll(".tone"),
  };
  let tone = "Professional";

  els.tones.forEach((t) =>
    t.addEventListener("click", () => {
      els.tones.forEach((x) => x.classList.remove("active"));
      t.classList.add("active");
      tone = t.dataset.tone;
    })
  );

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  const SUBJECTS = {
    Professional: [
      "Quick idea for {company}",
      "{company} + a faster path to results",
      "A thought on {company}'s growth",
      "15 minutes on {company}'s pipeline?",
    ],
    Friendly: [
      "{name}, mind if I share something?",
      "Big fan of what {company} is building",
      "An idea for you, {name}",
      "Saw {company} — had to reach out",
    ],
    Bold: [
      "{company} is leaving money on the table",
      "Let's fix {company}'s biggest bottleneck",
      "Most teams get this wrong, {name}",
      "Cut {company}'s busywork in half",
    ],
    Witty: [
      "{name}, your inbox just got interesting",
      "Not another boring cold email, promise",
      "Stealing 20 seconds of your day, {name}",
      "A {company} idea worth one coffee",
    ],
  };

  const OPENERS = {
    Professional: [
      "Hi {name},\n\nI've been following {company} and noticed your team is scaling quickly — congratulations on the momentum.",
      "Hello {name},\n\nI'll keep this brief. I work with teams like {company} that are looking to move faster without adding headcount.",
    ],
    Friendly: [
      "Hey {name}! 👋\n\nI came across {company} this week and genuinely loved what you're building.",
      "Hi {name},\n\nHope your week's going well! I've been keeping an eye on {company} and wanted to reach out.",
    ],
    Bold: [
      "{name} —\n\nLet's be direct. Most teams at {company}'s stage waste hours every week on work software should handle.",
      "Hi {name},\n\nI'll skip the fluff. {company} is growing fast, and that's exactly when small inefficiencies start to cost real money.",
    ],
    Witty: [
      "Hi {name},\n\nI promise this is the most useful cold email you'll read today (low bar, I know).",
      "Hey {name},\n\nYou've probably deleted three of these already today — so I'll make this one worth keeping.",
    ],
  };

  const VALUE = [
    "That's where we come in: {offer}, so your team spends time on the work that actually moves the needle.",
    "We built something for exactly this — {offer}. No bloated setup, no six-week onboarding.",
    "Here's the short version: {offer}. Teams usually see the difference within the first week.",
    "Our platform handles it for you — {offer} — and plugs into the tools you already use.",
  ];

  const PROOF = [
    "Teams like yours have cut manual effort by ~40% and reclaimed hours every week.",
    "Companies using us report replying to leads 3x faster, with less effort overall.",
    "It's already trusted by fast-growing teams who needed results without the overhead.",
  ];

  const CTAS = {
    "Book a call": [
      "Worth a quick 15-minute call next week to see if it's a fit for {company}?",
      "Open to a short call? I can show you exactly how it'd work for {company} in 15 minutes.",
    ],
    "Get a reply": [
      "Curious to hear your take — is reducing manual work a priority for {company} right now?",
      "Would this be useful for {company}? Even a quick yes or no helps me know whether to follow up.",
    ],
    "Start a free trial": [
      "Want me to spin up a free trial for {company}? Takes two minutes, no card needed.",
      "Happy to set you up with a free trial so you can try it on {company}'s real workflow.",
    ],
  };

  const SIGNOFFS = {
    Professional: "Best regards,\n{sender}",
    Friendly: "Cheers,\n{sender}",
    Bold: "Talk soon,\n{sender}",
    Witty: "Thanks for the 20 seconds,\n{sender}",
  };

  function fill(str, v) {
    return str
      .replace(/{name}/g, v.name)
      .replace(/{company}/g, v.company)
      .replace(/{offer}/g, v.offer)
      .replace(/{sender}/g, v.sender);
  }

  const SPAM_WORDS = ["free", "guarantee", "act now", "limited time", "click here", "winner", "cash", "100%", "risk-free", "!!!"];

  function scoreEmail(text) {
    let score = 96;
    const lower = text.toLowerCase();
    let hits = 0;
    SPAM_WORDS.forEach((w) => { if (lower.includes(w)) hits++; });
    score -= hits * 6;
    const len = text.split(/\s+/).length;
    if (len > 140) score -= 8;
    if (len < 45) score -= 5;
    score += Math.floor(Math.random() * 4) - 1;
    return Math.max(62, Math.min(99, score));
  }

  function build() {
    const v = {
      sender: (els.sender.value || "Alex Rivera").trim(),
      name: (els.name.value || "Jordan").trim(),
      company: (els.company.value || "Acme Corp").trim(),
      offer: (els.offer.value || "an AI assistant that automates repetitive outreach").trim(),
    };
    const goal = els.goal.value;

    const subject = fill(pick(SUBJECTS[tone]), v);
    const altSubjects = [];
    const pool = SUBJECTS[tone].filter((s) => fill(s, v) !== subject);
    while (altSubjects.length < 2 && pool.length) {
      const s = fill(pool.splice(Math.floor(Math.random() * pool.length), 1)[0], v);
      if (!altSubjects.includes(s)) altSubjects.push(s);
    }

    const body =
      fill(pick(OPENERS[tone]), v) +
      "\n\n" +
      fill(pick(VALUE), v) +
      " " +
      pick(PROOF) +
      "\n\n" +
      fill(pick(CTAS[goal]), v) +
      "\n\n" +
      fill(SIGNOFFS[tone], v);

    return { subject, altSubjects, body, score: scoreEmail(subject + " " + body) };
  }

  let typing = null;
  function render(data) {
    if (typing) clearInterval(typing);
    const scoreLabel = data.score >= 90 ? "Excellent" : data.score >= 80 ? "Strong" : data.score >= 70 ? "Decent" : "Needs work";

    els.out.innerHTML = `
      <div class="email-body">
        <div class="subject-tag">Subject line</div>
        <div class="subject-line">${escapeHtml(data.subject)}</div>
        <div class="email-text" id="d-typed"></div>
        <div class="alt-subjects">
          <div class="lbl">A/B subject variants</div>
          ${data.altSubjects.map((s, i) => `<div class="alt"><b>${String.fromCharCode(66 + i)}.</b><span>${escapeHtml(s)}</span></div>`).join("")}
        </div>
      </div>
      <div class="demo-foot">
        <div class="score">
          <div class="gauge" style="--v:0"><b>${data.score}</b></div>
          <div class="sl"><b>${scoreLabel}</b>Deliverability score</div>
        </div>
        <div class="demo-actions">
          <button class="btn btn-ghost" id="d-regen">↻ Regenerate</button>
          <button class="btn btn-primary" id="d-copy">Copy email</button>
        </div>
      </div>`;

    // rebind footer buttons (re-created on each render)
    els.out.querySelector("#d-regen").addEventListener("click", generate);
    els.out.querySelector("#d-copy").addEventListener("click", () => copyEmail(data));

    // typewriter the body
    const target = els.out.querySelector("#d-typed");
    const full = data.body;
    let i = 0;
    target.innerHTML = '<span class="cursor"></span>';
    const step = Math.max(1, Math.round(full.length / 90));
    typing = setInterval(() => {
      i += step;
      target.innerHTML = escapeHtml(full.slice(0, i)) + (i < full.length ? '<span class="cursor"></span>' : "");
      if (i >= full.length) { clearInterval(typing); typing = null; }
    }, 16);

    // animate gauge after paint
    requestAnimationFrame(() => {
      const g = els.out.querySelector(".gauge");
      if (g) g.style.setProperty("--v", data.score);
    });
  }

  let lastData = null;
  function generate() {
    // brief "forging" state
    els.out.innerHTML = `<div class="email-empty"><div><div class="anvil">🔨</div><p>Forging your email…</p></div></div>`;
    setTimeout(() => { lastData = build(); render(lastData); }, 520);
  }

  function copyEmail(data) {
    const text = `Subject: ${data.subject}\n\n${data.body}`;
    navigator.clipboard?.writeText(text).then(showToast).catch(() => {
      // fallback
      const ta = document.createElement("textarea");
      ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); showToast(); } catch (_) {}
      document.body.removeChild(ta);
    });
  }

  let toast;
  function showToast() {
    if (!toast) {
      toast = document.createElement("div");
      toast.className = "copied-toast";
      toast.textContent = "✓ Copied to clipboard";
      document.body.appendChild(toast);
    }
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 1800);
  }

  function escapeHtml(s) {
    return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  els.forge.addEventListener("click", generate);
})();
