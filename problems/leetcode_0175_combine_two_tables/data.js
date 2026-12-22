// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "lang": "sql",
 "sources": {
  "correlated": "-- Čita se samo Person, pa je broj redova odmah tačan.\n-- Podupit popunjava jedno polje; kad ne nađe red, polje je NULL.\n-- Radi samo dok osoba ima najviše jednu adresu.\nSELECT p.firstName, p.lastName,\n  (SELECT a.city FROM Address AS a\n   WHERE a.personId = p.personId) AS city,\n  -- Ista pretraga još jednom, jer podupit vraća samo jednu kolonu.\n  (SELECT b.state FROM Address AS b\n   WHERE b.personId = p.personId) AS state\nFROM Person AS p;\n",
  "left_join": "-- Person je levo, jer se traži svaka osoba.\nSELECT p.firstName, p.lastName, a.city, a.state\nFROM Person AS p\n-- LEFT: osoba bez para ostaje, a city i state su tada NULL.\nLEFT JOIN Address AS a\n  ON a.personId = p.personId;\n-- Uslov o tabeli Address ide gore, uz spoj. U WHERE bi obrisao\n-- baš redove koje je LEFT sačuvao.\n",
  "two_piles": "-- Prva gomila: osobe koje imaju par.\nSELECT p.firstName, p.lastName, a.city, a.state\nFROM Person AS p\nJOIN Address AS a ON a.personId = p.personId\n-- ALL: samo nadoveži. Bez toga bi se jednaki redovi izbacili,\n-- pa bi dve osobe istog imena bez adrese postale jedna.\nUNION ALL\n-- Druga gomila: osobe za koje par ne postoji.\nSELECT q.firstName, q.lastName, NULL, NULL\nFROM Person AS q\nWHERE NOT EXISTS (\n  SELECT 1 FROM Address AS b\n  WHERE b.personId = q.personId\n);\n"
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
