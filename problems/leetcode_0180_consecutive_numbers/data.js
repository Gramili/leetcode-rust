// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "lang": "sql",
 "sources": {
  "islands": "-- Svaki neprekidan niz istih brojeva (ostrvo) postaje jedna grupa.\nWITH numbered AS (\n  SELECT\n    num,\n    -- Koji je ovo red po redu, gledano kroz celu tabelu.\n    ROW_NUMBER() OVER (ORDER BY id) AS place,\n    -- Koji put se pojavljuje baš ovaj broj.\n    ROW_NUMBER() OVER (PARTITION BY num ORDER BY id) AS nth\n  FROM Logs\n)\n-- Isti broj može da ima dva dugačka niza, a navodi se jednom.\nSELECT DISTINCT num AS ConsecutiveNums\nFROM numbered\n-- Razlika je ista dok niz traje, ali samo zajedno sa num određuje niz.\nGROUP BY num, place - nth\nHAVING COUNT(*) >= 3;\n",
  "lead_window": "-- Svaki red dobija uz sebe brojeve iz dva reda koja slede po id-u.\nWITH neighbours AS (\n  SELECT\n    num,\n    LEAD(num, 1) OVER (ORDER BY id) AS next1,\n    LEAD(num, 2) OVER (ORDER BY id) AS next2\n  FROM Logs\n)\n-- Niz duži od tri ima više ovakvih redova, a broj treba navesti jednom.\nSELECT DISTINCT num AS ConsecutiveNums\nFROM neighbours\n-- Kad sledećeg reda nema, next je NULL i poređenje ne prolazi.\nWHERE num = next1\n  AND num = next2;\n",
  "self_join": "-- Tri kopije tabele: red, red sa sledećim id-om i red sa id-om posle njega.\nSELECT DISTINCT a.num AS ConsecutiveNums\nFROM Logs AS a\n-- Traži se tačno sledeća vrednost id-a, a ne sledeći red u tabeli.\nJOIN Logs AS b\n  ON b.id = a.id + 1\n  AND b.num = a.num\nJOIN Logs AS c\n  ON c.id = a.id + 2\n  AND c.num = a.num;\n"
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
     "GROUP BY and aggregates",
     "group-by-i-agregati.html"
    ],
    [
     "Grouping consecutive runs",
     "grupisanje-uzastopnih.html"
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
