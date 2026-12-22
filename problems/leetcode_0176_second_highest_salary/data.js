// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "lang": "sql",
 "sources": {
  "dense_rank": "-- MAX od jednakih plata napravi jednu, a od nijedne NULL.\nSELECT MAX(salary) AS SecondHighestSalary\nFROM (\n  -- Ista plata, isto mesto; sledeća plata, sledeće mesto.\n  SELECT salary,\n    DENSE_RANK() OVER (ORDER BY salary DESC) AS place\n  FROM Employee\n) AS ranked\n-- Mesto se računa posle WHERE, pa filter mora da bude spolja.\nWHERE place = 2;\n",
  "distinct_offset": "-- Spoljni SELECT nema FROM, pa uvek vraća tačno jedan red.\nSELECT (\n  SELECT DISTINCT salary  -- ista plata ostaje jednom\n  FROM Employee\n  ORDER BY salary DESC\n  LIMIT 1 OFFSET 1        -- preskoči najveću, uzmi sledeću\n) AS SecondHighestSalary;\n-- Kad unutrašnji upit ne vrati red, vrednost zagrade je NULL.\n",
  "max_below_max": "-- Druga najveća je najveća među onima koje su ispod najveće.\nSELECT MAX(salary) AS SecondHighestSalary\nFROM Employee\n-- Strogo manje: otpadaju SVI koji imaju najveću platu.\nWHERE salary < (SELECT MAX(salary) FROM Employee);\n-- Ako ispod najveće nema nikog, spoljni MAX nema šta da gleda,\n-- ali svejedno vrati jedan red, i u njemu NULL.\n"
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
     "NULL in SQL",
     "null-u-sql.html"
    ],
    [
     "Ranking",
     "rangiranje.html"
    ],
    [
     "Sorting",
     "sortiranje.html"
    ],
    [
     "Subquery",
     "podupit.html"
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
