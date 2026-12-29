"""Cuts the CC0 word list (github.com/enz/german-wordlist) down for the 4x4 board."""
import collections
import gzip
import re
import sys

source, target = sys.argv[1], sys.argv[2]
words = set()
with open(source, encoding="utf-8") as handle:
    for line in handle:
        word = line.strip().lower().replace("ß", "ss")
        if re.fullmatch(r"[a-zäöü]{3,10}", word):
            words.add(word)
ordered = sorted(words)
data = "\n".join(ordered).encode("utf-8")
with open(target, "wb") as handle:
    handle.write(data)
print(len(ordered), "words", len(data) // 1024, "KB, gzip", len(gzip.compress(data)) // 1024, "KB")
print(collections.Counter(len(w) for w in ordered))
letters = collections.Counter("".join(w for w in ordered if len(w) <= 7))
total = sum(letters.values())
print({k: round(v * 1000 / total) for k, v in letters.most_common()})
print([w in words for w in ("haus", "gehst", "strasse", "bäume", "xyz")])
