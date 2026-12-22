// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "lang": "sh",
 "sources": {
  "cut_paste": "# Koliko ima kolona vidi se već iz prvog reda.\ncols=$(head -n 1 file.txt | wc -w)\nfor i in $(seq \"$cols\"); do\n  # Izdvoji i-tu kolonu, pa sve njene redove spoji u jedan.\n  # Fajl se pri tome čita od početka, za svaku kolonu ponovo.\n  cut -d ' ' -f \"$i\" file.txt | paste -s -d ' ' -\ndone\n",
  "flat_table": "awk '\n  # Sva polja redom u jedan dugačak niz: prvi red, pa drugi, pa treći...\n  { for (c = 1; c <= NF; c++) cell[++n] = $c }\n  END {\n    # U tom nizu su polja iste kolone razmaknuta tačno za dužinu reda.\n    for (c = 1; c <= NF; c++)\n      for (i = c; i <= n; i += NF)\n        # Razmak ide između polja, a iza poslednjeg novi red.\n        printf \"%s%s\", cell[i], (i + NF <= n ? \" \" : \"\\n\")\n  }\n' file.txt\n",
  "sort_triples": "# Svako polje postaje samostalan red: kolona, red, vrednost.\nawk '{ for (c = 1; c <= NF; c++) print c, NR, $c }' file.txt |\n  # Uređivanje po koloni, pa po redu, i jeste transponovanje.\n  sort -k1,1n -k2,2n |\n  # Ostaje da se vrednosti iste kolone spoje u jedan red.\n  awk '\n    # Nova kolona: završi prethodni red izlaza i počni novi.\n    $1 != col { if (NR > 1) print \"\"; col = $1; sep = \"\" }\n    { printf \"%s%s\", sep, $3; sep = \" \" }\n    END { if (NR > 0) print \"\" }\n  '\n"
 },
 "bench": {},
 "concepts": [
  [
   "Teme",
   [
    [
     "Shell scripting",
     "shell-skripte.html"
    ],
    [
     "Strings",
     "tekst.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "awk",
     "awk.html"
    ],
    [
     "Matrix transpose",
     "transponovanje.html"
    ],
    [
     "Pipeline",
     "cevovod.html"
    ],
    [
     "Sorting",
     "sortiranje.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Array",
     "niz.html"
    ],
    [
     "Matrix",
     "matrica.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   []
  ]
 ]
};
