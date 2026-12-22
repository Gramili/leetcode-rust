// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "lang": "sql",
 "sources": {
  "not_in": "-- Napravi se spisak blokiranih, pa se odbace vožnje koje ga pominju.\nSELECT\n  request_at AS Day,\n  -- Bez 1.0 bi neke baze delile cele brojeve, i odbacile decimale.\n  ROUND(\n    1.0 * SUM(CASE WHEN status = 'completed' THEN 0 ELSE 1 END)\n      / COUNT(*), 2) AS `Cancellation Rate`\nFROM Trips\nWHERE request_at BETWEEN '2013-10-01' AND '2013-10-03'\n  -- Dva uslova, jer dva učesnika: nijedan ne sme da bude na spisku.\n  AND client_id NOT IN (\n    SELECT users_id FROM Users WHERE banned = 'Yes'\n  )\n  AND driver_id NOT IN (\n    SELECT users_id FROM Users WHERE banned = 'Yes'\n  )\nGROUP BY request_at;\n",
  "two_counts": "-- Dva zasebna brojanja, sve i otkazane, pa spajanje po danu.\nWITH valid AS (\n  SELECT t.request_at, t.status\n  FROM Trips AS t\n  JOIN Users AS c ON c.users_id = t.client_id\n  JOIN Users AS d ON d.users_id = t.driver_id\n  WHERE c.banned = 'No' AND d.banned = 'No'\n    AND t.request_at BETWEEN '2013-10-01' AND '2013-10-03'\n),\ntotals AS (\n  SELECT request_at, COUNT(*) AS n FROM valid GROUP BY request_at\n),\ncancelled AS (\n  SELECT request_at, COUNT(*) AS n FROM valid\n  WHERE status <> 'completed'\n  GROUP BY request_at\n)\nSELECT\n  a.request_at AS Day,\n  -- Dan bez otkazanih nema par, i njegov broj je NULL umesto 0.\n  ROUND(1.0 * COALESCE(x.n, 0) / a.n, 2) AS `Cancellation Rate`\nFROM totals AS a\nLEFT JOIN cancelled AS x ON x.request_at = a.request_at;\n",
  "two_joins": "-- Svaka vožnja se upari sa klijentom i sa vozačem, pa se uzme prosek.\nSELECT\n  t.request_at AS Day,\n  -- Prosek nula i jedinica je udeo jedinica.\n  ROUND(AVG(CASE WHEN t.status = 'completed' THEN 0 ELSE 1 END), 2)\n    AS `Cancellation Rate`\nFROM Trips AS t\n-- Ista tabela dvaput: jednom u ulozi klijenta, jednom vozača.\nJOIN Users AS c\n  ON c.users_id = t.client_id AND c.banned = 'No'\nJOIN Users AS d\n  ON d.users_id = t.driver_id AND d.banned = 'No'\nWHERE t.request_at BETWEEN '2013-10-01' AND '2013-10-03'\n-- Dan bez ijednog preostalog reda nema grupu, pa ga nema ni ovde.\nGROUP BY t.request_at;\n"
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
     "Conditional aggregation",
     "uslovni-agregat.html"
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
