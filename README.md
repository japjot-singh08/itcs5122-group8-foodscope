# FoodScope Group 8 Question 2

Working dashboard alternatives for UNC Charlotte ITCS 5122. Lead: Japjot Singh.

- [Design A — Ranked Food Explorer](https://japjot-singh08.github.io/itcs5122-group8-foodscope/#design-a)
- [Design B — Comparative Compound Matrix](https://japjot-singh08.github.io/itcs5122-group8-foodscope/#design-b)

Free public GitHub Pages hosting. No visitor account, installation, subscription, or server is needed.

## December 1 final-demo update

The four-compound prototype now supports the complete supplied composition CSV: **30,265 source rows, 1,072 food descriptions, 802 original compound labels, and 765 searchable compound groups**. Search by name, original alias, or PubChem CID. All original records remain traceable in the inspector.

Design B begins with four comparison compounds and supports one to six selected columns. Selecting another compound adds its column; remove an existing column to replace it when the limit is reached. The focus compound controls sorting, while cell inspection preserves row order. Pins persist across food filters.

Color controls provide within-column normalization by default and an optional global range shared across selected columns. Ranges use all foods and include zero. Scale changes affect colors only; numeric values, sorting and summaries stay the same. **Units and weight basis are unconfirmed**, so a global scale compares source numbers, not validated concentrations or health benefits.

## Data handling

- Source: the user-supplied `merged_flavonoid_iso_pa.csv` course dataset.
- Combine whitespace/capitalization variants only when the PubChem CID also agrees. Blank-CID groups stay separate from identified groups. Keep distinct derivatives, conjugates, totals, and unresolved spellings separate.
- Preserve original food descriptions, aliases, and 1-based CSV data record numbers.
- Compute median, minimum or maximum per food–compound group; never sum amounts across joined records.
- Retain repeated records and reported zeros. Row counts are not independent study or sample counts.
- Preserve 118 blank values and distinguish blank-only pairs from absent pairs in the record inspector. Missing values do not enter numeric summaries and are not imputed.
- Retain and flag three negative source values for verification. Signed bars display them; no fabricated correction is applied.
- Preserve nonzero display precision for very small values.
- No source studies, original citations, units, detection-limit flags, or weight basis are invented. No health effects or dietary recommendations are inferred.

## Export and validation

Export the displayed food rows and selected compound columns as CSV, including summaries, ranges, counts, aliases, source record numbers and unit warnings. A CSV text panel and Copy CSV fallback support browsers that block downloads.

All 30,265 source records were independently checked against the original file; all 9,202 grouped pair summaries were independently recomputed. Browser checks covered name/CID search, new compound selection, preparation filters, empty results, all summary modes, adding/removing columns, the six-column guard, global scaling invariance, source records, zero/missing/blank-only distinctions, negative values, pinned comparisons, export contents, and phone layout.

AI assistance was used for implementation, data checks and documentation. This is a composition explorer; CTD disease/pathway data are not joined for Question 2.
