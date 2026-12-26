import { createClient } from "@supabase/supabase-js";
import seed from "./seed.json";

const { VITE_SUPABASE_URL: rawUrl, VITE_SUPABASE_PUBLISHABLE_KEY: rawKey } =
  import.meta.env;

const isValidHttpUrl = (v) => {
  if (!v) return false;
  try {
    const parsed = new URL(v);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
};

const url = isValidHttpUrl(rawUrl) ? rawUrl : "";
const key = url && rawKey && rawKey.length > 20 ? rawKey : "";

export const db =
  url && key
    ? createClient(url, key, { auth: { detectSessionInUrl: false } })
    : null;

export const bucket = db?.storage.from("lesouk");

export const STORAGE_KEY = "lesouk_content_v1";

export const esc = (v) =>
  String(v ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

export const check = ({ data, error }) => {
  if (error) throw error;
  return data;
};

export const teams = {
  board: ["Executive Board (EB)", "Bureau exécutif (EB)"],
  officer: ["Local Officers (LOs)", "Responsables locaux (LOs)"],
  member: ["Assistants", "Assistants"],
};

export const colors = {
  scome: "#0c0c10",
  scoph: "#f58039",
  scora: "#bb2029",
  scorp: "#608f40",
};

export const codes = Object.keys(colors);

export const paths = (d = {}) =>
  [d.logo, d.partner, d.cover, ...(d.photos || []).map((p) => p.file)].filter(
    Boolean,
  );

const urls = new Map();

export const isSafeSrc = (src) =>
  typeof src === "string" &&
  (src.startsWith("data:image/") ||
    src.startsWith("https://") ||
    src.startsWith("http://") ||
    (src.startsWith("/") && !src.startsWith("//")));

export const image = (file, alt = "", cls = "") => {
  if (!file) return "";
  const resolved = urls.has(file) ? urls.get(file) : isSafeSrc(file) ? file : "";
  return resolved
    ? `<img class="${cls}" src="${esc(resolved)}" alt="${esc(alt)}" loading="lazy">`
    : "";
};

const normalizeRecord = (r, index = 0) => {
  const {
    id,
    kind,
    slug,
    published,
    featured,
    sort_order,
    committee,
    team,
    start_date,
    end_date,
    data,
    ...rest
  } = r;
  const payload =
    data && typeof data === "object" ? { ...data } : { ...rest };
  const resolvedSlug = slug || id || `${kind}-${index}`;
  return {
    id: id || `${kind}:${resolvedSlug}`,
    kind,
    slug: resolvedSlug,
    published: published !== undefined ? Boolean(published) : true,
    featured: Boolean(featured),
    sort_order: Number.isFinite(Number(sort_order)) ? Number(sort_order) : index,
    committee: committee || null,
    team: team || null,
    start_date: start_date || null,
    end_date: end_date || null,
    data: payload,
  };
};

const seedNormalized = () => seed.map((r, i) => normalizeRecord(r, i));

export function loadLocal() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedNormalized();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return seedNormalized();
    const validKinds = new Set(["site", "committee", "event", "person"]);
    const rows = parsed
      .filter((r) => r && validKinds.has(r.kind))
      .map((r, i) => normalizeRecord(r, i));
    if (!rows.some((r) => r.kind === "site")) {
      return seedNormalized();
    }
    return rows;
  } catch {
    return seedNormalized();
  }
}

export function saveLocal(rows) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(rows));
  } catch (err) {
    if (err?.name === "QuotaExceededError") {
      throw Error(
        "Browser storage is full. Remove or shrink some uploaded photos, or export a backup.",
      );
    }
    throw err;
  }
}

export function saveLocalRecord(kind, existing, row) {
  const rows = loadLocal();
  const id = existing?.id || `${kind}:${row.slug || crypto.randomUUID()}`;
  const record = normalizeRecord({
    ...existing,
    ...row,
    id,
    kind,
    slug: row.slug || existing?.slug || crypto.randomUUID(),
    published:
      row.published !== undefined
        ? Boolean(row.published)
        : existing?.published !== undefined
          ? Boolean(existing.published)
          : true,
    featured:
      row.featured !== undefined
        ? Boolean(row.featured)
        : Boolean(existing?.featured),
    sort_order:
      row.sort_order !== undefined
        ? Number(row.sort_order)
        : Number(existing?.sort_order ?? 0),
    data: row.data || existing?.data || {},
  });
  const idx = rows.findIndex(
    (x) =>
      x.id === existing?.id ||
      (x.kind === kind &&
        (kind === "site" || x.slug === (existing?.slug || record.slug))),
  );
  if (idx >= 0) {
    if (
      kind === "event" &&
      rows.some((x, i) => i !== idx && x.kind === "event" && x.slug === record.slug)
    ) {
      throw Error("An event with that slug already exists.");
    }
    rows[idx] = record;
  } else {
    if (
      kind === "event" &&
      rows.some((x) => x.kind === "event" && x.slug === record.slug)
    ) {
      throw Error("An event with that slug already exists.");
    }
    rows.push(record);
  }
  saveLocal(rows);
  return record;
}

export function deleteLocalRecord(id) {
  const rows = loadLocal();
  const target = rows.find((x) => x.id === id);
  if (!target || ["site", "committee"].includes(target.kind)) {
    throw Error("Protected record cannot be deleted.");
  }
  saveLocal(rows.filter((x) => x.id !== id));
}

export function resetLocal() {
  localStorage.removeItem(STORAGE_KEY);
  return seedNormalized();
}

export function exportLocal() {
  return JSON.stringify(loadLocal(), null, 2);
}

export function importLocal(jsonText) {
  const parsed = JSON.parse(jsonText);
  if (!Array.isArray(parsed)) throw Error("JSON file must contain an array.");
  const validKinds = new Set(["site", "committee", "event", "person"]);
  const cleaned = parsed
    .filter((r) => r && typeof r === "object" && validKinds.has(r.kind))
    .map((r, i) => normalizeRecord(r, i));
  if (!cleaned.some((r) => r.kind === "site")) {
    throw Error("Missing 'site' record in imported JSON.");
  }
  const hasCommittees = codes.every((c) =>
    cleaned.some((r) => r.kind === "committee" && r.slug === c),
  );
  if (!hasCommittees) {
    throw Error("Imported file must include all four committees (SCOME, SCOPH, SCORA, SCORP).");
  }
  saveLocal(cleaned);
  return cleaned;
}

export function getLocalStats() {
  const rows = loadLocal();
  const raw = localStorage.getItem(STORAGE_KEY) || "";
  const bytes = new Blob([raw]).size;
  const events = rows.filter((r) => r.kind === "event");
  const people = rows.filter((r) => r.kind === "person");
  const committees = rows.filter((r) => r.kind === "committee");
  const photoCount = [...events, ...committees].reduce(
    (sum, r) => sum + (r.data.photos?.length || 0),
    0,
  );
  return {
    events: events.length,
    publishedEvents: events.filter((r) => r.published).length,
    people: people.length,
    publishedPeople: people.filter((r) => r.published).length,
    committees: committees.length,
    photos: photoCount,
    hasEdits: Boolean(raw),
    sizeKB: Math.round((bytes / 1024) * 10) / 10,
  };
}

export async function records(kind, filters = {}, admin = false) {
  if (!db) {
    if (url || key) throw Error("Incomplete Supabase settings");
    let rows = loadLocal().filter((r) => r.kind === kind);
    if (!admin) rows = rows.filter((r) => r.published);
    for (const k of ["committee", "team", "slug", "featured"]) {
      if (filters[k]) {
        rows = rows.filter((r) =>
          k === "featured" ? Boolean(r.featured) : r[k] === filters[k],
        );
      }
    }
    if (filters.year) {
      const y = String(filters.year);
      rows = rows.filter((r) => (r.start_date || "").startsWith(y + "-"));
    }
    if (filters.search) {
      const term = filters.search.trim().toLowerCase();
      if (term) {
        rows = rows.filter(
          (r) =>
            (r.data.title || "").toLowerCase().includes(term) ||
            (r.data.title_fr || "").toLowerCase().includes(term) ||
            (r.data.summary || "").toLowerCase().includes(term) ||
            (r.data.summary_fr || "").toLowerCase().includes(term),
        );
      }
    }
    if (kind === "event") {
      rows.sort((a, b) => {
        const d = (b.start_date || "").localeCompare(a.start_date || "");
        if (d !== 0) return d;
        return a.sort_order - b.sort_order || String(a.id).localeCompare(String(b.id));
      });
    } else if (kind === "committee") {
      rows.sort((a, b) => codes.indexOf(a.slug) - codes.indexOf(b.slug));
    } else {
      rows.sort(
        (a, b) => a.sort_order - b.sort_order || String(a.id).localeCompare(String(b.id)),
      );
    }
    return rows;
  }

  let result = [];
  for (let i = 0; ; i += 100) {
    let q = db.from("entries").select("*").eq("kind", kind);
    if (!admin) q = q.eq("published", true);
    for (let k of ["committee", "team", "slug", "featured"])
      if (filters[k]) q = q.eq(k, filters[k]);
    if (filters.year) {
      let y = Number(filters.year);
      q = q.gte("start_date", y + "-01-01").lt("start_date", y + 1 + "-01-01");
    }
    if (filters.search) {
      const term = filters.search.replace(/[^\p{L}\p{N} -]/gu, "_").trim();
      q = q.or(`data->>title.ilike.*${term}*,data->>title_fr.ilike.*${term}*`);
    }
    if (kind === "event") q = q.order("start_date", { ascending: false });
    let batch = check(
      await q
        .order("sort_order")
        .order("id")
        .range(i, i + 99),
    );
    result.push(...batch);
    if (batch.length < 100) break;
  }
  let files = [...new Set(result.flatMap((r) => paths(r.data)))];
  for (let i = 0; i < files.length; i += 50)
    for (let x of check(
      await bucket.createSignedUrls(files.slice(i, i + 50), 3600),
    ))
      if (x.signedUrl) urls.set(x.path, x.signedUrl);
  return result;
}
