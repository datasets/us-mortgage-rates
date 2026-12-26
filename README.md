The average 30-year fixed US mortgage rate peaked at 18.6% in October 1981 and fell to a record low of 2.65% in January 2021. This is Freddie Mac's Primary Mortgage Market Survey (PMMS): the national average rate every week since April 1971, for the 30-year fixed, the 15-year fixed (from 1991) and the 5/1 adjustable-rate mortgage (2005 to 2022), with the fees and points paid (to 2022). The 30-year rate is about 7% now.

## What stands out

- **A seven-fold swing.** The 30-year rate was 18.6% in October 1981 and 2.65% in January 2021. It was above 15% in 95 weeks between March 1980 and October 1982, and 1981 averaged 16.6%.
- **Under 3% for 55 weeks, all of them between July 2020 and November 2021.** It had never been below 3% before July 2020, and first dropped below 4% in October 2011.
- **From 2.65% to 7.8% in under three years.** The rate rose 5.1 points between January 2021 and October 2023. In 2022 it went from 3.2% in January to 7.1% in October. Over any 52 weeks, the biggest rises were 5.9 points (April 1979 to April 1980), 5.1 (September 1980 to September 1981) and 4.1 (November 2021 to November 2022).
- **Today's rate is the middle of the series.** About half of the 2,900 weeks since 1971 had a higher 30-year rate than now; the average over all of them is 7.7%.
- **The 15-year rate runs about 0.6 points below the 30-year**, on average since 1991.
- **Points were once a big cost.** Borrowers paid about 2.2 points on a 30-year loan in the 1980s and about 0.6 in the 2010s.
- **The 5/1 ARM was cheaper than the 30-year fixed in 94% of the weeks it was surveyed** (879 of 932).

## Stories from this data

- [Will we ever see a 3% mortgage again?](https://datahub.io/blog/the-1600-mortgage): Millions of Americans are still paying one off. Here is what it took to get rates that low, what it would take to do it again, and where the last ones are hiding.

## Data

One CSV, `data/mortgage-rates-weekly.csv`, one row per week. Values are Freddie Mac's, rounded only to remove spreadsheet noise (for example 0.0799999 becomes 0.08); the column names are new.

- `date`: the week, as Freddie Mac dates it. Weekly from 1971-04-02; mostly Fridays until 2003, Thursdays since (Wednesday when a US holiday falls on the Thursday), with a few other days.
- `rate_30y_fixed`: the 30-year fixed-rate mortgage, percent. Every week.
- `points_30y_fixed`: average fees and points, percent of the loan. 1971-05-28 to 2022-11-10.
- `rate_15y_fixed`, `points_15y_fixed`: the 15-year fixed. The rate runs from 1991-08-30 to now; the points to 2022-11-10.
- `rate_5_1_arm`, `points_5_1_arm`, `margin_5_1_arm`: the 5/1 hybrid ARM (fixed for five years, then adjusting yearly): initial rate, points and the margin over the Treasury index. 2005-01-06 to 2022-11-10.
- `spread_30y_fixed_vs_5_1_arm`: the 30-year rate minus the ARM rate, percentage points, as Freddie Mac lists it. 2016-01-07 to 2022-11-10.

A blank means the series did not exist that week, was discontinued, or (24 weeks of 30-year points in 1971) was not reported. The 30-year rate has no gaps.

## Caveats

- **The method changed on 17 November 2022.** Until then Freddie Mac surveyed lenders for their most popular first-lien prime conventional conforming home purchase loans with 80% loan-to-value. Since then the rate comes from loan applications submitted through its Loan Product Advisor, for conventional, single-family, conforming purchase loans, and each week covers applications from Thursday to Wednesday. The two halves are not exactly the same measurement. In the same change it stopped publishing the adjustable rates and the fees and points. Freddie Mac's reasons: ARMs indexed to benchmarks other than Treasury yields have become more common while its borrower profile is dominated by fixed-rate loans, and fees and points "are not always required to be provided by lenders".
- **It is a national average for a strong borrower, not a quote.** Freddie Mac describes its borrower profile as "good/excellent credit, 20% loans, home purchase loans on owner occupied 1-unit single-family properties", with conforming loan limits set by the FHFA. Your rate depends on credit, deposit, loan size, state and lender. The file has no regional or lender detail.
- **Freddie Mac dates by publication.** Since November 2022 a week's rate is the average of the applications from the Thursday before to the Wednesday (see the PMMS page). Of the 2,907 gaps between weeks, 2,819 are 7 days; the rest are 5, 6, 8 or 9 days. The first year has only 40 weeks (from April 1971). Weeks are dated mostly Fridays until 2003 (with some Thursdays and Wednesdays) and Thursdays since 2004 (with a few Wednesdays), and two are Saturdays.
- **Precision.** Most rates have two decimals; 21 weeks in 1980 have three (such as 12.575), kept as published. The ARM margin is an average and has more digits in some years.
- **Not an official Freddie Mac product.** This is a tidy copy; the original workbook is archived in `archive/`.

## Source and licence

Freddie Mac, [Primary Mortgage Market Survey](https://www.freddiemac.com/pmms) (PMMS), the workbook "Download Rates Since 1971" (`historicalweeklydata.xlsx`, sheet "Full History"), refreshed every week. The workbook, a text copy of the PMMS page and the Terms and Conditions page are archived in `archive/` with `PROVENANCE.md`.

Please cite: Freddie Mac, Primary Mortgage Market Survey (PMMS), freddiemac.com/pmms, accessed 18 December 2026. PMMS is a registered trademark of Freddie Mac.

Freddie Mac has no open licence. The terms are semi-closed, and this is what they say. The notice in the workbook itself (its last cell) reads:

> Information from this document may be used with proper attribution. Alteration of this document is strictly prohibited.

The PMMS page has the same notice with one more phrase: "Information from this document may be used with proper attribution. Alteration of this document or its content is strictly prohibited." The workbook adds: "Although Freddie Mac attempts to provide reliable, useful information in this document Freddie Mac does not guarantee that the information is accurate, current or suitable for any particular purpose. Estimates contained in this document are those of Freddie Mac currently and are subject to change without notice." and "© 2026 by Freddie Mac."

The Freddie Mac website [Terms and Conditions](https://www.freddiemac.com/terms) are general to the whole site and say:

> Content on Freddie Mac Websites may be downloaded for internal business purposes or your own personal use, but no portion of a Freddie Mac Website may be published, sold, republished, printed, copied, retransmitted, reposted, or displayed on a web site or in other communication materials without Freddie Mac's prior written consent, unless otherwise noted. You may not use any automated means (including bots, scrapers, spiders, crawlers, scripts, or other programmatic tools) to access, extract, copy, monitor, or collect any Content from a Freddie Mac Website, to bypass or evade any access controls or other protective measures, or to compile, index, cache, archive, mirror, or otherwise aggregate such Content for any purpose, except to the extent expressly authorized in writing by Freddie Mac.

They also say, for data on Freddie Mac sites, that "Data is provided for internal business purposes or your own personal use only", that you may not redistribute or commercially exploit it "absent express written license" and that "Freddie Mac may impose additional dataset-specific terms". DataHub's reading: the PMMS workbook is published for download with its own notice, which permits use with attribution and is the "otherwise noted" the general terms refer to; we publish the figures unchanged (reformatted into CSV, with new column names), credit Freddie Mac and link to the source. The weekly refresh downloads that workbook and rechecks the PMMS and terms pages. If you need terms beyond attribution, such as commercial redistribution, ask Freddie Mac. The notice and terms are quoted from the PMMS page retrieved on 2026-12-18 and the terms page retrieved on 2026-12-10; the full text is in `archive/terms-page.txt`.

## Upkeep

Updated weekly: Freddie Mac publishes on Thursdays at noon Eastern, and a GitHub Actions job downloads the workbook on Thursday evenings (UTC). It rebuilds the CSV and, if the data passes a check (file present, rows present, nothing shrunk, same columns, no lost weeks), commits it straight to the main branch. If a headline figure quoted on this page or in the charts moves (the peak and low, the latest rate rounded to the nearest percent), the job also opens an issue so the text can be updated. The job fails, and publishes nothing, if the download is broken, the columns change or a check fails.
