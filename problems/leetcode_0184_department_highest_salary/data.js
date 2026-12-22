// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "lang": "sql",
 "sources": {
  "max_join": "-- Prvo najveća plata svakog odeljenja, pa nazad po ljude.\nSELECT\n  d.name AS Department,\n  e.name AS Employee,\n  e.salary AS Salary\nFROM (\n  -- Jedan red po odeljenju: samo broj, bez ijednog imena.\n  SELECT departmentId, MAX(salary) AS top\n  FROM Employee\n  GROUP BY departmentId\n) AS best\n-- Par mora da se složi i po odeljenju i po plati.\nJOIN Employee AS e\n  ON e.departmentId = best.departmentId\n  AND e.salary = best.top\n-- Tek na kraju broj odeljenja postaje ime.\nJOIN Department AS d\n  ON d.id = best.departmentId;\n",
  "not_exists": "-- Najveću platu prima onaj od koga niko u odeljenju nema veću.\nSELECT\n  d.name AS Department,\n  e.name AS Employee,\n  e.salary AS Salary\nFROM Employee AS e\nJOIN Department AS d\n  ON d.id = e.departmentId\nWHERE NOT EXISTS (\n  -- Pita se samo da li takav kolega postoji, ne i ko je.\n  SELECT 1\n  FROM Employee AS c\n  WHERE c.departmentId = e.departmentId  -- samo svoje odeljenje\n    AND c.salary > e.salary              -- strogo veća plata\n);\n",
  "rank": "-- Svako dobija mesto u svom odeljenju; ostaju oni na prvom.\nSELECT\n  d.name AS Department,\n  r.name AS Employee,\n  r.salary AS Salary\nFROM (\n  SELECT name, salary, departmentId,\n    -- Jednake plate dele mesto, pa prvih može da bude više.\n    RANK() OVER (\n      PARTITION BY departmentId  -- brojanje kreće iz početka\n      ORDER BY salary DESC       -- najveća plata je prva\n    ) AS place\n  FROM Employee\n) AS r\nJOIN Department AS d\n  ON d.id = r.departmentId\n-- Mesto postoji tek posle prozora, zato uslov stoji spolja.\nWHERE r.place = 1;\n"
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
     "Self join",
     "samospajanje.html"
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
