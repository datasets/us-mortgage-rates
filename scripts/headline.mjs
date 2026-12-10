// Print the headline numbers the README and views quote, as JSON, rounded the way they are quoted.
//   node scripts/headline.mjs            print
//   node scripts/headline.mjs --check    exit 1 if they differ from scripts/headline.json (the quoted values)
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const R = readFileSync(join(ROOT, "data/mortgage-rates-weekly.csv"), "utf8").trim().split("\n").slice(1).map((l) => l.split(",")).map((c) => ({ date: c[0], r30: Number(c[1]), r15: c[3] === "" ? null : Number(c[3]) }));
const last = R.at(-1);
const pk = R.reduce((a, r) => (r.r30 > a.r30 ? r : a)), lo = R.reduce((a, r) => (r.r30 < a.r30 ? r : a));
const since = R.filter((r) => r.date >= "2022-01-01"), pk2 = since.reduce((a, r) => (r.r30 > a.r30 ? r : a));
const low15 = R.filter((r) => r.date >= "2019-01-01" && r.r15 !== null).reduce((a, r) => (r.r15 < a.r15 ? r : a));
const h = {
  peakRate: pk.r30, peakDate: pk.date, lowRate: lo.r30, lowDate: lo.date,
  peakToLowRatio: Math.round(pk.r30 / lo.r30),
  weeksUnder3: R.filter((r) => r.r30 < 3).length,
  recentPeakRate: pk2.r30, recentPeakDate: pk2.date, recentPeak15: R.find((r) => r.date === pk2.date).r15,
  low15Rate: low15.r15,
  latest30Rounded: Math.round(last.r30), latest15RoundedHalf: Math.round(last.r15 * 2) / 2,
  percentOfWeeksAboveLatestRoundedTo10: Math.round((100 * R.filter((r) => r.r30 > last.r30).length) / R.length / 10) * 10,
  firstRate: R[0].r30,
};
if (process.argv.includes("--check")) {
  const want = JSON.parse(readFileSync(join(ROOT, "scripts/headline.json"), "utf8"));
  const moved = Object.keys(h).filter((k) => h[k] !== want[k]).map((k) => `${k}: quoted ${want[k]}, data ${h[k]}`);
  if (moved.length) { console.log(moved.join("\n")); process.exit(1); }
  console.log("Headline numbers unchanged");
} else console.log(JSON.stringify(h, null, 2));
