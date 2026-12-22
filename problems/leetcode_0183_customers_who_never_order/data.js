// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "lang": "sql",
 "sources": {
  "left_join": "-- Svaki kupac ostaje, i kad nema nijednu narudžbinu.\nSELECT c.name AS Customers\nFROM Customers AS c\nLEFT JOIN Orders AS o\n  ON o.customerId = c.id\n-- NULL u ključu narudžbine znači da par nije nađen.\nWHERE o.id IS NULL;\n",
  "not_exists": "-- Kupac prolazi samo ako podupit ne nađe nijedan red.\nSELECT c.name AS Customers\nFROM Customers AS c\nWHERE NOT EXISTS (\n  SELECT 1\n  FROM Orders AS o\n  WHERE o.customerId = c.id\n);\n",
  "not_in": "-- Podupit ne pominje kupca, pa se spisak pravi samo jednom.\nSELECT name AS Customers\nFROM Customers\nWHERE id NOT IN (\n  SELECT customerId\n  FROM Orders\n  -- Samo jedan NULL u spisku i rezultat bi bio prazan.\n  WHERE customerId IS NOT NULL\n);\n"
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
