// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "lang": "sql",
 "sources": {
  "count_greater": "-- Ostaje onaj iznad koga su manje od tri različite plate.\nSELECT\n  d.name AS Department,\n  e.name AS Employee,\n  e.salary AS Salary\nFROM Employee AS e\nJOIN Department AS d\n  ON d.id = e.departmentId\nWHERE (\n  -- Plate, a ne kolege: dvoje sa istom platom broje se jednom.\n  SELECT COUNT(DISTINCT c.salary)\n  FROM Employee AS c\n  WHERE c.departmentId = e.departmentId  -- samo svoje odeljenje\n    AND c.salary > e.salary              -- strogo veća plata\n) < 3;\n",
  "dense_rank": "-- Svaka plata dobija razred u svom odeljenju; ostaju prva tri.\nSELECT\n  d.name AS Department,\n  r.name AS Employee,\n  r.salary AS Salary\nFROM (\n  SELECT name, salary, departmentId,\n    -- Ista plata, isti razred; prva manja dobija tačno sledeći.\n    DENSE_RANK() OVER (\n      PARTITION BY departmentId  -- brojanje kreće iz početka\n      ORDER BY salary DESC       -- najveća plata je prvi razred\n    ) AS place\n  FROM Employee\n) AS r\nJOIN Department AS d\n  ON d.id = r.departmentId\n-- Broje se razredi, pa ljudi može da prođe i više od tri.\nWHERE r.place <= 3;\n",
  "third_salary": "-- Za svako odeljenje se nađe prag, pa se ljudi porede sa njim.\nSELECT\n  t.name AS Department,\n  e.name AS Employee,\n  e.salary AS Salary\nFROM (\n  SELECT d.id, d.name,\n    -- Treća različita plata; NULL kad ih je manje od tri.\n    (\n      SELECT DISTINCT s.salary\n      FROM Employee AS s\n      WHERE s.departmentId = d.id\n      ORDER BY s.salary DESC\n      LIMIT 1 OFFSET 2\n    ) AS third\n  FROM Department AS d\n) AS t\nJOIN Employee AS e\n  ON e.departmentId = t.id\n-- Bez praga prolaze svi iz tog odeljenja.\nWHERE t.third IS NULL\n  OR e.salary >= t.third;\n"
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
