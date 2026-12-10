// Download Freddie Mac's PMMS history workbook into archive/ and record it in archive/sources.json.
//   node scripts/fetch.mjs        (no dependencies; Node 18+)
//
// Original producer: Freddie Mac, Primary Mortgage Market Survey (https://www.freddiemac.com/pmms). The workbook
// is the "Download Rates Since 1971" link on that page. It is required and checked for shape (an Excel file, not an
// error page). The PMMS page and the Terms and Conditions page are archived as plain-text extracts (scripts, styles
// and tags removed, so no page tokens are kept) for provenance and kept from the archive if the request fails.
// One download of one file per run, weekly, with the house User-Agent.
import { writeFileSync, readFileSync, existsSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const ARCHIVE = join(ROOT, "archive");
const UA = "datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)";
const BASE = "https://www.freddiemac.com";
const sha = (b) => createHash("sha256").update(b).digest("hex");
const retrieved = new Date().toISOString().slice(0, 10);
mkdirSync(ARCHIVE, { recursive: true });
const srcPath = join(ARCHIVE, "sources.json");
const previous = existsSync(srcPath) ? JSON.parse(readFileSync(srcPath, "utf8")) : [];
const get = async (url, tries = 3) => {
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": UA }, redirect: "follow", signal: AbortSignal.timeout(120000) });
      if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
      return Buffer.from(await res.arrayBuffer());
    } catch (e) {
      if (i >= tries) throw e;
      await new Promise((r) => setTimeout(r, 3000 * i));
    }
  }
};
const entities = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#039;": "'", "&#39;": "'", "&nbsp;": " ", "&rsquo;": "’", "&lsquo;": "‘", "&ldquo;": "“", "&rdquo;": "”", "&reg;": "®" };
const toText = (html) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&[#\w]+;/g, (m) => entities[m] ?? m).replace(/\s+/g, " ").trim();
// [url path, local name, required, check]
const FILES = [
  ["/pmms/docs/historicalweeklydata.xlsx", "historicalweeklydata.xlsx", true, (b) => {
    if (b.length < 100000) throw new Error(`workbook only ${b.length} bytes`);
    if (b[0] !== 0x50 || b[1] !== 0x4b) throw new Error("not an Excel (zip) file");
  }],
  ["/pmms", "pmms-page.txt", false, (b) => { if (!/Primary Mortgage Market Survey/.test(b.toString("utf8"))) throw new Error("PMMS page text not found"); }, true],
  ["/terms", "terms-page.txt", false, (b) => { if (!/Copyrights and Intellectual Property/.test(b.toString("utf8"))) throw new Error("terms text not found"); }, true],
];
const out = [], pending = [];
for (const [path, name, required, check, asText] of FILES) {
  const url = BASE + path;
  try {
    let body = await get(url);
    check(body.toString("latin1").length ? (asText ? Buffer.from(toText(body.toString("utf8"))) : body) : body);
    if (asText) body = Buffer.from(toText(body.toString("utf8")) + "\n");
    const old = previous.find((p) => p.file === name);
    const same = old && old.sha256 === sha(body);
    pending.push([join(ARCHIVE, name), body]);
    out.push({ url, file: name, retrieved: same ? old.retrieved : retrieved, bytes: body.length, sha256: sha(body) });
    console.log(`${name}: ${body.length} bytes${same ? " (unchanged)" : ""}`);
  } catch (e) {
    if (required) { console.error(`FAILED: ${e.message}`); process.exit(1); }
    const old = previous.find((p) => p.file === name);
    console.warn(`${name}: ${e.message}; keeping archived copy`);
    if (old) out.push(old);
  }
}
for (const [p, b] of pending) writeFileSync(p, b);
writeFileSync(srcPath, JSON.stringify(out, null, 2) + "\n");
