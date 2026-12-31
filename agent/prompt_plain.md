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

Each quote is one passage of 8 to 40 words, copied exactly from the paper, that backs the fields next to it.
