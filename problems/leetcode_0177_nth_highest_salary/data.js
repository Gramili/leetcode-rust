// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "lang": "sql",
 "sources": {
  "count_greater": "-- Plata je na mestu N kad je iznad nje tačno N - 1 različitih.\nSELECT MAX(e.salary) AS getNthHighestSalary\nFROM Employee AS e\nWHERE (\n  -- Za svaki red e: koliko RAZLIČITIH plata je veće od njegove?\n  SELECT COUNT(DISTINCT d.salary)\n  FROM Employee AS d\n  WHERE d.salary > e.salary\n) = :n - 1;\n",
  "dense_rank": "-- MAX od jednakih plata napravi jednu, a od nijedne NULL.\nSELECT MAX(salary) AS getNthHighestSalary\nFROM (\n  -- Svaki red dobija broj svoje stepenice, odozgo.\n  SELECT salary,\n    DENSE_RANK() OVER (ORDER BY salary DESC) AS place\n  FROM Employee\n) AS ranked\nWHERE place = :n;\n",
  "distinct_offset": "-- Ovo je upit iz tela funkcije; :skip je N - 1, izračunato pre njega.\nSELECT (\n  SELECT DISTINCT salary   -- ista plata ostaje jednom\n  FROM Employee\n  ORDER BY salary DESC\n  LIMIT 1 OFFSET :skip     -- preskoči veće plate, uzmi sledeću\n) AS getNthHighestSalary;\n-- Kad plata ponestane, zagrada nema red i njena vrednost je NULL.\n"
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
