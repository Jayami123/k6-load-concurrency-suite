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

## Headline decision

The maintainer chose option 2: the practice section as written. The intro now reads "Across the four I found five bugs." The five bugs are the five bullets in the practice section; "Stock that held up" stays a positive control and is not counted as a bug. The class counts above are unchanged and remain the basis for any later headline.
