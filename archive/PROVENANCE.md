# Provenance

Retrieved 2026-12-10 by `scripts/fetch.mjs`. No key or login. Every request sends `User-Agent: datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)`. The terms were read before the build (see Licence).

## What was fetched

All from the original producer, Freddie Mac (https://www.freddiemac.com), not FRED or any republisher.

| File here | Source | Notes |
|---|---|---|
| `historicalweeklydata.xlsx` | https://www.freddiemac.com/pmms/docs/historicalweeklydata.xlsx (the "Download Rates Since 1971" link on the PMMS page) | One sheet, "Full History": 2,906 weekly rows from 1971-04-02 to 2026-12-03 (9 columns) and Freddie Mac's disclaimer in the last cell. 218,895 bytes. |
| `pmms-page.txt` | https://www.freddiemac.com/pmms | Text extract of the PMMS page (scripts, styles and tags removed; the raw HTML carries a page CSRF token, so it is not kept). Holds the FAQ on method changes, the footer notice and the latest rates. |
| `terms-page.txt` | https://www.freddiemac.com/terms | Text extract of the website Terms and Conditions (the "Terms of Use" footer link). |

`sources.json` records each URL, size, sha256 and retrieval date. Only the workbook is required in a refresh job; if a page request fails the archived text is kept.

## What the build does

`scripts/build.mjs` reads the workbook directly (a zip of XML; no library), checks the header rows (row 6 and 7 label the nine columns), takes every row whose first cell is a date, and writes `data/mortgage-rates-weekly.csv` with new column names. Values are Freddie Mac's, rounded to six decimals only to drop float noise (0.0799999999999999 becomes 0.08); 21 rates in 1980 have three decimals (12.575) and are kept. Blank or whitespace-only cells (the sheet has a few " ") become blank.

Checks (the build stops if any fails): header rows as expected; at least 2,900 weeks; first week 1971-04-02; latest week on or after 2026-11-01; every gap between weeks 4 to 10 days; a 30-year rate in every week; rates between 1 and 25 and points between 0 and 5; the spread column equals the 30-year rate minus the ARM rate (to rounding); the 15-year series starts 1991-08-30 and the 5/1 ARM 2005-01-06; a 15-year rate in the latest week.

Independent cross-check, 2026-12-10: all 2,906 rows and every number compared with openpyxl reading the same workbook; largest difference 5e-7 (the rounding above).

## Licence

Quoted in full in the README (Source and licence). The workbook (last cell) says: "Information from this document may be used with proper attribution. Alteration of this document is strictly prohibited." The PMMS page says the same with "or its content" after "document". The website Terms and Conditions (`terms-page.txt`, section "Unauthorized Access, Copying or Downloading" and "Data Use") say content may be downloaded for internal business or personal use, may not be republished without prior written consent "unless otherwise noted", and may not be accessed by automated means "except to the extent expressly authorized in writing by Freddie Mac". They are not an open licence. Recorded as semi-closed terms under the 4 Dec 2026 decision to publish semi-closed sources and publish what the terms allow: the workbook's own notice (use with attribution) is the specific term; the figures are published unaltered, credited and linked; the refresh makes one download of that one file a week.
