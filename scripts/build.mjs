// Build data/mortgage-rates-weekly.csv from the archived Freddie Mac PMMS workbook. Fetches first unless --no-fetch.
//   node scripts/build.mjs [--no-fetch]      (no dependencies; Node 18+)
//
// The workbook (archive/historicalweeklydata.xlsx, sheet "Full History") has one row per week from 1971-04-02 and
// the columns Week, 30 yr FRM, 30 yr fees & points, 15 yr FRM, 15 yr fees & points, 5/1 ARM, 5/1 ARM fees & points,
// 5/1 ARM margin, 30 yr FRM / 5/1 ARM spread. This reads the .xlsx directly (zip + XML, no library) and writes the
// values as Freddie Mac has them, rounded to 6 decimals only to drop spreadsheet float noise (the sheet stores a few as
// 0.0799999999999999 or 2.747148021978022; six 1980 rates have three decimals, such as 12.575, and are kept).
// The build stops, and writes nothing, if a check fails.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { inflateRawSync } from "node:zlib";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
// The latest week must be at least this recent (guards against a stale or truncated source).
const MIN_LAST_DATE = "2026-11-01";
const MIN_ROWS = 2900;

if (!process.argv.includes("--no-fetch")) execFileSync("node", [join(ROOT, "scripts/fetch.mjs")], { stdio: "inherit" });
const fail = (m) => { console.error("BUILD CHECK FAILED: " + m); process.exit(1); };

// Minimal zip reader: central directory, deflate or stored entries.
const unzip = (buf) => {
  let e = buf.length - 22;
  while (e >= 0 && buf.readUInt32LE(e) !== 0x06054b50) e--;
  if (e < 0) fail("not a zip file");
  const n = buf.readUInt16LE(e + 10);
  let p = buf.readUInt32LE(e + 16);
  const files = new Map();
  for (let i = 0; i < n; i++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) fail("bad zip directory");
    const method = buf.readUInt16LE(p + 10), csize = buf.readUInt32LE(p + 20);
    const nlen = buf.readUInt16LE(p + 28), xlen = buf.readUInt16LE(p + 30), clen = buf.readUInt16LE(p + 32);
    const off = buf.readUInt32LE(p + 42), name = buf.toString("utf8", p + 46, p + 46 + nlen);
    const ds = off + 30 + buf.readUInt16LE(off + 26) + buf.readUInt16LE(off + 28);
    const raw = buf.subarray(ds, ds + csize);
    files.set(name, method === 8 ? inflateRawSync(raw) : raw);
    p += 46 + nlen + xlen + clen;
  }
  return files;
};
const unxml = (s) => s.replace(/&(amp|lt|gt|quot|apos|#\d+);/g, (m, k) => ({ amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" })[k] ?? String.fromCharCode(Number(k.slice(1))));

const zip = unzip(readFileSync(join(ROOT, "archive/historicalweeklydata.xlsx")));
const wb = zip.get("xl/workbook.xml")?.toString("utf8") ?? fail("no workbook.xml");
if (!/<sheet [^>]*name="Full History"/.test(wb)) fail("sheet 'Full History' not found");
const sheet = zip.get("xl/worksheets/sheet1.xml")?.toString("utf8") ?? fail("no sheet1.xml");
const sst = [...(zip.get("xl/sharedStrings.xml")?.toString("utf8") ?? "").matchAll(/<si>([\s\S]*?)<\/si>/g)]
  .map((m) => unxml([...m[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((t) => t[1]).join("")));
const cells = new Map(); // "A8" -> value (number, or string for shared strings)
for (const m of sheet.matchAll(/<c r="([A-Z]+)(\d+)"([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
  const v = m[4]?.match(/<v>([\s\S]*?)<\/v>/)?.[1];
  if (v === undefined) continue;
  cells.set(m[1] + m[2], /t="s"/.test(m[3]) ? sst[Number(v)] : /t="(str|inlineStr|b|e)"/.test(m[3]) ? unxml(v) : Number(v));
}

// Header shape: rows 5-7 say what the nine columns are.
const head = (r) => "ABCDEFGHI".split("").map((c) => cells.get(c + r) ?? "").join("|");
if (head(7) !== "Week|FRM|points|FRM|points|ARM|points|margin|spread") fail("row 7 header changed: " + head(7));
if (head(6) !== "|30 yr|fees &|15 yr|fees &|5/1|fees &|5/1 ARM|5/1 ARM") fail("row 6 header changed: " + head(6));

const iso = (serial) => new Date(Date.UTC(1899, 11, 30) + serial * 86400000).toISOString().slice(0, 10);
const COLS = [
  ["date", null], ["rate_30y_fixed", "B"], ["points_30y_fixed", "C"], ["rate_15y_fixed", "D"], ["points_15y_fixed", "E"],
  ["rate_5_1_arm", "F"], ["points_5_1_arm", "G"], ["margin_5_1_arm", "H"], ["spread_30y_fixed_vs_5_1_arm", "I"],
];
const maxRow = Math.max(...[...cells.keys()].map((k) => Number(k.replace(/\D/g, ""))));
const rows = [];
for (let r = 8; r <= maxRow; r++) {
  const a = cells.get("A" + r);
  if (typeof a !== "number") continue; // the disclaimer text and blank rows
  if (!Number.isInteger(a)) fail(`row ${r}: week is not a whole day (${a})`);
  const out = { date: iso(a) };
  for (const [name, col] of COLS.slice(1)) {
    const v = cells.get(col + r);
    if (v === undefined || (typeof v === "string" && v.trim() === "")) { out[name] = ""; continue; }
    if (typeof v !== "number" || !Number.isFinite(v)) fail(`row ${r} ${name}: not a number (${JSON.stringify(v)})`);
    out[name] = String(Math.round(v * 1e6) / 1e6);
  }
  rows.push(out);
}

// Checks
if (rows.length < MIN_ROWS) fail(`only ${rows.length} weeks`);
if (rows[0].date !== "1971-04-02") fail(`first week is ${rows[0].date}, not 1971-04-02`);
const last = rows.at(-1).date;
if (last < MIN_LAST_DATE) fail(`latest week ${last} is older than ${MIN_LAST_DATE}`);
const day = (d) => Date.parse(d + "T00:00:00Z") / 86400000;
for (let i = 1; i < rows.length; i++) {
  const gap = day(rows[i].date) - day(rows[i - 1].date);
  if (gap < 4 || gap > 10) fail(`gap of ${gap} days before ${rows[i].date}`);
}
for (const r of rows) {
  if (r.rate_30y_fixed === "") fail(`no 30-year rate on ${r.date}`);
  for (const k of ["rate_30y_fixed", "rate_15y_fixed", "rate_5_1_arm"]) if (r[k] !== "" && (Number(r[k]) < 1 || Number(r[k]) > 25)) fail(`${k} ${r[k]} out of range on ${r.date}`);
  for (const k of ["points_30y_fixed", "points_15y_fixed", "points_5_1_arm"]) if (r[k] !== "" && (Number(r[k]) < 0 || Number(r[k]) > 5)) fail(`${k} ${r[k]} out of range on ${r.date}`);
  if (r.rate_5_1_arm !== "" && r.spread_30y_fixed_vs_5_1_arm !== "" && Math.abs(Number(r.rate_30y_fixed) - Number(r.rate_5_1_arm) - Number(r.spread_30y_fixed_vs_5_1_arm)) > 0.011) fail(`spread is not 30-year minus ARM on ${r.date}`);
}
const first = (k) => rows.find((r) => r[k] !== "")?.date;
const lastOf = (k) => rows.findLast((r) => r[k] !== "")?.date;
if (first("rate_15y_fixed") !== "1991-08-30") fail("15-year series no longer starts 1991-08-30: " + first("rate_15y_fixed"));
if (first("rate_5_1_arm") !== "2005-01-06") fail("5/1 ARM no longer starts 2005-01-06: " + first("rate_5_1_arm"));
if (rows.at(-1).rate_15y_fixed === "") fail("no 15-year rate in the latest week");

mkdirSync(join(ROOT, "data"), { recursive: true });
writeFileSync(join(ROOT, "data/mortgage-rates-weekly.csv"), [COLS.map((c) => c[0]).join(","), ...rows.map((r) => COLS.map(([n]) => r[n]).join(","))].join("\n") + "\n");
console.log(`mortgage-rates-weekly.csv: ${rows.length} weeks, ${rows[0].date} to ${last}; 15-year from ${first("rate_15y_fixed")}; 5/1 ARM ${first("rate_5_1_arm")} to ${lastOf("rate_5_1_arm")}; points to ${lastOf("points_30y_fixed")}`);
