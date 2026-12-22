// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "lang": "sql",
 "sources": {
  "day_before": "SELECT w1.id\nFROM Weather AS w1\nJOIN Weather AS w2\n  -- Juče po kalendaru, a ne prethodni red tabele.\n  ON w2.recordDate = w1.recordDate - INTERVAL 1 DAY\nWHERE w1.temperature > w2.temperature;\n",
  "lag_window": "SELECT id\nFROM (\n  -- Uz svaki dan dopiši datum i temperaturu prethodnog merenja.\n  SELECT id, recordDate, temperature,\n    LAG(recordDate) OVER (ORDER BY recordDate) AS prevDate,\n    LAG(temperature) OVER (ORDER BY recordDate) AS prevTemp\n  FROM Weather\n) AS w\n-- Prethodno merenje ne mora da bude od juče.\nWHERE prevDate = recordDate - INTERVAL 1 DAY\n  AND temperature > prevTemp;\n"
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
     "Adjacent rows",
     "susedni-redovi.html"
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
