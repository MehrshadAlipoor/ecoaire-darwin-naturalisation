# Darwin's naturalisation hypothesis in freshwater fish: one hypothesis, three studies

**Live app: https://mehrshadalipoor.github.io/ecoaire-darwin-naturalisation/**

An interactive comparison of how three freshwater fish studies interpret, operationalise and test **Darwin's naturalisation hypothesis (DNH)** from the [Hi Knowledge](https://hi-knowledge.org/invasion-biology/) invasion biology hypothesis network. It uses the H-O-C-E framework (Hypothesis, Operationalization, Context, Evidence) and links every entry to the section, figure or table of the paper it comes from.

> **DNH:** "Low phylogenetic similarity between non-native species and the recipient community increases invasion success" ([Yannelli et al., Hi Knowledge hypothesis description](https://doi.org/10.3897/arphapreprints.e140550)). Darwin also argued the opposite (pre-adaptation: close relatives share useful tolerances), so the same variable is predicted to act in opposite directions. This is known as Darwin's naturalisation conundrum.

## What you can do in the app

| View | What it shows |
|---|---|
| **1 · Compare H-O-C-E** | A 4 × 3 matrix (dimensions × studies). Click a cell for details: summary, variables, design, caveats and, where one is given, a short verbatim quote. Every cell names its source. Switches filter dimensions and studies. |
| **2 · Explain the differences** | Seven differences, each classified as **meaning**, **measurement** or **context** with a stated rule. Click one to highlight the cells it refers to in the matrix. |
| **3 · Weigh the evidence** | For each study, whether success rises or falls with distance (schematic), the verdict, its source, causal strength and caveats, plus a synthesis. |
| **About & sources** | Definitions, full references, licences and links to the extracted data. |

Views are linkable: `#compare`, `#differences`, `#evidence`, `#about`.

## Screenshots

| | |
|---|---|
| ![Overview](docs/screenshots/1-overview.png) | ![Compare matrix with an expanded cell](docs/screenshots/2-compare.png) |
| ![Differences classified as meaning, measurement or context](docs/screenshots/3-differences.png) | ![Evidence view](docs/screenshots/4-evidence.png) |

## The three publications

| | Study | System and scale | Verdict on DNH |
|---|---|---|---|
| A | Xu M, Li S, Liu C, et al. (2024). Global freshwater fish invasion linked to the presence of closely related species. *Nature Communications* 15, 1411. [doi:10.1038/s41467-024-45736-8](https://doi.org/10.1038/s41467-024-45736-8) · [full text](https://pmc.ncbi.nlm.nih.gov/articles/PMC10869807/) | 3,008 river basins, global | Contradicts (supports pre-adaptation) |
| B | Xu M, Li S, Dick JTA, et al. (2022). Exotic fishes that are phylogenetically close but functionally distant to native fishes are more likely to establish. *Global Change Biology* 28, 5683-5694. [doi:10.1111/gcb.16360](https://doi.org/10.1111/gcb.16360) · [full text](https://pmc.ncbi.nlm.nih.gov/articles/PMC9543100/) | 965 introductions, 673 Swedish lakes | Mixed: against DNH phylogenetically, in line with it functionally |
| C | Zhang W, Xu M, Fan S, et al. (2026). Dark diversity framework reconciles Darwin's naturalization conundrum for freshwater fish invasions. *PNAS* 123, e2604929123. [doi:10.1073/pnas.2604929123](https://doi.org/10.1073/pnas.2604929123) · [full text](https://pmc.ncbi.nlm.nih.gov/articles/PMC13273314/) | 748 introductions, 516 Swedish lakes | Conditional on species-pool size and completeness |

## Link to the Hi Knowledge expert sheet

The [expert-annotated sheet for DNH](https://v2020.hi-knowledge.org/invasion-biology/excel/Hi-K_Darwins_naturalisation.xlsx) covers 57 studies from 1996 to 2014: 24 supported, 4 undecided and 29 questioned. Four of them include freshwater fish, and they disagree too: Ricciardi & Atkinson 2004 (supported), Ricciardi & Mottiar 2006 and Allen et al. 2013 (questioned), Strecker & Olden 2014 (undecided). The three studies here are from 2022 to 2026, so they extend the sheet. On its scale I would label A *questioned* and B and C *undecided*; this is my mapping, not an expert label. The sheet has separate columns for "measure of species relationship" and "measure of invasion success", the same two places where the three studies differ most.

## Extracted material

- [`data/hoce.json`](data/hoce.json): the full extraction. For each study and dimension: a summary, a short verbatim quote where useful, variables, design, the source location (section, figure or table), caveats and the verdict. It also holds the classified differences and the references. The app renders only this file.
- [`data/hoce.csv`](data/hoce.csv): the same H-O-C-E table flattened to one row per study and dimension. Regenerate with `python scripts/json_to_csv.py`.

## Method (one page)

1. **Hypothesis.** I chose DNH because it has a built-in rival (pre-adaptation) that predicts the opposite sign for the same variable. That makes the difference between "measured differently" and "means something different" visible. I used the revised Hi Knowledge definition as the reference wording.
2. **Selecting studies.** Candidate papers came from a web search for freshwater studies that test DNH directly and have a free full text. The three selected study the same taxon (freshwater fish) and use the same core metric (phylogenetic distance) but differ in the outcome they measure, the kind of similarity and the reference community. Holding the taxon constant keeps the comparison about interpretation rather than biology. They also reach three different verdicts.
3. **Extraction.** I extracted the 12 cells from the paper PDFs and checked every quote, number and source location against the source text. The fields are:
   - **H:** how the paper states the hypothesis and its rival.
   - **O:** response variable, predictors, controls, models and design.
   - **C:** system, scale, taxa and data source.
   - **E:** direction of the result, where it is reported, the authors' own caveats.
   
   Every field records where in the paper it comes from. Quotes are kept short.
4. **Classifying differences.** Each difference between studies is labelled with a fixed rule:
   - *Meaning:* the studies would not agree on which result falsifies the claim.
   - *Measurement:* same claim, different variables or metrics.
   - *Context:* same claim and metric, different system, scale or data.
5. **Weighing evidence.** The verdict label summarises the authors' own conclusion. Separately I note the causal strength of each design: all three are observational, and B and C record failed introductions, which A cannot. B and C use the same Swedish dataset, and all three papers share authors, so they are not independent.
6. **Limitations.**
   - Three studies from one taxon, and partly one research group.
   - Source locations give the journal page for A and C. For B they give the section and figure only, because it was read as the PMC version, which has no journal page numbers.
   - None of the three studies has an expert label, because the Hi Knowledge sheet ends in 2014 (see below).

## Run locally

The app is static HTML, CSS and JavaScript with no build step and no dependencies. It loads `data/hoce.json` with `fetch`, so serve the folder rather than opening the file directly:

```bash
python -m http.server 8000
# then open http://localhost:8000
```

Structure: `index.html` (layout), `assets/style.css`, `assets/app.js` (rendering, filters, routing), `data/` (extracted material), `scripts/` (CSV export), `docs/screenshots/`.

## Use of AI tools

I used AI tools, mainly Claude (Anthropic), for development and faster implementation.

## Licences

Code: MIT. The extracted summaries and short quotes come from the three open-access articles (licences as listed on each article page: A and B are CC BY 4.0, C is CC BY-NC-ND 4.0). Please cite the original articles.
