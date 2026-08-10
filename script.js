(function () {
  "use strict";

  var STATE = {
    data: null,
    lang: localStorage.getItem("myhub-lang") || "ko",
    theme: localStorage.getItem("myhub-theme") || "light",
  };

  var MONTH_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  var SOCIAL_ICONS = {
    github:
      '<svg viewBox="0 0 24 24"><path d="M9 4L4 12l5 8M15 4l5 8-5 8"/></svg>',
    scholar:
      '<svg viewBox="0 0 24 24"><path d="M2 9l10-5 10 5-10 5-10-5z"/><path d="M6 11v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5"/><path d="M22 9v6"/></svg>',
    linkedin:
      '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9 11v5M9 8v.01M12 16v-3.2c0-1.1.8-1.8 1.8-1.8 1 0 1.7.7 1.7 1.8V16"/></svg>',
  };

  var SECTIONS = [
    {
      id: "intro",
      title: { ko: "소개", en: "About" },
      hasData: function (d) { return !!(d.intro && (t(d.intro))); },
      render: renderIntro,
    },
    {
      id: "education",
      title: { ko: "학력", en: "Education" },
      hasData: function (d) { return Array.isArray(d.education) && d.education.length > 0; },
      render: renderEducation,
    },
    {
      id: "career",
      title: { ko: "경력", en: "Career" },
      hasData: function (d) { return Array.isArray(d.career) && d.career.length > 0; },
      render: renderCareer,
    },
    {
      id: "projects",
      title: { ko: "프로젝트", en: "Projects" },
      hasData: function (d) { return Array.isArray(d.projects) && d.projects.length > 0; },
      render: renderProjects,
    },
    {
      id: "publications",
      title: { ko: "논문 및 특허", en: "Publications & Patents" },
      hasData: function (d) { return Array.isArray(d.publications) && d.publications.length > 0; },
      render: renderPublications,
    },
    {
      id: "awards",
      title: { ko: "수상", en: "Awards" },
      hasData: function (d) { return Array.isArray(d.awards) && d.awards.length > 0; },
      render: renderAwards,
    },
    {
      id: "skills",
      title: { ko: "스킬", en: "Skills" },
      hasData: function (d) {
        return !!(d.skills && ((d.skills.tech && d.skills.tech.length) || (d.skills.languages && d.skills.languages.length)));
      },
      render: renderSkills,
    },
  ];

  /* ---------- helpers ---------- */

  function t(field) {
    if (field === null || field === undefined) return "";
    if (typeof field === "string") return field;
    if (typeof field === "object") return field[STATE.lang] || field.ko || field.en || "";
    return String(field);
  }

  function esc(str) {
    var div = document.createElement("div");
    div.textContent = str == null ? "" : String(str);
    return div.innerHTML;
  }

  function formatYM(ym) {
    if (!ym) return "";
    var parts = ym.split("-");
    var y = parts[0], m = parseInt(parts[1], 10);
    if (STATE.lang === "en") return MONTH_EN[m - 1] + " " + y;
    return y + "." + String(m).padStart(2, "0");
  }

  function formatPeriod(start, end) {
    if (!start) return "";
    var startStr = formatYM(start);
    var endStr = end ? formatYM(end) : (STATE.lang === "en" ? "Present" : "현재");
    return startStr + " - " + endStr;
  }

  function formatDate(iso) {
    if (!iso) return "";
    var parts = iso.split("-");
    var y = parts[0], m = parseInt(parts[1], 10), d = parseInt(parts[2], 10);
    if (STATE.lang === "en") return MONTH_EN[m - 1] + " " + d + ", " + y;
    return y + "년 " + m + "월 " + d + "일";
  }

  function el(html) {
    var wrap = document.createElement("div");
    wrap.innerHTML = html.trim();
    return wrap.firstElementChild;
  }

  /* ---------- profile panel ---------- */

  function renderProfile(data) {
    var p = data.profile;
    if (!p) return;

    var rows = [];

    var infoRows = "";
    if (p.birthDate) infoRows += profileRow(STATE.lang === "en" ? "Birth" : "생년월일", esc(formatDate(p.birthDate)));
    if (p.address) infoRows += profileRow(STATE.lang === "en" ? "Location" : "주소", esc(t(p.address)));
    if (p.militaryService) infoRows += profileRow(STATE.lang === "en" ? "Military Service" : "병역", esc(t(p.militaryService)));

    var contactRows = "";
    if (p.email) contactRows += profileRow("Email", '<a href="mailto:' + esc(p.email) + '">' + esc(p.email) + "</a>");
    if (p.mobile) contactRows += profileRow(STATE.lang === "en" ? "Mobile" : "연락처", esc(p.mobile));

    var socialHtml = "";
    if (Array.isArray(p.social) && p.social.length) {
      socialHtml = '<div class="profile-block"><div class="social-links">' +
        p.social.map(function (s) {
          var icon = SOCIAL_ICONS[s.type] || SOCIAL_ICONS.github;
          return '<a href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer" title="' + esc(s.label || s.type) + '">' + icon + "</a>";
        }).join("") +
        "</div></div>";
    }

    var badgesHtml = "";
    if (Array.isArray(p.badges) && p.badges.length) {
      badgesHtml = '<div class="profile-badges">' +
        p.badges.map(function (b) { return '<span class="chip">' + esc(t(b)) + "</span>"; }).join("") +
        "</div>";
    }

    var html =
      (p.photo ? '<img class="profile-photo" src="' + esc(p.photo) + '" alt="' + esc(t(p.name)) + '">' : "") +
      '<div class="profile-names">' +
        '<div class="profile-name-ko">' + esc(p.name.ko || "") + (p.degree ? ' <span class="profile-degree">(' + esc(t(p.degree)) + ")</span>" : "") + "</div>" +
        (p.name && p.name.en ? '<div class="profile-name-en">' + esc(p.name.en) + "</div>" : "") +
      "</div>" +
      badgesHtml +
      (infoRows ? '<div class="profile-block"><div class="profile-block-title">' + (STATE.lang === "en" ? "Profile" : "프로필") + "</div>" + infoRows + "</div>" : "") +
      (contactRows ? '<div class="profile-block"><div class="profile-block-title">' + (STATE.lang === "en" ? "Contact" : "연락처") + "</div>" + contactRows + "</div>" : "") +
      (p.affiliation ? '<div class="profile-block"><div class="profile-block-title">' + (STATE.lang === "en" ? "Affiliation" : "현재 소속") + '</div><div class="profile-affiliation">' + esc(t(p.affiliation)) + "</div></div>" : "") +
      socialHtml;

    document.getElementById("profilePanel").innerHTML = html;
  }

  function profileRow(label, valueHtml) {
    return '<div class="profile-row"><span class="label">' + esc(label) + '</span><span class="value">' + valueHtml + "</span></div>";
  }

  /* ---------- section renderers (return inner HTML string) ---------- */

  function renderIntro(data) {
    return '<p class="intro-text">' + esc(t(data.intro)) + "</p>";
  }

  function renderEducation(data) {
    var gpaLabel = STATE.lang === "en" ? "GPA" : "평점";
    return '<div class="entry-list">' + data.education.map(function (e) {
      return '<div class="entry">' +
        '<div class="entry-head">' +
          '<span class="entry-title">' + esc(t(e.degree)) + " · " + esc(t(e.school)) + "</span>" +
          '<span class="entry-period">' + esc(e.year || "") + "</span>" +
        "</div>" +
        (e.major ? '<div class="entry-sub">' + esc(t(e.major)) + "</div>" : "") +
        (e.gpa ? '<div class="entry-body">' + gpaLabel + " " + esc(e.gpa) + "</div>" : "") +
        "</div>";
    }).join("") + "</div>";
  }

  function renderCareer(data) {
    return '<div class="entry-list">' + data.career.map(function (c) {
      return '<div class="entry">' +
        '<div class="entry-head">' +
          '<span class="entry-title">' + esc(t(c.org)) + "</span>" +
          '<span class="entry-period">' + esc(formatPeriod(c.start, c.end)) + "</span>" +
        "</div>" +
        (c.description ? '<div class="entry-sub">' + esc(t(c.description)) + "</div>" : "") +
        "</div>";
    }).join("") + "</div>";
  }

  function renderProjects(data) {
    return '<div class="entry-list">' + data.projects.map(function (p) {
      var tags = "";
      if (p.category) tags += '<span class="tag accent">' + esc(t(p.category)) + "</span>";
      if (p.role) tags += '<span class="tag">' + esc(t(p.role)) + "</span>";
      return '<div class="entry">' +
        '<div class="entry-head">' +
          '<span class="entry-title">' + esc(t(p.name)) + "</span>" +
          '<span class="entry-period">' + esc(formatPeriod(p.start, p.end) || p.year || "") + "</span>" +
        "</div>" +
        (p.agency ? '<div class="entry-sub">' + esc(t(p.agency)) + "</div>" : "") +
        (tags ? '<div class="entry-tags">' + tags + "</div>" : "") +
        "</div>";
    }).join("") + "</div>";
  }

  function renderPublications(data) {
    return '<div class="entry-list">' + data.publications.map(function (pub) {
      var tags = pub.type ? '<div class="entry-tags"><span class="tag accent">' + esc(t(pub.type)) + "</span></div>" : "";
      return '<div class="entry">' +
        '<div class="entry-head">' +
          '<span class="entry-title">' + esc(t(pub.title)) + "</span>" +
          '<span class="entry-period">' + esc(pub.year || "") + "</span>" +
        "</div>" +
        (pub.venue ? '<div class="entry-sub">' + esc(t(pub.venue)) + "</div>" : "") +
        tags +
        "</div>";
    }).join("") + "</div>";
  }

  function renderAwards(data) {
    return '<div class="entry-list">' + data.awards.map(function (a) {
      return '<div class="entry">' +
        '<div class="entry-head">' +
          '<span class="entry-title">' + esc(t(a.name)) + "</span>" +
          '<span class="entry-period">' + esc(a.year || "") + "</span>" +
        "</div>" +
        (a.org ? '<div class="entry-sub">' + esc(t(a.org)) + "</div>" : "") +
        "</div>";
    }).join("") + "</div>";
  }

  function renderSkills(data) {
    var html = "";
    if (data.skills.tech && data.skills.tech.length) {
      html += data.skills.tech.map(function (g) {
        return '<div class="skill-group">' +
          '<div class="skill-group-title">' + esc(t(g.category)) + "</div>" +
          '<div class="skill-items">' + g.items.map(function (i) { return '<span class="skill-item">' + esc(i) + "</span>"; }).join("") + "</div>" +
          "</div>";
      }).join("");
    }
    if (data.skills.languages && data.skills.languages.length) {
      html += '<div class="skill-group"><div class="skill-group-title">' + (STATE.lang === "en" ? "Languages" : "언어") + '</div><div class="lang-list">' +
        data.skills.languages.map(function (l) {
          return '<div class="lang-row"><span>' + esc(t(l.name)) + '</span><span class="lang-level">' + esc(t(l.level)) + "</span></div>";
        }).join("") + "</div></div>";
    }
    return html;
  }

  /* ---------- nav + content rendering ---------- */

  function render() {
    var data = STATE.data;
    if (!data) return;

    document.documentElement.lang = STATE.lang;
    var name = t(data.profile.name);
    document.title = name + " CV";
    document.getElementById("brandName").textContent = name;

    renderProfile(data);

    var visible = SECTIONS.filter(function (s) { return s.hasData(data); });

    var navHtml = visible.map(function (s) {
      return '<li><a href="#' + s.id + '" data-nav="' + s.id + '">' + esc(t(s.title)) + "</a></li>";
    }).join("");
    document.querySelector("#mainNav ul").innerHTML = navHtml;

    var mobileNav = document.getElementById("mobileNav");
    if (mobileNav) mobileNav.querySelector("ul").innerHTML = navHtml;

    var contentHtml = visible.map(function (s) {
      return '<section class="cv-section" id="' + s.id + '">' +
        '<h2 class="cv-section-title">' + esc(t(s.title)) + "</h2>" +
        s.render(data) +
        "</section>";
    }).join("");
    document.getElementById("contentPanel").innerHTML = contentHtml;

    var langBtn = document.getElementById("langToggle");
    langBtn.textContent = STATE.lang === "ko" ? "EN" : "한글";

    setupScrollSpy();
  }

  /* ---------- scroll spy ---------- */

  var observer = null;
  var sectionOrder = [];
  var intersecting = {};

  function setupScrollSpy() {
    if (observer) observer.disconnect();
    var sections = document.querySelectorAll(".cv-section");
    if (!sections.length) return;

    sectionOrder = Array.prototype.map.call(sections, function (sec) { return sec.id; });
    intersecting = {};

    observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          intersecting[entry.target.id] = entry.isIntersecting;
        });
        var current = sectionOrder.find(function (id) { return intersecting[id]; });
        if (current) setActiveNav(current);
      },
      { rootMargin: "-30% 0px -60% 0px", threshold: 0 }
    );
    sections.forEach(function (sec) { observer.observe(sec); });
  }

  function setActiveNav(id) {
    document.querySelectorAll("[data-nav]").forEach(function (a) {
      a.classList.toggle("active", a.getAttribute("data-nav") === id);
    });
  }

  /* ---------- theme ---------- */

  function applyTheme() {
    document.documentElement.setAttribute("data-theme", STATE.theme);
  }

  /* ---------- events ---------- */

  function attachEvents() {
    document.getElementById("langToggle").addEventListener("click", function () {
      STATE.lang = STATE.lang === "ko" ? "en" : "ko";
      localStorage.setItem("myhub-lang", STATE.lang);
      render();
    });

    document.getElementById("themeToggle").addEventListener("click", function () {
      STATE.theme = STATE.theme === "light" ? "dark" : "light";
      localStorage.setItem("myhub-theme", STATE.theme);
      applyTheme();
    });

    document.getElementById("printBtn").addEventListener("click", function () {
      window.print();
    });

    var hamburgerBtn = document.getElementById("hamburgerBtn");
    var mobileNav = document.getElementById("mobileNav");
    hamburgerBtn.addEventListener("click", function () {
      var isOpen = mobileNav.classList.toggle("open");
      hamburgerBtn.setAttribute("aria-expanded", String(isOpen));
    });

    mobileNav.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        mobileNav.classList.remove("open");
        hamburgerBtn.setAttribute("aria-expanded", "false");
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 768 && mobileNav.classList.contains("open")) {
        mobileNav.classList.remove("open");
        hamburgerBtn.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---------- mobile nav element (injected once) ---------- */

  function ensureMobileNav() {
    var nav = document.createElement("nav");
    nav.className = "mobile-nav";
    nav.id = "mobileNav";
    nav.setAttribute("aria-label", "Mobile section navigation");
    nav.innerHTML = "<ul></ul>";
    document.querySelector(".site-header").appendChild(nav);
  }

  /* ---------- init ---------- */

  function init() {
    ensureMobileNav();
    applyTheme();
    attachEvents();

    fetch("data.json")
      .then(function (res) { return res.json(); })
      .then(function (data) {
        STATE.data = data;
        render();
      })
      .catch(function (err) {
        document.getElementById("contentPanel").innerHTML =
          '<div class="cv-section"><p>Failed to load data.json: ' + esc(err.message) + "</p></div>";
      });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
