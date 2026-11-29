# Bug count basis for the README headline

This note records the verified counts behind the README intro. It is for the maintainer to choose the headline. It does not change the README.

## Method

`docs/findings.json` at this commit has 24 rows. Each row is classified by the exact text of its `label` field. Counts are row counts, computed by reading the file; no severity or upstream field is used, because those fields are not a clean enumeration.

| Class (by `label`)                                                                                                                                     | Rows |
| ------------------------------------------------------------------------------------------------------------------------------------------------------ | ---: |
| Exact `PRODUCT BUG`                                                                                                                                    |   11 |
| Owner-label or root-cause variant of `PRODUCT BUG` (`PRODUCT BUG (owner label, O6)`, `PRODUCT BUG (owner label)`, `PRODUCT BUG, suspected root cause`) |    7 |
| Labelled suspected (`PRODUCT BUG (SUSPECTED)`, `suspected (D40)`, `suspected`)                                                                         |    5 |
| Other (`finding`)                                                                                                                                      |    1 |
| Total                                                                                                                                                  |   24 |

Some rows are held private for disclosure. They are counted in the classes above and are not listed here.

## What the README says now

The intro line reads "6 bugs confirmed in repeat runs". None of the classes above is 6, and no repeat-run ledger in this repository was found that would support a count of confirmed bugs.

The practice section lists five bug bullets and one positive control ("Stock that held up").
