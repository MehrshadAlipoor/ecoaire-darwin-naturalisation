"""python agent/test_evaluate.py"""
from agreement import label, pairs, same_majority
from evaluate import quote_ok, squash, value
from run import first_object, read_events

paper = squash("Both types of non-native fishes are more likely to\noccur when closely re-\nlated to native fishes, across 3,008 basins.")
q = "non-native fishes are more likely to occur when closely related to native fishes"
assert quote_ok(q, paper)
assert not quote_ok(q.replace("are more", "are not more"), paper)
assert not quote_ok(q.replace("more", "less"), paper)
assert not quote_ok(q.replace("closely", "distantly"), paper)
assert not quote_ok("native fishes", paper)
assert not quote_ok(None, paper)

a = {"O": {"similarity": ["Phylogenetic", "functional"]}, "C": {"sites": "3,008", "species": True}, "E": "text"}
assert value(a, "similarity") == ["functional", "phylogenetic"]
assert value(a, "sites") == 3008
assert value(a, "species") is None
assert value(a, "verdict") is None
assert value(None, "verdict") is None

assert first_object('Here: {not json} ```json\n{"a": {"b": 1}}\n```') == {"a": {"b": 1}}
assert first_object("nothing") is None
events = '{"type":"tool_use","part":{"type":"tool"}}\nnoise\n{"type":"text","part":{"type":"text","text":"{}"}}'
assert read_events(events) == ("{}", 1)
assert label({"1": {"label": "Meaning ", "reason": "x"}}, 1) == "meaning"
assert label({"1": {"label": "scale"}}, 1) is None
assert label(None, 1) is None
assert pairs([{"m": ["a", "a", "b"], "k": ["a", "a", None]}]) == {"within": [2, 6], "between": [4, 9]}
assert same_majority([{"m": ["a", "a", "b"], "k": ["a", None, "a"]}, {"m": ["a", "b"], "k": ["a", "a"]}]) == [1, 2]
print("all checks passed")
