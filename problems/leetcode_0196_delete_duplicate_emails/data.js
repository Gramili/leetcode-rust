// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "lang": "sql",
 "sources": {
  "derived_table": "DELETE FROM Person\nWHERE id NOT IN (\n  SELECT keep\n  FROM (\n    -- Po jedan red za svaku adresu: najmanji id, onaj koji ostaje.\n    SELECT MIN(id) AS keep\n    FROM Person\n    GROUP BY email\n  ) AS t   -- gotova pre brisanja; bez nje MySQL javlja grešku 1093\n);\n",
  "numbered_copies": "DELETE FROM Person\nWHERE id IN (\n  SELECT id\n  FROM (\n    -- Primerci iste adrese dobijaju brojeve 1, 2, 3... po id-u.\n    SELECT\n      id,\n      ROW_NUMBER() OVER (PARTITION BY email ORDER BY id) AS copy\n    FROM Person\n  ) AS numbered\n  WHERE copy > 1   -- prvi ostaje, svi posle njega su višak\n);\n",
  "smaller_copy": "DELETE FROM Person\nWHERE id IN (\n  SELECT id\n  FROM (\n    -- p2 je višak čim postoji p1: ista adresa, a manji id.\n    SELECT DISTINCT p2.id\n    FROM Person AS p1\n    JOIN Person AS p2\n      ON p2.email = p1.email\n      AND p2.id > p1.id\n  ) AS extra\n);\n"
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
     "Deleting rows",
     "brisanje-redova.html"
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
