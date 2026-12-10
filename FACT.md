# Fact check: us-mortgage-rates

Claims to check: the README lede and "What stands out", the coverage counts, the `description`, the two `views` (titles, descriptions, chart labels), the "Data" column dates, the Caveats about the 2022 method change (archived `archive/pmms-page.txt`), and the quoted terms against `archive/pmms-page.txt`, `archive/terms-page.txt` and the workbook's last cell.

Recompute every number from the CSV (Node 18+, no dependencies):

```sh
node scripts/recompute.mjs
node scripts/headline.mjs --check
```

Rebuild from the archive: `node scripts/build.mjs --no-fetch` (must leave `data/` unchanged: `git diff --stat data/`).

Independent cross-checks from the workbook (not via our reader): open `archive/historicalweeklydata.xlsx`; the first data row is 1971-04-02 with 7.33; the peak 30-year value is 18.63 on 1981-10-09 (points 2.2); the minimum is 2.65 on 2021-01-07; the last row is 2026-12-03 with 30-year 7.21 and 15-year 6.5. The live page https://www.freddiemac.com/pmms shows the latest week. Weeks under 3%: 55, 2020-07-16 to 2021-11-10.

Claims not in the data: the method-change dates and product history (archived PMMS page FAQ: 1-year ARM added 1984 and dropped 2016, 15-year added 1991, 5/1 ARM added January 2005, ARM and points dropped November 2022, LPA data from 17 November 2022); the borrower profile (good or excellent credit, 20% down); the quoted terms.
