import "@fontsource-variable/dm-sans";
import "@fontsource/caveat/700.css";
import "./style.css";
import {
  createIcons,
  ArrowRight,
  ArrowUpRight,
  Globe,
  Menu,
  MapPin,
  Activity,
  ArrowLeft,
  Image as Photo,
  Users,
  CalendarDays,
} from "lucide";
import { records, esc as e, teams, colors, codes, image } from "./data";
const app = document.querySelector("#app"),
  modal = document.querySelector("dialog");
const fr = localStorage.lang === "fr",
  t = (a, b) => (fr ? b : a),
  lang = t("en", "fr");
document.documentElement.lang = lang;
const txt = (r, k = "title") => e((fr && r.data[k + "_fr"]) || r.data[k]);
const icon = (k) => `<i data-lucide="${k}"></i>`;
const icons = () =>
  createIcons({
    icons: {
      ArrowRight,
      ArrowUpRight,
      Globe,
      Menu,
      MapPin,
      Activity,
      ArrowLeft,
      Photo,
      Users,
      CalendarDays,
    },
  });
const base = import.meta.env.BASE_URL;
const committeeLogos = {
  scome: `${base}assets/aistudio/Icon_Dark_e35e4772.png`,
  scoph: `${base}assets/aistudio/SCOPH_icon_orange_c18ed589.png`,
  scora: `${base}assets/aistudio/SCORA_icon_red_1c7c6a24.png`,
  scorp: `${base}assets/aistudio/SCORP_icon_green_42653f7c.png`,
};
const committeeLogo = (slug) =>
  committeeLogos[slug]
    ? `<span class="committee-icon"><img src="${committeeLogos[slug]}" alt="${slug.toUpperCase()} logo"></span>`
    : `<span class="committee-icon">${icon("activity")}</span>`;
const ecgLine = `<svg class="ecg-line" viewBox="0 0 360 32" fill="none" aria-hidden="true"><path d="M0 18H132L142 18L150 5L160 28L170 2L180 24L188 18H360" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const redString = `<svg class="red-string" viewBox="0 0 600 90" fill="none" aria-hidden="true"><path d="M-10 22C130 88 265 4 415 58C495 86 555 40 615 16" stroke="#b61d22" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="1 0"/></svg>`;
const worldDots = `<svg class="world-motif" viewBox="0 0 640 320" fill="currentColor" aria-hidden="true"><path d="M76 62c18-10 42-16 66-8 14 5 18 18 12 28-8 13-22 14-31 24-7 9 0 22 9 29 12 9 28 7 35 19 6 10-4 25 7 34 8 6 20 5 24 14 6 12-5 24-12 34-11 16-12 37-25 51-8 8-22 7-26-4-6-15 3-31-2-46-5-16-22-24-27-40-4-15 2-31-6-45-9-16-28-24-35-42-6-15-6-36 8-48zm214-24c28-12 64-15 95-6 18 5 38 11 45 29 5 13-3 28 4 40 9 14 31 12 44 22 16 12 22 33 17 52-4 15-17 24-29 31-14 8-31 6-41 19-8 10-5 25-15 33-11 9-27 4-35-8-7-10-5-24-13-34-12-14-32-17-40-34-6-12-1-28-11-37-11-11-31-7-43-17-13-11-15-31-10-47 6-20 14-36 32-43zm-12 104c18-6 41-6 57 4 13 8 15 24 12 38-3 14-12 25-16 39-5 15 1 32-8 46-7 11-23 15-34 8-12-8-14-25-20-38-6-15-18-27-19-43-1-21 10-47 28-54zm228 60c20-7 48-5 61 12 9 12 4 30-7 40-13 12-35 16-51 8-15-7-22-25-18-40 2-8 7-17 15-20z" opacity=".18"/></svg>`;
const [page = "", slug] = location.pathname
  .slice(base.length)
  .split("/")
  .filter(Boolean);
const nav = {
  "": t("Home", "Accueil"),
  about: t("About", "À propos"),
  committees: t("Committees", "Comités"),
  events: t("Events", "Événements"),
  people: t("People", "Équipe"),
  gallery: t("Gallery", "Galerie"),
  contact: "Contact",
};
const link = (path, label, cls = "link") =>
  `<a class="${cls}" href="${base}${path}">${label} ${icon("arrow-right")}</a>`;
const links = Object.entries(nav)
  .map(
    ([p, n]) =>
      `<a href="${base}${p}" class="${page === p ? "active" : ""}">${n}</a>`,
  )
  .join("");
const labels = {
  history: ["Our history", "Notre histoire"],
  mission: ["Our mission", "Notre mission"],
  vision: ["Our vision", "Notre vision"],
  values: ["Our values", "Nos valeurs"],
  affiliation: ["Our link with IFMSA", "Notre lien avec l’IFMSA"],
  structure: ["Our structure", "Notre structure"],
  objectives: ["Objectives", "Objectifs"],
  areas: ["Areas of work", "Domaines"],
  activities: ["Activities and highlights", "Activités et temps forts"],
};
const prose = (r, keys, hide = false) =>
  keys
    .map((k) =>
      hide && !txt(r, k)
        ? ""
        : `<article><h3>${t(...labels[k])}</h3><p>${txt(r, k) || t("Awaiting the Executive Board’s official text.", "En attente du texte officiel du bureau exécutif.")}</p></article>`,
    )
    .join("");
const social = (d) =>
  [d.instagram, ...(d.socials || "").split("\n")]
    .filter((x) => /^https:\/\/[^\s]+/.test(x))
    .map(
      (x) =>
        `<a class="link" href="${e(x)}">${x === d.instagram ? "Instagram" : e(x.replace("https://", ""))} ${icon("arrow-up-right")}</a>`,
    )
    .join(" ") +
  (d.email
    ? ` <a class="link" href="mailto:${e(d.email)}">${e(d.email)}</a>`
    : "");
const heading = (title, sub = "") =>
  `<h1>${title}</h1>${sub ? `<p class="lead">${sub}</p>` : ""}`;
const section = (name, content, path = "", action = "") =>
  `<section><div class="row"><h2>${name}</h2>${path ? link(path, action || t("View all", "Tout voir")) : ""}</div>${content}</section>`;
const empty = (k) =>
  `<p class="empty">${icon(k === "events" ? "calendar-days" : k === "people" ? "users" : "photo")}${t("No published results for", "Aucun résultat publié pour")} ${nav[k].toLowerCase()}.</p>`;
const date = (d) =>
  new Date(d + "T12:00:00").toLocaleDateString(lang, { dateStyle: "long" });
const meta = (r) =>
  `<b style="color:${colors[r.committee]}">${e(r.committee.toUpperCase())}</b> · ${date(r.start_date)}${r.end_date ? " – " + date(r.end_date) : ""}`;
function cards(rows, k) {
  return rows.length
    ? `<div class="grid">${rows.map((r) => (k === "events" ? `<a href="${base}events/${e(r.slug)}">${image(r.data.cover, txt(r), "cover")}<small>${meta(r)}</small><h3>${txt(r)} ↗</h3><p>${txt(r, "summary")}</p></a>` : `<article>${image(r.data.cover, r.data.title, "portrait")}<small>${[t(...(teams[r.team] || ["Team", "Équipe"])), r.committee ? e(r.committee.toUpperCase()) : ""].filter(Boolean).join(" · ")}</small><h3>${txt(r)}</h3><strong>${txt(r, "position")}</strong> ${e(r.data.year)}<p>${txt(r, "bio")}</p>${social(r.data)}</article>`)).join("")}</div>`
    : empty(k);
}
const peopleOrder = [
  { key: "board", tag: "EB", title: ["Executive Board", "Bureau exécutif"], desc: ["Leading LeSouk Batna across all four committees.", "La direction de LeSouk Batna sur l’ensemble des quatre comités."] },
  { key: "officer", tag: "LOs", title: ["Local Officers", "Responsables locaux"], desc: ["Coordinating each standing committee and its initiatives.", "Coordination de chaque comité permanent et de ses initiatives."] },
  { key: "member", tag: "Assistants", title: ["Assistants", "Assistants"], desc: ["Supporting projects, logistics, and community activities.", "Appui aux projets, à la logistique et aux activités communautaires."] },
];
function peopleSections(rows, { teamFilter = "", hideEmpty = false } = {}) {
  const groups = teamFilter
    ? peopleOrder.filter((g) => g.key === teamFilter)
    : peopleOrder;
  const html = groups
    .map((g) => {
      const list = rows.filter((r) => r.team === g.key);
      if (hideEmpty && !list.length) return "";
      const emptyNote = `<p class="empty">${icon("users")}${t(`No ${g.tag} profiles published yet.`, `Aucun profil ${g.tag} publié pour le moment.`)}</p>`;
      return `<section class="people-group people-group-${g.key}">
        <div class="people-group-head">
          <div>
            <span class="people-tag">${String(peopleOrder.indexOf(g) + 1).padStart(2, "0")} · ${g.tag}</span>
            <h2>${t(...g.title)}</h2>
            <p>${t(...g.desc)}</p>
          </div>
          ${list.length ? `<span class="people-count">${list.length} ${list.length === 1 ? t("profile", "profil") : t("profiles", "profils")}</span>` : ""}
        </div>
        ${list.length ? cards(list, "people") : emptyNote}
      </section>`;
    })
    .filter(Boolean)
    .join("");
  return html || empty("people");
}
let photos = [];
const eventCache = new Map();

const eventPackPhotos = (r) => {
  const list = [];
  const seen = new Set();
  const push = (item) => {
    if (!item?.file || seen.has(item.file)) return;
    seen.add(item.file);
    list.push({
      file: item.file,
      title: txt(r),
      label: e((fr && item.caption_fr) || item.caption || ""),
      credit: e(item.credit || ""),
    });
  };
  if (r.data.cover) {
    push({ file: r.data.cover, caption: r.data.title, caption_fr: r.data.title_fr, credit: "" });
  }
  for (const p of r.data.photos || []) push(p);
  return list;
};

function eventPacks(rows) {
  for (const r of rows) eventCache.set(r.slug, r);
  if (!rows.length) {
    return `<p class="empty">${icon("calendar-days")}${t("No events published yet.", "Aucun événement publié pour le moment.")}</p>`;
  }
  return `<div class="event-packs">${rows
    .map((r) => {
      const pack = eventPackPhotos(r);
      const count = pack.length;
      const details = [
        r.start_date ? date(r.start_date) + (r.end_date ? " – " + date(r.end_date) : "") : "",
        txt(r, "location"),
        txt(r, "category"),
      ]
        .filter(Boolean)
        .join(" · ");
      const countLabel =
        count === 0
          ? t("Details only", "Détails")
          : count === 1
            ? t("1 photo", "1 photo")
            : t(`${count} photos`, `${count} photos`);
      const previews = pack
        .slice(0, 3)
        .map(
          (p, idx) =>
            `<span class="pack-peek peek-${idx}">${image(p.file, p.title, "")}</span>`,
        )
        .join("");
      const committeeTag = r.committee
        ? `<span class="pack-committee" style="--tone:${colors[r.committee]}">${committeeLogo(r.committee)}${e(r.committee.toUpperCase())}</span>`
        : "";
      return `<button type="button" class="event-pack-bar" data-pack="${e(r.slug)}" style="--tone:${colors[r.committee] || "#0f3063"}">
        <div class="pack-bar-main">
          <div class="pack-bar-top">${committeeTag}<span class="pack-bar-meta">${details}</span></div>
          <h3>${txt(r)}</h3>
          ${txt(r, "summary") ? `<p>${txt(r, "summary")}</p>` : ""}
          <span class="pack-bar-action">${icon("photo")} ${countLabel} · ${t("Open photos", "Voir les photos")} ${icon("arrow-right")}</span>
        </div>
        ${previews ? `<div class="pack-bar-stack" aria-hidden="true">${previews}</div>` : `<div class="pack-bar-empty" aria-hidden="true">${icon("photo")}</div>`}
      </button>`;
    })
    .join("")}</div>`;
}

let galleryPhotos = [];

function gallery(rows, limit = Infinity) {
  galleryPhotos = rows
    .flatMap((r) =>
      (r.data.photos || []).map((p) => ({
        ...p,
        title: txt(r),
        label: e((fr && p.caption_fr) || p.caption),
      })),
    )
    .slice(0, limit);
  photos = galleryPhotos;
  return galleryPhotos.length
    ? `<div class="grid photos">${galleryPhotos.map((p, i) => `<button data-i="${i}" aria-label="${p.title} ${i + 1}">${image(p.file, p.label, "cover")}</button>`).join("")}</div>`
    : empty("gallery");
}

let index = 0;
let packIndex = 0;
let activePackSlug = null;
let lastWheelAt = 0;

function updateDeck() {
  const deck = modal.querySelector(".pack-deck");
  if (!deck) return;
  const cardsEls = [...deck.querySelectorAll(".pack-card")];
  const n = cardsEls.length;
  if (!n) return;
  packIndex = ((packIndex % n) + n) % n;
  cardsEls.forEach((el, i) => {
    const pos = (i - packIndex + n) % n;
    el.dataset.pos =
      pos === 0
        ? "0"
        : pos === 1
          ? "1"
          : pos === 2
            ? "2"
            : pos === 3
              ? "3"
              : pos === n - 1
                ? "back"
                : "hidden";
    el.setAttribute("aria-hidden", pos === 0 ? "false" : "true");
    el.tabIndex = pos === 0 ? 0 : -1;
  });
  modal.querySelectorAll(".pack-dot").forEach((dot, i) => {
    dot.classList.toggle("active", i === packIndex);
    dot.setAttribute("aria-current", i === packIndex ? "true" : "false");
  });
  const counter = modal.querySelector(".pack-counter");
  if (counter) {
    counter.textContent = `${String(packIndex + 1).padStart(2, "0")} / ${String(n).padStart(2, "0")}`;
  }
}

function stepPack(delta) {
  if (!photos.length) return;
  packIndex = ((packIndex + delta) % photos.length + photos.length) % photos.length;
  updateDeck();
}

function openPack(packSlug, startIndex = 0) {
  const r = eventCache.get(packSlug);
  if (!r) return;
  activePackSlug = packSlug;
  photos = eventPackPhotos(r);
  packIndex = Math.max(0, Math.min(startIndex, Math.max(0, photos.length - 1)));
  const details = [
    r.start_date ? date(r.start_date) + (r.end_date ? " – " + date(r.end_date) : "") : "",
    txt(r, "location"),
    txt(r, "category"),
  ]
    .filter(Boolean)
    .join(" · ");
  const committeeTag = r.committee
    ? `<span class="pack-committee" style="--tone:${colors[r.committee]}">${committeeLogo(r.committee)}${e(r.committee.toUpperCase())}</span>`
    : "";
  modal.className = "pack-dialog";
  modal.innerHTML = `
    <div class="pack-header" style="--tone:${colors[r.committee] || "#0f3063"}">
      <div class="pack-header-info">
        <div class="pack-bar-top">${committeeTag}<span class="pack-bar-meta">${details}</span></div>
        <h2>${txt(r)}</h2>
      </div>
      <button type="button" aria-label="${t("Close", "Fermer")}" id="close">×</button>
    </div>
    <div class="pack-scroll">
      ${txt(r, "summary") || txt(r, "description") ? `<div class="pack-details">${txt(r, "summary") ? `<p class="lead">${txt(r, "summary")}</p>` : ""}${txt(r, "description") ? `<p>${txt(r, "description")}</p>` : ""}</div>` : ""}
      ${
        photos.length
          ? `<div class="pack-stage">
               <p class="pack-count-line">${icon("photo")} ${t("Scroll or click the photo stack to flip through", "Faites défiler ou cliquez sur la pile pour parcourir")}</p>
               <div class="pack-deck" aria-label="${t("Stacked event photos", "Pile de photos de l’événement")}">
                 ${photos
                   .map(
                     (p, i) => `
                   <figure class="pack-card" data-card="${i}">
                     <div class="pack-card-media">${image(p.file, p.label || p.title, "")}</div>
                     <figcaption>
                       <span class="pack-num">${String(i + 1).padStart(2, "0")} / ${String(photos.length).padStart(2, "0")}</span>
                       <span class="pack-caption">${p.label || p.title}${p.credit ? ` · ${p.credit}` : ""}</span>
                     </figcaption>
                   </figure>`,
                   )
                   .join("")}
               </div>
               <div class="pack-controls">
                 <button type="button" id="pack-prev" aria-label="${t("Previous photo", "Photo précédente")}" ${photos.length < 2 ? "disabled" : ""}>← ${t("Prev", "Préc.")}</button>
                 <span class="pack-counter">${String(packIndex + 1).padStart(2, "0")} / ${String(photos.length).padStart(2, "0")}</span>
                 <button type="button" id="pack-next" aria-label="${t("Next photo", "Photo suivante")}" ${photos.length < 2 ? "disabled" : ""}>${t("Next", "Suiv.")} →</button>
                 <button type="button" id="zoom-pack" aria-label="${t("Full size", "Plein écran")}">${icon("arrow-up-right")} ${t("Zoom", "Zoom")}</button>
               </div>
               ${
                 photos.length > 1
                   ? `<div class="pack-dots" role="tablist" aria-label="${t("Choose photo", "Choisir une photo")}">
                        ${photos.map((_, i) => `<button type="button" class="pack-dot" data-dot="${i}" aria-label="${t("Photo", "Photo")} ${i + 1}"></button>`).join("")}
                      </div>`
                   : ""
               }
             </div>`
          : `<p class="empty">${icon("photo")}${t("No photos uploaded for this event yet.", "Aucune photo ajoutée pour cet événement.")}</p>`
      }
      <div class="pack-footer">
        <a class="link" href="${base}events/${e(r.slug)}">${t("Open full event page", "Voir la page complète")} ${icon("arrow-right")}</a>
      </div>
    </div>
  `;
  icons();
  updateDeck();

  const deck = modal.querySelector(".pack-deck");
  if (deck && photos.length > 1) {
    deck.addEventListener(
      "wheel",
      (ev) => {
        ev.preventDefault();
        const now = Date.now();
        if (now - lastWheelAt < 240) return;
        const delta = Math.abs(ev.deltaY) >= Math.abs(ev.deltaX) ? ev.deltaY : ev.deltaX;
        if (Math.abs(delta) < 4) return;
        lastWheelAt = now;
        stepPack(delta > 0 ? 1 : -1);
      },
      { passive: false },
    );

    let startX = 0;
    let startY = 0;
    deck.addEventListener(
      "touchstart",
      (ev) => {
        startX = ev.touches[0].clientX;
        startY = ev.touches[0].clientY;
      },
      { passive: true },
    );
    deck.addEventListener(
      "touchend",
      (ev) => {
        const dx = ev.changedTouches[0].clientX - startX;
        const dy = ev.changedTouches[0].clientY - startY;
        if (Math.abs(dx) > 40 && Math.abs(dx) >= Math.abs(dy)) {
          stepPack(dx < 0 ? 1 : -1);
        } else if (Math.abs(dy) > 48 && Math.abs(dy) > Math.abs(dx)) {
          stepPack(dy < 0 ? 1 : -1);
        }
      },
      { passive: true },
    );

    deck.addEventListener("click", (ev) => {
      if (ev.target.closest(".pack-card[data-pos='0']")) {
        stepPack(1);
      }
    });
  }

  modal.querySelector(".pack-scroll")?.scrollTo(0, 0);
  if (!modal.open) modal.showModal();
}

function show(i) {
  index = (i + photos.length) % photos.length;
  const p = photos[index];
  modal.className = "";
  modal.innerHTML = `<div class="lightbox-top">${activePackSlug ? `<button type="button" id="back-pack">← ${t("Back to pack", "Retour au pack")}</button>` : "<span></span>"}<button type="button" aria-label="${t("Close", "Fermer")}" id="close">×</button></div>${image(p.file, p.label)}<div class="row"><button type="button" aria-label="${t("Previous", "Précédent")}" id="prev">←</button><div>${p.title} · ${index + 1}/${photos.length}<br>${p.label} ${e(p.credit)}</div><button type="button" aria-label="${t("Next", "Suivant")}" id="next">→</button></div>`;
  if (!modal.open) modal.showModal();
}

document.onclick = (ev) => {
  if (ev.target === modal) {
    modal.close();
    return;
  }
  const b = ev.target.closest("button");
  if (!b) return;
  if (b.dataset.pack) {
    openPack(b.dataset.pack);
    return;
  }
  if (b.dataset.i !== undefined) {
    if (!modal.classList.contains("pack-dialog")) {
      activePackSlug = null;
      photos = galleryPhotos;
    }
    show(+b.dataset.i);
  }
  if (b.id === "back-pack" && activePackSlug) openPack(activePackSlug, index);
  if (b.id === "pack-prev") stepPack(-1);
  if (b.id === "pack-next") stepPack(1);
  if (b.id === "zoom-pack") show(packIndex);
  if (b.dataset.dot !== undefined) {
    packIndex = Number(b.dataset.dot);
    updateDeck();
  }
  if (b.id === "close") modal.close();
  if (b.id === "prev") show(index - 1);
  if (b.id === "next") show(index + 1);
  if (b.dataset.filterCommittee !== undefined) {
    const chosen = b.dataset.filterCommittee;
    document.querySelectorAll("[data-filter-committee]").forEach((x) => {
      x.classList.toggle("active", x === b);
    });
    const list = chosen
      ? [...eventCache.values()].filter((r) => r.committee === chosen)
      : [...eventCache.values()];
    const box = document.querySelector("#results");
    if (box) {
      box.innerHTML = eventPacks(list);
      icons();
    }
  }
  if (b.id === "menu")
    b.setAttribute(
      "aria-expanded",
      document.querySelector("nav").classList.toggle("open"),
    );
  if (b.id === "lang") {
    localStorage.lang = t("fr", "en");
    location.reload();
  }
};
modal.onclose = () => {
  modal.className = "";
  activePackSlug = null;
};
modal.onkeydown = (ev) => {
  if (modal.classList.contains("pack-dialog")) {
    if (ev.key === "ArrowRight" || ev.key === "ArrowDown" || ev.key === " ") {
      ev.preventDefault();
      stepPack(1);
    }
    if (ev.key === "ArrowLeft" || ev.key === "ArrowUp") {
      ev.preventDefault();
      stepPack(-1);
    }
  } else {
    if (ev.key === "ArrowLeft") show(index - 1);
    if (ev.key === "ArrowRight") show(index + 1);
  }
};
function catalogue(committees) {
  return `<div class="committee-list">${committees
    .map(
      (r) =>
        `<a style="--tone:${colors[r.slug]}" class="committee committee-${r.slug}" href="${base}committees/${r.slug}">${image(r.data.logo, r.slug, "logo") || `<div class="committee-badge">${committeeLogo(r.slug)}<strong>${r.slug.toUpperCase()}</strong></div>`}<div><h3>${txt(r)}</h3><p>${txt(r, "intro")}</p></div><span class="committee-cta">${t("Explore", "Découvrir")} ${icon("arrow-right")}</span></a>`,
    )
    .join("")}</div>`;
}
const opts = (name, title, list) =>
  `<select name="${name}" aria-label="${title}"><option value="">${title}</option>${list.map(([v, l]) => `<option value="${v}">${l}</option>`).join("")}</select>`;
async function directory() {
  const events = page === "events",
    kind = events ? "event" : "person";
  const rows = await records(kind);
  if (events) {
    eventCache.clear();
    for (const r of rows) eventCache.set(r.slug, r);
    const tabs = `<div class="pack-tabs" role="tablist" aria-label="${nav.committees}">
      <button type="button" class="pack-tab active" data-filter-committee="">${t("All committees", "Tous les comités")}</button>
      ${codes.map((c) => `<button type="button" class="pack-tab" style="--tone:${colors[c]}" data-filter-committee="${c}">${committeeLogo(c)}${c.toUpperCase()}</button>`).join("")}
    </div>`;
    return (
      heading(
        nav[page],
        t(
          "Select an event bar to open its details and scroll through its photo pack.",
          "Cliquez sur une barre d’événement pour ouvrir ses détails et parcourir son pack de photos.",
        ),
      ) +
      tabs +
      `<div id="results" aria-live="polite">${eventPacks(rows)}</div>`
    );
  }
  const filters = opts(
    "team",
    t("All roles", "Tous les rôles"),
    Object.entries(teams).map(([k, v]) => [k, t(...v)]),
  );
  return (
    heading(nav[page]) +
    `<form id="filters">${filters}${opts(
      "committee",
      t("All committees", "Tous les comités"),
      codes.map((c) => [c, c.toUpperCase()]),
    )}<button type="reset">${t("Reset", "Réinitialiser")}</button></form><div id="results" aria-live="polite">${peopleSections(rows)}</div>`
  );
}
async function body(s, c) {
  const about = `<div class="split about-collage">${worldDots}<div class="about-lead"><small>${nav.about}</small><h2>${t("Who we are", "Qui sommes-nous")}</h2>${ecgLine}${image(s.data.partner, "IFMSA", "logo")}</div><div class="about-card"><p class="lead">${txt(s, "intro")}</p><p>${txt(s, "affiliation")}</p>${link("about", nav.about + " LeSouk")}</div></div>`;
  if (!page) {
    const [events, people, all] = await Promise.all([
      records("event", { featured: true }),
      records("person", { featured: true }),
      records("event"),
    ]);
    const notes = ["mission", "vision", "values"].some((k) => txt(s, k))
      ? `<div class="notes-grid">${prose(s, ["mission", "vision", "values"], true)}</div>`
      : "";
    return (
      `<div class="hero">${redString}<div class="copy"><small>${t("Faculty of Medicine • Batna, Algeria", "Faculté de Médecine • Batna, Algérie")}</small><h1>${txt(s, "headline")} <em>${txt(s, "accent")}</em></h1>${ecgLine}<p>${txt(s, "summary")}</p><div class="actions">${link("committees", t("Explore Our Committees", "Nos comités"), "btn")}${link("events", t("Discover Our Events", "Nos événements"))}</div></div><div class="hero-media"><div class="hero-frame">${image(s.data.cover, "", "art") || `<img class="art" src="${base}editorial.webp" alt="LeSouk Batna medical student collage">`}</div></div></div><section class="blue">${about}${notes}</section>` +
      section(nav.committees, catalogue(c), "committees") +
      section(
        t("Featured events", "À la une"),
        cards(events.slice(0, 3), "events"),
        "events",
      ) +
      section(
        nav.people,
        cards(
          [...people]
            .sort(
              (a, b) =>
                ["board", "officer", "member"].indexOf(a.team) -
                ["board", "officer", "member"].indexOf(b.team),
            )
            .slice(0, 6),
          "people",
        ),
        "people",
      ) +
      section(nav.gallery, gallery(all, 6), "gallery") +
      section(t("Follow LeSouk", "Suivre LeSouk"), social(s.data))
    );
  }
  if (page === "about")
    return (
      heading(nav.about + " LeSouk Batna", txt(s, "intro")) +
      image(s.data.partner, "IFMSA", "logo") +
      prose(s, Object.keys(labels).slice(0, 6))
    );
  if (page === "contact")
    return (
      heading("Contact", txt(s, "location")) +
      social(s.data) +
      (!s.data.email
        ? `<p>${t("Official email pending confirmation.", "Adresse officielle en attente de confirmation.")}</p>`
        : "")
    );
  if (page === "gallery")
    return heading(nav.gallery) + gallery(await records("event"));
  if (!slug && page === "committees")
    return heading(nav.committees) + catalogue(c);
  if (!slug && ["people", "events"].includes(page)) return directory();
  if (slug && page === "committees") {
    let r = c.find((x) => x.slug === slug);
    if (r) {
      let rows = await records("event", { committee: slug }),
        people = await records("person", { committee: slug });
      return (
        `<div class="committee-head" style="--tone:${colors[slug]}">${image(r.data.logo, slug, "logo") || `<span class="committee-badge">${committeeLogo(slug)}<strong>${slug.toUpperCase()}</strong></span>`}${heading(slug.toUpperCase(), txt(r))}<p>${txt(r, "intro")}</p></div>` +
        `<div class="notes-grid inner-notes">${prose(r, ["mission", "objectives", "areas", "activities"])}</div>` +
        section(nav.events, eventPacks(rows)) +
        section(nav.gallery, gallery([r, ...rows])) +
        section(
          nav.people,
          people.length
            ? peopleSections(people, { hideEmpty: true })
            : empty("people"),
        )
      );
    }
  }
  if (page === "events" && slug) {
    let [r] = await records("event", { slug });
    if (r)
      return (
        meta(r) +
        heading(
          txt(r),
          [txt(r, "location"), txt(r, "category")].filter(Boolean).join(" · "),
        ) +
        image(r.data.cover, txt(r), "wide") +
        `<p class="lead">${txt(r, "summary")}</p><p>${txt(r, "description")}</p>` +
        prose(r, ["objectives", "activities"], true) +
        section(nav.gallery, gallery([r])) +
        section(
          t("Related events", "Événements similaires"),
          cards(
            (await records("event", { committee: r.committee }))
              .filter((x) => x.slug !== slug)
              .slice(0, 3),
            "events",
          ),
        )
      );
  }
  return heading("404") + link("", nav[""]);
}
async function start() {
  if (page === "admin") return (await import("./editor.js")).admin(app);
  let [[s], c] = await Promise.all([records("site"), records("committee")]);
  const brand = `<a class="brand" href="${base}">${image(s.data.logo, "LeSouk Batna") || `<span class="brand-mark"><img src="${base}assets/aistudio/received_3122502264686577_05fc76d1.webp" alt="LeSouk Batna"></span>`}LeSouk Batna</a>`;
  document.title = (nav[page] || "404") + " | LeSouk Batna";
  app.innerHTML = `<header>${brand}<nav>${links}</nav><button id="lang" aria-label="${t("Français", "English")}">${icon("globe")}${t("FR", "EN")}</button><button id="menu" aria-expanded="false" aria-label="Menu">${icon("menu")}</button></header><main class="${page ? "inner" : ""}">${await body(s, c)}</main><footer><div class="footer-top">${brand}${ecgLine}</div><p>${txt(s, "intro")}</p><div class="footer-links">${links}<a href="${base}admin">${t("Admin", "Admin")}</a></div><div class="footer-committees">${codes.map((k) => `<a class="footer-pill" style="--tone:${colors[k]}" href="${base}committees/${k}">${committeeLogo(k)}${k.toUpperCase()} ${icon("arrow-right")}</a>`).join("")}</div><div class="footer-social">${social(s.data)}</div><p class="footer-meta">${txt(s, "location")} · © ${new Date().getFullYear()} LeSouk Batna</p></footer>`;
  icons();
  const form = document.querySelector("#filters");
  if (form) {
    let timer,
      id = 0;
    form.onsubmit = (ev) => ev.preventDefault();
    form.oninput = form.onreset = () => {
      clearTimeout(timer);
      let n = ++id;
      timer = setTimeout(async () => {
        try {
          const filterData = Object.fromEntries(new FormData(form));
          let rows = await records(
            page === "events" ? "event" : "person",
            filterData,
          );
          if (id === n) {
            document.querySelector("#results").innerHTML =
              page === "people"
                ? peopleSections(rows, { teamFilter: filterData.team || "" })
                : cards(rows, page);
            icons();
          }
        } catch {
          document.querySelector("#results").textContent = t(
            "Search failed",
            "Échec de recherche",
          );
        }
      }, 200);
    };
  }
}
start().catch((err) => {
  console.error(err);
  app.textContent = t(
    "Unable to load content. Please retry.",
    "Chargement impossible. Veuillez réessayer.",
  );
});
