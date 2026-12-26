import {
  createIcons,
  ArrowLeft,
  ArrowRight,
  Plus,
  Download,
  Upload,
  RotateCcw,
  Trash2,
  Eye,
  EyeOff,
  Star,
  Save,
  ImagePlus,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Pencil,
  Globe,
  LogOut,
  Lock,
  Users,
  CalendarDays,
  Layers,
  Images,
  HardDrive,
  ArrowUp,
  ArrowDown,
} from "lucide";
import {
  db,
  check,
  records,
  esc as e,
  teams,
  colors,
  codes,
  bucket,
  image,
  paths,
  isSafeSrc,
  saveLocalRecord,
  deleteLocalRecord,
  resetLocal,
  exportLocal,
  importLocal,
  getLocalStats,
} from "./data";

const lucideIcons = () =>
  createIcons({
    icons: {
      ArrowLeft,
      ArrowRight,
      Plus,
      Download,
      Upload,
      RotateCcw,
      Trash2,
      Eye,
      EyeOff,
      Star,
      Save,
      ImagePlus,
      ExternalLink,
      CheckCircle2,
      AlertCircle,
      Pencil,
      Globe,
      LogOut,
      Lock,
      Users,
      CalendarDays,
      Layers,
      Images,
      HardDrive,
      ArrowUp,
      ArrowDown,
    },
  });

const icon = (k) => `<i data-lucide="${k}"></i>`;

const fields = {
  site: "headline accent summary intro history mission vision values affiliation structure location",
  committee: "title intro mission objectives areas activities",
  event: "title summary description location category objectives activities",
  person: "position bio",
};

const fieldLabels = {
  headline: "Hero headline",
  accent: "Hero red script accent",
  summary: "Hero short summary",
  intro: "Short introduction",
  history: "History",
  mission: "Mission",
  vision: "Vision",
  values: "Values",
  affiliation: "IFMSA link",
  structure: "Structure",
  location: "Location",
  title: "Title",
  objectives: "Objectives",
  areas: "Areas of work",
  activities: "Activities & highlights",
  description: "Full description",
  category: "Category",
  position: "Position / role title",
  bio: "Short biography",
};

const titles = {
  site: "Website & contact",
  committee: "Committees",
  event: "Events",
  person: "People",
  backup: "Export & backup",
};

const tabIcons = {
  site: "globe",
  committee: "layers",
  event: "calendar-days",
  person: "users",
  backup: "hard-drive",
};

const input = (
  key,
  value = "",
  type = "text",
  required = false,
  label = key.replaceAll("_", " "),
  placeholder = "",
) => {
  if (type === "checkbox") {
    return `<label class="admin-check"><input name="${key}" type="checkbox" ${value ? "checked" : ""}><span>${e(label)}</span></label>`;
  }
  return `<label>${e(label)}${required ? ' <span class="req">*</span>' : ""}${
    type === "area"
      ? `<textarea name="${key}" placeholder="${e(placeholder)}">${e(value)}</textarea>`
      : `<input name="${key}" type="${type}" ${required ? "required" : ""} value="${e(value)}" placeholder="${e(placeholder)}" ${type === "file" ? 'accept="image/png,image/jpeg,image/webp"' : ""} ${key === "slug" ? 'pattern="[a-z0-9]+(-[a-z0-9]+)*"' : ""}>`
  }</label>`;
};

const select = (key, options, value, required = false, label = key) =>
  `<label>${e(label)}${required ? ' <span class="req">*</span>' : ""}<select name="${key}" ${required ? "required" : ""}><option value="">—</option>${options.map(([v, l]) => `<option value="${v}" ${value === v ? "selected" : ""}>${e(l)}</option>`).join("")}</select></label>`;

const slugify = (text) =>
  String(text || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);

async function processImage(file, logo = false) {
  if (!file || !file.size) return null;
  if (file.size > 20000000) throw Error("Choose an image below 20 MB.");
  const img = await createImageBitmap(file);
  const maxEdge = db ? 1800 : logo ? 480 : 1000;
  const scale = Math.min(1, maxEdge / Math.max(img.width, img.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(img.width * scale));
  canvas.height = Math.max(1, Math.round(img.height * scale));
  canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
  img.close();

  const mime = logo ? "image/png" : "image/webp";
  const quality = db ? 0.86 : 0.78;
  const blob = await new Promise((ok) => canvas.toBlob(ok, mime, quality));
  if (!blob || blob.size > 8388608) {
    throw Error("Reduce image dimensions and retry.");
  }

  if (db) {
    const path = crypto.randomUUID() + (logo ? ".png" : ".webp");
    check(await bucket.upload(path, blob, { contentType: blob.type }));
    return path;
  }

  return await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(Error("Could not read image file."));
    reader.readAsDataURL(blob);
  });
}

function downloadFile(content, filename) {
  const blob = new Blob([content], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function admin(app) {
  const base = import.meta.env.BASE_URL;
  const isLocal = !db;
  document.title = "Admin Console | LeSouk Batna";
  app.className = "admin";
  app.innerHTML = `
    <div class="admin-top">
      <a class="link" href="${base}">${icon("arrow-left")} View live site</a>
      <span class="admin-mode ${isLocal ? "local" : "cloud"}">
        ${icon(isLocal ? "hard-drive" : "globe")}
        ${isLocal ? "Free Local Mode · Saved in Browser" : "Supabase Cloud Mode"}
      </span>
    </div>
    <header class="admin-hero">
      <div class="brand">
        <span class="brand-mark"><img src="${base}assets/aistudio/received_3122502264686577_05fc76d1.webp" alt="LeSouk Batna"></span>
        <span>LeSouk Batna</span>
      </div>
      <div>
        <h1>Admin Console</h1>
        <p>${
          isLocal
            ? "Edit website copy, committees, events, people, and gallery photos for free. Changes save immediately in this browser and can be exported to seed.json anytime."
            : "Signed-in Executive Board workspace connected to Supabase Auth, Postgres, and Storage."
        }</p>
      </div>
    </header>
    <div id="notice" role="status" aria-live="polite"></div>
    <div id="stats"></div>
    <div id="panel"></div>
  `;
  lucideIcons();

  const panel = app.querySelector("#panel");
  const notice = app.querySelector("#notice");
  const statsBox = app.querySelector("#stats");

  const showNotice = (text = "", type = "info") => {
    if (!text) {
      notice.className = "";
      notice.innerHTML = "";
      return;
    }
    notice.className = `admin-notice ${type}`;
    notice.innerHTML = `${icon(type === "error" ? "alert-circle" : "check-circle-2")}<span>${e(text)}</span>${
      type === "success"
        ? `<a class="admin-preview-link" href="${base}">${icon("external-link")} Preview site</a>`
        : ""
    }`;
    lucideIcons();
  };

  const run = async (fn) => {
    panel.inert = true;
    try {
      await fn();
    } catch (err) {
      showNotice(err.message || "Something went wrong.", "error");
      notice.scrollIntoView({ behavior: "smooth", block: "center" });
    } finally {
      panel.inert = false;
    }
  };

  let kind = "site";
  let rows = [];
  let confirmReset = false;

  async function renderStats() {
    if (!isLocal) {
      statsBox.innerHTML = "";
      return;
    }
    const s = getLocalStats();
    statsBox.innerHTML = `
      <div class="admin-stats">
        <button type="button" class="admin-stat" data-jump="event">
          <span>${icon("calendar-days")} Events</span>
          <strong>${s.events}</strong>
          <small>${s.publishedEvents} published</small>
        </button>
        <button type="button" class="admin-stat" data-jump="person">
          <span>${icon("users")} People</span>
          <strong>${s.people}</strong>
          <small>${s.publishedPeople} published</small>
        </button>
        <button type="button" class="admin-stat" data-jump="committee">
          <span>${icon("layers")} Committees</span>
          <strong>${s.committees}</strong>
          <small>SCOME · SCOPH · SCORA · SCORP</small>
        </button>
        <button type="button" class="admin-stat" data-jump="backup">
          <span>${icon("images")} Gallery & Data</span>
          <strong>${s.photos}</strong>
          <small>${s.sizeKB} KB used locally</small>
        </button>
      </div>
    `;
    lucideIcons();
    statsBox.onclick = (ev) => {
      const btn = ev.target.closest("[data-jump]");
      if (!btn) return;
      kind = btn.dataset.jump;
      showNotice("");
      run(kind === "backup" ? backupView : list);
    };
  }

  const PASSCODE_SESSION_KEY = "lesouk_admin_unlocked";
  const PASSCODE_HASH =
    "5313e5bf17148de844ff74be3663d47c6e361ca469b30a36337701233c89a15e";

  const isUnlocked = () =>
    sessionStorage.getItem(PASSCODE_SESSION_KEY) === "1";

  async function verifyPasscode(value) {
    if (!globalThis.crypto?.subtle) return false;
    const data = new TextEncoder().encode(String(value || "").trim());
    const digest = await globalThis.crypto.subtle.digest("SHA-256", data);
    const hex = [...new Uint8Array(digest)]
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
    return hex === PASSCODE_HASH;
  }

  function tabsHtml() {
    const keys = isLocal
      ? ["site", "committee", "event", "person", "backup"]
      : ["site", "committee", "event", "person"];
    return `
      <div class="admin-tabs" role="tablist">
        ${keys
          .map(
            (k) =>
              `<button type="button" role="tab" aria-selected="${kind === k}" data-tab="${k}" class="admin-tab ${kind === k ? "active" : ""}">${icon(tabIcons[k])} ${titles[k]}</button>`,
          )
          .join("")}
        ${
          isLocal
            ? `<button type="button" id="lock" class="admin-tab admin-logout">${icon("lock")} Lock</button>`
            : `<button type="button" id="logout" class="admin-tab admin-logout">${icon("log-out")} Sign out</button>`
        }
      </div>
    `;
  }

  function bindTabs() {
    const bar = panel.querySelector(".admin-tabs");
    if (!bar) return;
    bar.onclick = (ev) => {
      const b = ev.target.closest("button");
      if (!b) return;
      if (b.dataset.tab) {
        kind = b.dataset.tab;
        confirmReset = false;
        showNotice("");
        run(kind === "backup" ? backupView : list);
      }
      if (b.id === "lock") {
        sessionStorage.removeItem(PASSCODE_SESSION_KEY);
        showNotice("Admin console locked.", "info");
        run(home);
      }
      if (b.id === "logout") {
        run(async () => {
          check(await db.auth.signOut());
          await home();
        });
      }
    };
  }

  async function home() {
    if (isLocal && !isUnlocked()) {
      statsBox.innerHTML = "";
      panel.innerHTML = `
        <section class="admin-card admin-signin">
          <h2>${icon("lock")} Enter admin passcode</h2>
          <p>Enter the LeSouk Batna admin passcode to unlock content editing for this session.</p>
          <form id="passcode-form" autocomplete="off">
            <label>Passcode <span class="req">*</span>
              <input name="passcode" type="password" inputmode="numeric" autocomplete="off" required placeholder="Enter passcode" autofocus>
            </label>
            <div class="actions">
              <button type="submit" class="btn">${icon("arrow-right")} Unlock console</button>
            </div>
          </form>
        </section>
      `;
      lucideIcons();
      const form = panel.querySelector("#passcode-form");
      const field = form.querySelector('input[name="passcode"]');
      form.onsubmit = (ev) => {
        ev.preventDefault();
        run(async () => {
          const ok = await verifyPasscode(field.value);
          if (!ok) {
            field.value = "";
            field.focus();
            throw Error("Incorrect passcode. Please try again.");
          }
          sessionStorage.setItem(PASSCODE_SESSION_KEY, "1");
          showNotice("Admin console unlocked.", "success");
          await renderStats();
          await list();
        });
      };
      return;
    }
    if (!isLocal) {
      if (!(await db.auth.getSession()).data.session) {
        statsBox.innerHTML = "";
        panel.innerHTML = `
          <section class="admin-card admin-signin">
            <h2>Board sign-in</h2>
            <p>Sign in with your Executive Board Supabase account to manage live content.</p>
            <form>
              ${input("email", "", "email", true, "Email address")}
              ${input("password", "", "password", true, "Password")}
              <button class="btn">${icon("arrow-right")} Sign in</button>
            </form>
          </section>
        `;
        lucideIcons();
        panel.querySelector("form").onsubmit = (ev) => {
          ev.preventDefault();
          const credentials = Object.fromEntries(new FormData(ev.target));
          run(async () => {
            check(await db.auth.signInWithPassword(credentials));
            await home();
          });
        };
        return;
      }
      if (!check(await db.rpc("is_board"))) {
        await db.auth.signOut();
        await home();
        throw Error("Executive Board access required.");
      }
      kind = "event";
    }
    await renderStats();
    await list();
  }

  async function backupView() {
    await renderStats();
    const s = getLocalStats();
    panel.innerHTML = `
      ${tabsHtml()}
      <div class="admin-backup-grid">
        <section class="admin-card">
          <h2>${icon("download")} Export content</h2>
          <p>Download all your current edits (site text, committees, events, people, and gallery photos) as a single JSON file. Replace <code>seed.json</code> in your GitHub repo to publish updates for free to everyone.</p>
          <div class="actions">
            <button type="button" class="btn" id="export-json">${icon("download")} Download seed.json</button>
          </div>
          <p class="admin-hint">Current browser storage: <strong>${s.sizeKB} KB</strong> ${s.hasEdits ? "(custom edits active)" : "(using default seed.json)"}.</p>
        </section>

        <section class="admin-card">
          <h2>${icon("upload")} Import backup</h2>
          <p>Load a previously exported <code>seed.json</code> file from a teammate or backup to restore or continue editing.</p>
          <label class="admin-file-box">
            <span>Choose JSON file</span>
            <input type="file" id="import-json" accept="application/json,.json">
          </label>
        </section>

        <section class="admin-card admin-card-wide">
          <h2>How to publish for free</h2>
          <ol class="admin-steps">
            <li>Edit your text, events, people, committees, and photos inside the tabs above.</li>
            <li>Click <strong>Download seed.json</strong> to save your updated content file.</li>
            <li>Replace <code>/seed.json</code> in your GitHub repository (Vercel / GitHub Pages redeploys automatically for free).</li>
            <li><em>Optional:</em> For multi-admin online login and cloud uploads, connect a free Supabase project using <code>.env.example</code> and the included SQL migrations.</li>
          </ol>
          <div class="admin-reset-row">
            ${
              confirmReset
                ? `<span class="admin-danger-text">Restore default site content and clear all local browser edits?</span>
                   <button type="button" class="admin-danger" id="confirm-reset">Yes, reset everything</button>
                   <button type="button" id="cancel-reset">Cancel</button>`
                : `<button type="button" id="ask-reset">${icon("rotate-ccw")} Reset to default seed.json</button>`
            }
          </div>
        </section>
      </div>
    `;
    lucideIcons();
    bindTabs();

    panel.querySelector("#export-json").onclick = () => {
      downloadFile(exportLocal(), "seed.json");
      showNotice("Downloaded seed.json backup.", "success");
    };

    panel.querySelector("#import-json").onchange = (ev) => {
      const file = ev.target.files?.[0];
      if (!file) return;
      run(async () => {
        const text = await file.text();
        importLocal(text);
        await renderStats();
        showNotice(`Imported ${file.name}. Changes are live in this browser.`, "success");
        await backupView();
      });
    };

    const askReset = panel.querySelector("#ask-reset");
    if (askReset) {
      askReset.onclick = () => {
        confirmReset = true;
        backupView();
      };
    }
    const cancelReset = panel.querySelector("#cancel-reset");
    if (cancelReset) {
      cancelReset.onclick = () => {
        confirmReset = false;
        backupView();
      };
    }
    const doReset = panel.querySelector("#confirm-reset");
    if (doReset) {
      doReset.onclick = () => {
        run(async () => {
          resetLocal();
          confirmReset = false;
          await renderStats();
          showNotice("Content restored to default seed.json.", "success");
          await backupView();
        });
      };
    }
  }

  async function list() {
    await renderStats();
    rows = await records(kind, {}, true);
    const dynamic = ["event", "person"].includes(kind);

    panel.innerHTML = `
      ${tabsHtml()}
      <div class="admin-section-bar">
        <div>
          <h2>${titles[kind]}</h2>
          <p class="admin-hint">${
            kind === "site"
              ? "Edit the homepage hero, mission, vision, values, IFMSA link, location, and social channels."
              : kind === "committee"
                ? "Customize each of the four fixed committees: SCOME, SCOPH, SCORA, and SCORP."
                : kind === "event"
                  ? "Add, edit, publish, feature on the homepage, and manage event photo galleries."
                  : "Manage Executive Board (EB), Local Officers (LOs), and Assistants profiles."
          }</p>
        </div>
        ${dynamic ? `<button type="button" class="btn" id="new">${icon("plus")} Add ${kind === "event" ? "event" : "person"}</button>` : ""}
      </div>
      ${
        rows.length
          ? `<div class="admin-list">
              ${rows
                .map((r, i) => {
                  const thumb =
                    image(r.data.cover || r.data.logo, r.data.title || r.slug, "admin-thumb-img") ||
                    (kind === "committee" && colors[r.slug]
                      ? `<span class="admin-tone-dot" style="background:${colors[r.slug]}">${e(r.slug.toUpperCase())}</span>`
                      : `<span class="admin-thumb-fallback">${icon(tabIcons[kind])}</span>`);
                  const sub =
                    kind === "event"
                      ? [
                          r.committee?.toUpperCase(),
                          r.start_date,
                          r.published ? "Published" : "Draft",
                          r.featured ? "Featured" : "",
                        ]
                          .filter(Boolean)
                          .join(" · ")
                      : kind === "person"
                        ? [
                            teams[r.team]?.[0] || r.team,
                            r.committee?.toUpperCase(),
                            r.data.position,
                            r.published ? "Published" : "Draft",
                            r.featured ? "Featured" : "",
                          ]
                            .filter(Boolean)
                            .join(" · ")
                        : kind === "committee"
                          ? `${r.slug.toUpperCase()} · ${r.data.photos?.length || 0} gallery photos`
                          : "Homepage & institutional content";
                  return `
                    <div class="admin-item">
                      <div class="admin-item-thumb">${thumb}</div>
                      <div class="admin-item-body">
                        <strong>${e(r.data.title || r.slug)}</strong>
                        <p>${e(sub)}</p>
                      </div>
                      <div class="admin-item-actions">
                        ${
                          dynamic && isLocal
                            ? `<button type="button" class="admin-icon-btn" title="${r.published ? "Move to draft" : "Publish"}" data-toggle-pub="${i}">${icon(r.published ? "eye" : "eye-off")} ${r.published ? "Live" : "Draft"}</button>`
                            : ""
                        }
                        <button type="button" class="btn admin-edit-btn" data-edit="${i}">${icon("pencil")} Edit</button>
                      </div>
                    </div>
                  `;
                })
                .join("")}
            </div>`
          : `<div class="admin-empty">
              ${icon(tabIcons[kind])}
              <p>No ${kind} records yet. Click <strong>Add ${kind === "event" ? "event" : "person"}</strong> to create your first one.</p>
            </div>`
      }
    `;
    lucideIcons();
    bindTabs();

    const newBtn = panel.querySelector("#new");
    if (newBtn) {
      newBtn.onclick = () =>
        edit({
          kind,
          published: true,
          featured: true,
          sort_order: rows.length,
          start_date:
            kind === "event" ? new Date().toISOString().slice(0, 10) : null,
          team: kind === "person" ? "board" : null,
          data: {},
        });
    }

    panel.querySelectorAll("[data-edit]").forEach((btn) => {
      btn.onclick = () => edit(rows[Number(btn.dataset.edit)]);
    });

    panel.querySelectorAll("[data-toggle-pub]").forEach((btn) => {
      btn.onclick = () => {
        const rec = rows[Number(btn.dataset.togglePub)];
        run(async () => {
          saveLocalRecord(kind, rec, { published: !rec.published });
          showNotice(
            `${rec.data.title || rec.slug} is now ${!rec.published ? "published" : "a draft"}.`,
            "success",
          );
          await list();
        });
      };
    });
  }

  function edit(r) {
    const d = r.data || {};
    const dynamic = ["person", "event"].includes(kind);
    const media = {
      site: ["logo", "partner", "cover"],
      committee: ["logo"],
      event: ["cover"],
      person: ["cover"],
    }[kind];
    const bilingual = fields[kind].split(" ");
    const imgs = (d.photos || []).map((p) => ({ ...p }));
    let confirmDelete = false;

    const render = () => {
      panel.innerHTML = `
        ${tabsHtml()}
        <div class="admin-section-bar">
          <div>
            <h2>${titles[kind]} <span class="admin-slash">/</span> ${e(d.title || r.slug || "New record")}</h2>
            <p class="admin-hint">Fields marked with <span class="req">*</span> are required. Leave French empty to fall back to English.</p>
          </div>
          <button type="button" id="cancel">${icon("arrow-left")} Back to list</button>
        </div>

        <form class="admin-card admin-form">
          ${
            dynamic
              ? `<div class="admin-form-group">
                  <h3>Visibility & placement</h3>
                  <div class="admin-checks-row">
                    ${input("published", r.published, "checkbox", false, "Published (visible on public site)")}
                    ${input("featured", r.featured, "checkbox", false, "Featured on homepage")}
                  </div>
                  <div class="pair">
                    ${input("sort_order", r.sort_order ?? 0, "number", true, "Sort order (lower shows first)")}
                    ${select(
                      "committee",
                      codes.map((c) => [c, c.toUpperCase()]),
                      r.committee,
                      kind === "event",
                      "Committee",
                    )}
                  </div>
                </div>`
              : ""
          }

          ${
            kind === "person"
              ? `<div class="admin-form-group">
                  <h3>Member details</h3>
                  ${input("title", d.title, "text", true, "Full name", "e.g. Meriem Abdessemed")}
                  <div class="pair">
                    ${select(
                      "team",
                      Object.entries(teams).map(([k, v]) => [k, v[0]]),
                      r.team,
                      true,
                      "Team / Role group",
                    )}
                    ${input("year", d.year, "text", false, "Mandate / Year", "e.g. 2025–2026")}
                  </div>
                </div>`
              : ""
          }

          ${
            kind === "event"
              ? `<div class="admin-form-group">
                  <h3>Event schedule & URL</h3>
                  ${input("slug", r.slug, "text", true, "URL slug (lowercase letters, numbers, hyphens)", "e.g. world-health-day-2026")}
                  <div class="pair">
                    ${input("start_date", r.start_date, "date", true, "Start date")}
                    ${input("end_date", r.end_date, "date", false, "End date (optional)")}
                  </div>
                </div>`
              : ""
          }

          <div class="admin-form-group">
            <h3>Bilingual content (English & Français)</h3>
            ${bilingual
              .map(
                (k) => `<div class="pair">
                  ${["", "_fr"]
                    .map((ext) =>
                      input(
                        k + ext,
                        d[k + ext],
                        [
                          "title",
                          "position",
                          "location",
                          "category",
                          "headline",
                          "accent",
                        ].includes(k)
                          ? "text"
                          : "area",
                        k === "title" && !ext,
                        `${fieldLabels[k] || k} (${ext ? "FR" : "EN"})`,
                      ),
                    )
                    .join("")}
                </div>`,
              )
              .join("")}
          </div>

          ${
            ["site", "person"].includes(kind)
              ? `<div class="admin-form-group">
                  <h3>Contact & links</h3>
                  <div class="pair">
                    ${input("email", d.email, "email", false, "Public email", "lesouk.batna@example.org")}
                    ${kind === "site" ? input("instagram", d.instagram, "url", false, "Instagram URL", "https://www.instagram.com/lesouk.batna/") : "<div></div>"}
                  </div>
                  ${input("socials", d.socials, "area", false, "Other social links (one HTTPS URL per line)", "https://...")}
                </div>`
              : ""
          }

          <div class="admin-form-group">
            <h3>Images</h3>
            <div class="admin-media-grid">
              ${media
                .map(
                  (k) => `<div class="admin-media-box">
                    <strong>${k === "partner" ? "IFMSA logo" : k === "cover" && kind === "person" ? "Portrait photo" : k === "cover" ? "Cover / Hero image" : "Logo"}</strong>
                    ${image(d[k], k, "admin-media-preview")}
                    ${input(k, "", "file", false, "Upload image (PNG, JPEG, WebP)")}
                    ${!db ? input("url_" + k, isSafeSrc(d[k]) && !d[k]?.startsWith("data:") ? d[k] : "", "text", false, "Or paste image URL (https:// or /assets/...)", "/editorial.webp") : ""}
                    ${d[k] ? input("remove_" + k, false, "checkbox", false, "Remove current image") : ""}
                  </div>`,
                )
                .join("")}
            </div>
          </div>

          ${
            ["event", "committee"].includes(kind)
              ? `<div class="admin-form-group">
                  <h3>Gallery photos</h3>
                  <label class="admin-file-box">
                    <span>${icon("image-plus")} Add gallery photos</span>
                    <input type="file" aria-label="Add photos" multiple accept="image/jpeg,image/png,image/webp" id="add">
                  </label>
                  <div id="photos" class="admin-photos"></div>
                </div>`
              : ""
          }

          <div class="admin-form-footer">
            <div class="actions">
              <button type="submit" class="btn">${icon("save")} Save changes</button>
              <button type="button" id="cancel-bottom">Cancel</button>
            </div>
            ${
              dynamic && r.id
                ? `<div class="admin-delete-zone">
                    ${
                      confirmDelete
                        ? `<span class="admin-danger-text">Delete permanently?</span>
                           <button type="button" class="admin-danger" id="confirm-delete">${icon("trash-2")} Yes, delete</button>
                           <button type="button" id="cancel-delete">Keep</button>`
                        : `<button type="button" class="admin-danger-outline" id="delete">${icon("trash-2")} Delete record</button>`
                    }
                  </div>`
                : ""
            }
          </div>
        </form>
      `;
      lucideIcons();
      bindTabs();

      const form = panel.querySelector("form");

      // Auto-fill slug from English title for new events
      if (kind === "event" && !r.slug) {
        const titleInput = form.querySelector('[name="title"]');
        const slugInput = form.querySelector('[name="slug"]');
        if (titleInput && slugInput) {
          titleInput.addEventListener("input", () => {
            if (!slugInput.dataset.touched) {
              slugInput.value = slugify(titleInput.value);
            }
          });
          slugInput.addEventListener("input", () => {
            slugInput.dataset.touched = "1";
          });
        }
      }

      const paintPhotos = () => {
        const box = form.querySelector("#photos");
        if (!box) return;
        box.innerHTML = imgs.length
          ? imgs
              .map(
                (p, i) => `
                  <div class="admin-photo-card">
                    <div class="admin-photo-preview">
                      ${
                        p.file
                          ? image(p.file, p.caption || "", "admin-media-preview")
                          : `<span>${e(p.upload?.name || "Pending photo")}</span>`
                      }
                    </div>
                    <div class="admin-photo-fields">
                      ${["caption", "caption_fr", "credit"]
                        .map((k) =>
                          input(
                            k + i,
                            p[k] || "",
                            "text",
                            false,
                            k === "caption_fr" ? "Caption (FR)" : k === "caption" ? "Caption (EN)" : "Photo credit",
                          ),
                        )
                        .join("")}
                      <div class="admin-photo-controls">
                        <button type="button" data-move="-1" data-index="${i}" ${i === 0 ? "disabled" : ""}>${icon("arrow-up")} Up</button>
                        <button type="button" data-move="1" data-index="${i}" ${i === imgs.length - 1 ? "disabled" : ""}>${icon("arrow-down")} Down</button>
                        <button type="button" class="admin-danger-outline" data-move="0" data-index="${i}">${icon("trash-2")} Remove</button>
                      </div>
                    </div>
                  </div>`,
              )
              .join("")
          : `<p class="admin-hint">No gallery photos added yet.</p>`;
        lucideIcons();
      };

      const addInput = form.querySelector("#add");
      if (addInput) {
        paintPhotos();
        addInput.onchange = (ev) => {
          for (const upload of ev.target.files || []) imgs.push({ upload });
          ev.target.value = "";
          paintPhotos();
        };
        form.oninput = (ev) => {
          const m = ev.target.name?.match(/^(caption_fr|caption|credit)(\d+)$/);
          if (m) imgs[Number(m[2])][m[1]] = ev.target.value;
        };
      }

      const goBack = () => {
        showNotice("");
        run(list);
      };
      panel.querySelector("#cancel").onclick = goBack;
      panel.querySelector("#cancel-bottom").onclick = goBack;

      const delBtn = panel.querySelector("#delete");
      if (delBtn) {
        delBtn.onclick = () => {
          confirmDelete = true;
          render();
        };
      }
      const keepBtn = panel.querySelector("#cancel-delete");
      if (keepBtn) {
        keepBtn.onclick = () => {
          confirmDelete = false;
          render();
        };
      }
      const confirmDelBtn = panel.querySelector("#confirm-delete");
      if (confirmDelBtn) {
        confirmDelBtn.onclick = () =>
          run(async () => {
            if (isLocal) {
              deleteLocalRecord(r.id);
              await list();
              showNotice("Record deleted.", "success");
              window.scrollTo({ top: 0, behavior: "smooth" });
            } else {
              check(
                await db.from("entries").delete().eq("id", r.id).select().single(),
              );
              const files = paths(d);
              let warning = "";
              if (files.length) {
                const { error } = await bucket.remove(files);
                if (error) warning = " Check orphaned files in Storage.";
              }
              await list();
              showNotice("Record deleted." + warning, "success");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }
          });
      }

      const photosBox = form.querySelector("#photos");
      if (photosBox) {
        photosBox.addEventListener("click", (ev) => {
          const b = ev.target.closest("[data-move]");
          if (!b) return;
          const i = Number(b.dataset.index);
          const dir = Number(b.dataset.move);
          if (dir === 0) imgs.splice(i, 1);
          else if (imgs[i + dir]) [imgs[i], imgs[i + dir]] = [imgs[i + dir], imgs[i]];
          paintPhotos();
        });
      }

      form.onsubmit = (ev) => {
        ev.preventDefault();
        const v = Object.fromEntries(new FormData(form));
        run(async () => {
          const data = { ...d };
          const row = { data };

          for (const k of bilingual) {
            for (const ext of ["", "_fr"]) {
              data[k + ext] = (v[k + ext] || "").trim();
            }
          }
          for (const k of ["email", "socials", "instagram", "year"]) {
            if (k in v) data[k] = (v[k] || "").trim();
          }

          if (
            [data.instagram, ...(data.socials || "").split("\n")].some(
              (x) => x && !/^https:\/\/\S+$/.test(x.trim()),
            )
          ) {
            throw Error("All social and Instagram links must start with https://");
          }

          if (dynamic) {
            Object.assign(row, {
              published: Boolean(v.published),
              featured: Boolean(v.featured),
              sort_order: Number(v.sort_order || 0),
              committee: v.committee || null,
            });
          }

          if (kind === "person") {
            data.title = (v.title || "").trim();
            row.team = v.team;
            if (v.team !== "board" && !v.committee) {
              throw Error("Select a committee for Local Officers (LOs) and Assistants.");
            }
            row.slug = r.slug || crypto.randomUUID();
          }

          if (kind === "event") {
            if (v.end_date && v.end_date < v.start_date) {
              throw Error("End date cannot be earlier than start date.");
            }
            Object.assign(row, {
              slug: (v.slug || "").trim(),
              start_date: v.start_date,
              end_date: v.end_date || null,
            });
          }

          const uploaded = [];
          try {
            showNotice("Saving changes…", "info");
            for (const k of media) {
              const file = v[k];
              const processed = file instanceof File ? await processImage(file, k !== "cover") : null;
              if (processed) uploaded.push(processed);
              const urlOverride = !isLocal ? "" : (v["url_" + k] || "").trim();
              if (urlOverride && !isSafeSrc(urlOverride)) {
                throw Error("Image URL must start with https://, http://, or /.");
              }
              data[k] =
                processed ||
                (v["remove_" + k] ? null : urlOverride || d[k] || null);
            }

            data.photos = [];
            for (const { upload: f, ...p } of imgs) {
              if (f) {
                p.file = await processImage(f, false);
                uploaded.push(p.file);
              }
              data.photos.push(p);
            }

            if (isLocal) {
              saveLocalRecord(kind, r, row);
            } else {
              const query = db.from("entries");
              check(
                await (r.id
                  ? query.update(row).eq("id", r.id)
                  : query.insert({ kind, ...row })
                )
                  .select()
                  .single(),
              );
              const removed = paths(d).filter((x) => !paths(data).includes(x));
              if (removed.length) {
                await bucket.remove(removed);
              }
            }
          } catch (err) {
            if (!isLocal && uploaded.length) await bucket.remove(uploaded);
            throw err;
          }

          await list();
          showNotice(
            isLocal
              ? "Changes saved in your browser — click Preview site to view them."
              : "Changes saved and published.",
            "success",
          );
          window.scrollTo({ top: 0, behavior: "smooth" });
        });
      };
    };

    render();
  }

  await run(home);
}
