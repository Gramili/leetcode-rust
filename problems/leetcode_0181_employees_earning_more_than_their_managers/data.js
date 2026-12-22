// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "lang": "sql",
 "sources": {
  "correlated": "-- Čita se jedna kopija tabele, po jedan red za svakog zaposlenog.\nSELECT e.name AS Employee\nFROM Employee AS e\nWHERE e.salary > (\n  -- Plata šefa baš ovog zaposlenog. Bez šefa je NULL,\n  -- a poređenje sa NULL nije tačno, pa red ne prolazi.\n  SELECT m.salary\n  FROM Employee AS m\n  WHERE m.id = e.managerId\n);\n",
  "self_join": "-- Ista tabela dvaput: e je zaposleni, a m njegov šef.\nSELECT e.name AS Employee\nFROM Employee AS e\n-- Ko nema šefa ne nalazi par, pa ne ulazi u poređenje.\nJOIN Employee AS m\n  ON m.id = e.managerId\n-- U spojenom redu su obe plate, pa je ovo običan uslov.\nWHERE e.salary > m.salary;\n"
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
     "NULL in SQL",
     "null-u-sql.html"
    ],
    [
     "Self join",
     "samospajanje.html"
    ],
    [
     "Subquery",
     "podupit.html"
    ],
    [
     "Table join",
     "spajanje-tabela.html"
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
