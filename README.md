# Darwin's naturalisation hypothesis in freshwater fish: one hypothesis, three studies

**Live app: https://mehrshadalipoor.github.io/ecoaire-darwin-naturalisation/** · [![checks](https://github.com/MehrshadAlipoor/ecoaire-darwin-naturalisation/actions/workflows/check.yml/badge.svg)](https://github.com/MehrshadAlipoor/ecoaire-darwin-naturalisation/actions/workflows/check.yml)

[![The app's start view](docs/screenshots/1-overview.png)](https://mehrshadalipoor.github.io/ecoaire-darwin-naturalisation/)

Three places to start:
- [Why "similar" means two things in study B](https://mehrshadalipoor.github.io/ecoaire-darwin-naturalisation/#compare/d2)
- [How study A measures invasion success](https://mehrshadalipoor.github.io/ecoaire-darwin-naturalisation/#compare/A-O)
- [The reported estimates, study by study](https://mehrshadalipoor.github.io/ecoaire-darwin-naturalisation/#evidence)

An interactive comparison of how three freshwater fish studies interpret, operationalise and test **Darwin's naturalisation hypothesis (DNH)** from the [Hi Knowledge](https://hi-knowledge.org/invasion-biology/) invasion biology hypothesis network. It uses the H-O-C-E framework (Hypothesis, Operationalization, Context, Evidence) and links every entry to the section, figure or table of the paper it comes from.

It also tests whether low-cost AI models can do the same reading. They copy facts almost without error. Asked why the papers differ, a written rule made them agree with each other, but not with me ([agent test](#agent-test-can-a-cheap-model-do-this-reading)).

> **DNH:** "Low phylogenetic similarity between non-native species and the recipient community increases invasion success" ([Yannelli et al., Hi Knowledge hypothesis description](https://doi.org/10.3897/arphapreprints.e140550)). Darwin also argued the opposite (pre-adaptation: close relatives share useful tolerances), so the same variable is predicted to act in opposite directions. This is known as Darwin's naturalisation conundrum.

## What you can do in the app

| View | What it shows |
|---|---|
| **Compare** | An interactive family tree: ask Darwin, the rival hypothesis or each study which newcomer does better. Below it, a 4 × 3 table (dimensions × studies) with one drawing and one line per card. Click a card for the quote, links to the exact section, figure or supplement, the summary, variables and caveats. |
| **Why they differ** | Seven differences, sorted into **meaning**, **measurement** and **context** by a stated rule. Click one for the explanation, then show it in the table. |
| **Evidence** | The reported estimates and intervals of each study (tap a row for the interval), the original figure, and the expert labels of 57 older tests by the measure they used. |
| **AI test** | How often three low-cost models agree with themselves, with each other and with me, on facts and on reasons. Switch the definitions on and off, and click a row for the models' reasons. |
| **Sources** | Full references, licences, figure credits and links to the extracted data. |

Views are linkable: `#compare`, `#differences`, `#evidence`, `#agent`, `#about`. So are single cells (`#compare/B-O`) and differences (`#compare/d2`).

## Screenshots

| | |
|---|---|
| ![Compare table with the details of one cell](docs/screenshots/2-compare.png) | ![Differences classified as meaning, measurement or context](docs/screenshots/3-differences.png) |
| ![Evidence view](docs/screenshots/4-evidence.png) | ![Agent test with and without definitions](docs/screenshots/5-agent.png) |

## The three publications

| | Study | System and scale | Verdict on DNH |
|---|---|---|---|
| A | Xu M, Li S, Liu C, et al. (2024). Global freshwater fish invasion linked to the presence of closely related species. *Nature Communications* 15, 1411. [doi:10.1038/s41467-024-45736-8](https://doi.org/10.1038/s41467-024-45736-8) · [full text](https://pmc.ncbi.nlm.nih.gov/articles/PMC10869807/) | 3,008 river basins, global | Contradicts (supports pre-adaptation) |
| B | Xu M, Li S, Dick JTA, et al. (2022). Exotic fishes that are phylogenetically close but functionally distant to native fishes are more likely to establish. *Global Change Biology* 28(19), 5683-5694. [doi:10.1111/gcb.16360](https://doi.org/10.1111/gcb.16360) · [full text](https://pmc.ncbi.nlm.nih.gov/articles/PMC9543100/) | 965 introductions, 673 Swedish lakes | Mixed: against DNH phylogenetically, in line with it functionally |
| C | Zhang W, Xu M, Fan S, et al. (2026). Dark diversity framework reconciles Darwin's naturalization conundrum for freshwater fish invasions. *PNAS* 123(24), e2604929123. [doi:10.1073/pnas.2604929123](https://doi.org/10.1073/pnas.2604929123) · [full text](https://pmc.ncbi.nlm.nih.gov/articles/PMC13273314/) | 748 introductions, 516 Swedish lakes | Conditional on species-pool size and completeness |

## Link to the Hi Knowledge expert sheet

The [expert-annotated sheet for DNH](https://v2020.hi-knowledge.org/invasion-biology/excel/Hi-K_Darwins_naturalisation.xlsx) covers 57 tests from 40 papers (1996 to 2014): 24 supported, 4 undecided and 29 questioned. 14 papers measured relatedness both to the closest and to the average relative. In 11 the experts gave both tests the same label; in 3 the label changed with the measure (closest supported, average questioned; in one of them the measure of success changed too). Study B shows the same sensitivity to the measure. Four of the 40 papers include freshwater fish, and they disagree too: Ricciardi & Atkinson 2004 (supported), Ricciardi & Mottiar 2006 and Allen et al. 2013 (questioned), Strecker & Olden 2014 (undecided). The three studies here are from 2022 to 2026, so they extend the sheet. On its scale I would label A *questioned* and B and C *undecided*; this is my mapping, not an expert label. The sheet has separate columns for "measure of species relationship" and "measure of invasion success", the same two places where the three studies differ most.

## Extracted material

- [`data/hoce.json`](data/hoce.json): the full extraction. For each study and dimension: a summary, a short verbatim quote where useful, variables, design, the source location (section, figure or table), caveats and the verdict. It also holds the classified differences and the references. The app renders this file and the results in `data/agent/`.
- [`data/experts.json`](data/experts.json): the expert labels for the 57 tests, shortened from the Hi Knowledge sheet.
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
   - None of the three studies has an expert label, because the Hi Knowledge sheet ends in 2014 (see above).

## Agent test: can a cheap model do this reading?

> ℹ️ **Adapted from my MSc thesis.** The idea of this test, checking an AI's reasoning and its final answer separately against human references, comes from my MSc thesis on assessing clinical AI agents. It also follows work I co-authored: Romanò R, Alipoor M, Insagaray MB, et al. (2026), 124P Multidimensional evaluation of AI agents, *ESMO Real World Data and Digital Oncology* 14, 100940, [doi:10.1016/j.esmorw.2026.100940](https://doi.org/10.1016/j.esmorw.2026.100940). That work uses models as judges; this test uses code only.

EcoAIRE needs this reading at scale, so I tested three low-cost models (DeepSeek v4.1 Flash, GLM 5.3 Flash, Qwen 3.8 Flash) in two steps. Python code scores them, not another model.

### Test 1: what does the paper say?

With my definitions 188 of 189 answers match my table, without them 175.

<details>
<summary>Details of test 1</summary>

Each model coded each paper three times, with and without my definitions of the labels: 54 runs.

| | With definitions | Without definitions |
|---|---|---|
| **Output:** answers that match my table | 188/189 | 175/189 |
| **Reasoning:** quotes that stand word for word in the paper | 107/108 | 106/108 |
| **Stability:** fields with the same answer in all three runs | 62/63 | 54/63 |
| **Same model, asked again:** pairs with the same answer | 187/189 | 171/189 |
| **Two different models:** pairs with the same answer | 561/567 | 516/567 |

- **What it shows.** Without definitions, 12 of the 14 wrong answers are counts of something else (the raw database in A, native plus introduced species in B) and 2 are another verdict for B. In each case the quote explains the answer. The agents disagreed about what a label means, not about what the paper says. The three failed quotes are artefacts of the PDF text (a figure or a citation number inside the sentence).
- **What it does not show.** Three papers, one reader's table and closed answer options make this an easy test. It says nothing about which model is best. A real quote is only a first check of reasoning: it does not prove that the quote supports the answer.
- **Order of work.** Prompt, table and scoring were committed before the first full run. The version without definitions was added after I saw how high the first scores were.
- **One label stayed unclear.** For A the table counts all species analysed (14,708), for B and C only the introduced ones (23 and 22). The one wrong answer with definitions, 38 for B, counts native species too, so it is defensible. The definition should have said which. I left the table and the scores as they were run.

</details>

### Test 2: why do the papers differ?

The first test was too easy, so I added a harder one. Each model labelled the seven differences between the papers as meaning, measurement or context, five times with my rule (method step 4) and five times without it: 30 runs. The models saw a neutral description of each difference, not my labels.

| Pairs with the same answer, usable replies only | With the rule | Without the rule |
|---|---|---|
| **Same model, asked again** | 179/182 (98%) | 154/182 (85%) |
| **Two different models** | 445/455 (98%) | 344/455 (76%) |
| **Model and me** | 71/98 (72%) | 77/98 (79%) |
| **Model and the second reader** | 69/98 (70%) | 67/98 (68%) |
| Second reader and me | 5 of 7 | 5 of 7 |
| All three models have the same main label | 7 of 7 | 4 of 7 |
| Replies that were usable | 14 of 15 | 14 of 15 |

- **What it shows.** The rule made the models agree with each other, but not with me. With the rule, all three have the same main label for 7 of 7 differences, yet that label matches each reader on only 5.
  - *What counts as invasion success:* both readers say meaning, every model says measurement. For the models a new variable is enough for "measurement"; for me it changes which result would falsify the claim. Agreement between models would have hidden this.
  - *Relatedness as a stand-in for niche overlap:* the second reader sides with the models (measurement), against me (meaning).
  - *A fixed effect or a conditional one:* the models side with me (meaning), against the second reader (context).

  So the readers do not agree with each other more often than with the models. The rule allows more than one reading and needs a sharper line between meaning and measurement.
- **What it does not show.** Seven questions and two readers make this a pilot, not a benchmark, and repeats of the same question are not independent. The labels are two readings, not an expert reference. Guessing among three labels would already agree in about 33% of pairs, and the two readers are compared on seven answers only.
- **Two broken replies.** One Qwen reply in each version was not valid JSON. They were not repeated. The scoring I had committed counts them as disagreement, which gives 85%, 85%, 68% and 66% for the first four rows with the rule, and 73%, 66%, 73% and 64% without it. After the results I chose to show the usable replies, because a broken format is not another opinion. Both versions are in [`agreement.json`](data/agent/agreement.json).
- **Order of work.** Prompts, questions and scoring were committed before the first run, and each run was done once. I gave my labels before I saw any answer, but I knew the app, which shows the same labels. The second reader's labels were added after the results were known. The count of shared main labels was added before the answers were read.

- **Next step.** Three papers show that the idea works, not how well it scales. The 40 papers with expert labels are the natural next set. That needs their full texts, because many abstracts do not report each test, and more computing time. The same data could show how differently papers word one hypothesis, as Bender et al. did for definitions of life ([arXiv:2505.15849](https://arxiv.org/abs/2505.15849)).

<details>
<summary>Files and how to rerun the tests</summary>

Files: [`agent/`](agent/) (prompts, table, runner, scoring, tests), [`data/agent/`](data/agent/) (every answer and score). To rerun, save the text of the three papers as `A.txt`, `B.txt` and `C.txt` in one folder (they are not included here), then:

```bash
python agent/test_evaluate.py
python agent/run.py --texts <folder>            # needs the opencode CLI
python agent/run.py --texts <folder> --plain    # without definitions
python agent/evaluate.py --texts <folder>
python agent/run.py --why --repeats 5            # test 2, needs no paper texts
python agent/run.py --why --plain --repeats 5
python agent/agreement.py
```

</details>

## Run locally

The app is static HTML, CSS and JavaScript with no build step and no dependencies. It loads `data/hoce.json` with `fetch`, so serve the folder rather than opening the file directly:

```bash
python -m http.server 8000
# then open http://localhost:8000
```

Structure: `index.html` (layout), `assets/style.css`, `assets/app.js` (rendering, details, routing), `assets/pictures.js` (drawings and the family tree), `data/` (extracted material), `agent/` (agent test), `scripts/` (CSV export, data check), `docs/screenshots/`.

## Use of AI tools

I used AI tools, mainly Claude (Anthropic), for development and faster implementation. The author reviews and takes responsibility for the content.

In the [agent test](#agent-test-can-a-cheap-model-do-this-reading), DeepSeek v4.1 Flash, GLM 5.3 Flash and Qwen 3.8 Flash (run through opencode) extracted data from the papers and labelled the differences between them. Their answers are the test results, not the source of the app's table.

## Licences

Code: MIT. The extracted summaries and short quotes come from the three open-access articles (A and B are CC BY 4.0, C is CC BY-NC-ND 4.0). The three figures in `assets/figures/` are unmodified copies under the same licences. Fonts: Bricolage Grotesque and Atkinson Hyperlegible, SIL Open Font License (`assets/fonts/`), served from this repository. The expert labels belong to Hi Knowledge (version 3.0, 2024, https://hi-knowledge.org). Please cite the original articles.
