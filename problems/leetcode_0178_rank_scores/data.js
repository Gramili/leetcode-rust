// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "lang": "sql",
 "sources": {
  "correlated_count": "-- Rang po definiciji: koliko različitih ocena nije manje od ove.\nSELECT\n  s.score,\n  -- Podupit pominje red s iz spoljnog upita, pa se računa za svaki red.\n  (\n    SELECT COUNT(DISTINCT t.score)\n    FROM Scores AS t\n    WHERE t.score >= s.score\n  ) AS `rank`\nFROM Scores AS s\nORDER BY s.score DESC;\n",
  "dense_rank": "-- Gusti rang jednim prolazom kroz ocene uređene od najveće.\nSELECT\n  score,\n  -- Iste ocene dobijaju isti broj, a sledeća manja tačno za jedan veći.\n  DENSE_RANK() OVER (ORDER BY score DESC) AS `rank`\nFROM Scores\n-- OVER uređuje samo računanje; redosled izlaza mora posebno da se traži.\nORDER BY score DESC;\n",
  "join_distinct": "-- Svaki red se uparuje sa različitim ocenama koje nisu manje od njegove.\nSELECT\n  s.score,\n  -- Broj parova jednog reda je njegov rang.\n  COUNT(*) AS `rank`\nFROM Scores AS s\nJOIN (\n  -- Svaka ocena samo jednom, inače bi se izjednačene brojale više puta.\n  SELECT DISTINCT score\n  FROM Scores\n) AS t\n  ON t.score >= s.score\n-- Uz ocenu ide i id: bez njega bi se izjednačeni redovi spojili u jedan.\nGROUP BY s.id, s.score\nORDER BY s.score DESC;\n"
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
     "GROUP BY and aggregates",
     "group-by-i-agregati.html"
    ],
    [
     "Ranking",
     "rangiranje.html"
    ],
    [
     "Subquery",
     "podupit.html"
    ],
    [
     "Table join",
     "spajanje-tabela.html"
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
