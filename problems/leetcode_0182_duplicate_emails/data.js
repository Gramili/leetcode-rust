// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "lang": "sql",
 "sources": {
  "group_by": "-- Svi redovi sa istom adresom postaju jedna grupa.\nSELECT email AS Email\nFROM Person\nGROUP BY email\n-- Uslov je o celoj grupi, a ne o redu, pa ne može u WHERE.\nHAVING COUNT(*) > 1;\n",
  "second_copy": "-- Redovi iste adrese se numerišu: 1, 2, 3...\nWITH numbered AS (\n  SELECT\n    email,\n    ROW_NUMBER() OVER (PARTITION BY email ORDER BY id) AS copy\n  FROM Person\n)\nSELECT email AS Email\nFROM numbered\n-- Drugi primerak postoji samo kod ponovljenih, i to tačno jedan.\nWHERE copy = 2;\n",
  "self_join": "-- Tri iste adrese daju tri para, a adresu treba navesti jednom.\nSELECT DISTINCT p1.email AS Email\nFROM Person AS p1\nJOIN Person AS p2\n  ON p2.email = p1.email\n  -- Bez ovoga bi svaki red našao samog sebe.\n  AND p1.id < p2.id;\n"
 },
 "bench": {},
 "concepts": [
  [
   "Teme",
   [
    [
     "Databases",
     "baze-podataka.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Counting",
     "prebrojavanje.html"
    ],
    [
     "GROUP BY and aggregates",
     "group-by-i-agregati.html"
    ],
    [
     "Self join",
     "samospajanje.html"
    ],
    [
     "Window function",
     "prozorska-funkcija.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Relational table",
     "relaciona-tabela.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   []
  ]
 ]
};
