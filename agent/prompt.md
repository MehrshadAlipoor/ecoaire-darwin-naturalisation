# Task

You are given the full text of one research paper about freshwater fish invasions. Read it and code how it treats Darwin's naturalisation hypothesis.

- DNH (naturalisation): introduced species that are distantly related to the resident species succeed more often.
- PAH (pre-adaptation): introduced species that are closely related to the resident species succeed more often.

Use only the attached paper. Do not open other files, run commands or search the web. If the paper does not say, answer null.

Reply with one JSON object and nothing else:

{
  "H": {"claim": "<one sentence: what the paper sets out to test>", "quote": "<verbatim>"},
  "O": {
    "outcome": "occurrence | establishment | abundance | impact",
    "similarity": ["phylogenetic", "functional"],
    "community": "natives | all_residents",
    "quote": "<verbatim>"
  },
  "C": {"sites": <integer>, "species": <integer>, "quote": "<verbatim>"},
  "E": {
    "overall_phylogenetic_effect": "close_relatives_do_better | distant_relatives_do_better | no_effect",
    "verdict": "supports | contradicts | mixed | conditional",
    "quote": "<verbatim>"
  }
}

# Definitions

- outcome: `occurrence` = present or absent at a site, whatever the introduction history. `establishment` = known introductions that succeeded or failed.
- similarity: every kind of species similarity that is tested as a predictor of the outcome. Keep only those that apply.
- community: who the introduced species is compared with in the main analysis. `natives` = native species only. `all_residents` = natives plus introduced species that established earlier.
- sites, species: the number of sites (basins or lakes) and of species in the data that are actually analysed, after cleaning.
- overall_phylogenetic_effect: the main effect of phylogenetic distance across all the data, before any interaction.
- verdict, on DNH: `supports` or `contradicts` = the main results point one way. `mixed` = different kinds of similarity point in opposite directions. `conditional` = the direction depends on a third variable.
- quote: one passage of 8 to 40 words, copied exactly from the paper, that backs the fields next to it.
