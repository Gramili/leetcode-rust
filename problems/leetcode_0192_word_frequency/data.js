// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "lang": "sh",
 "sources": {
  "count_map": "# Ceo fajl se pročita jednom. Za svaku različitu reč se pamti samo broj.\nawk '\n  # awk sam deli red na polja. Vodeći i dupli razmaci ne prave prazna.\n  { for (i = 1; i <= NF; i++) count[$i]++ }\n  # Posle poslednjeg reda: po jedan red izlaza za svaki ključ.\n  END { for (word in count) print word, count[word] }\n' words.txt |\n  # Prolaz kroz niz nema redosled, pa se uređuje tek ovde: po broju\n  # od najvećeg, a kad su brojevi jednaki, po abecedi.\n  sort -k2,2nr -k1,1\n",
  "grep_each": "# Prvo spisak različitih reči, svaka jednom.\ntr -s ' ' '\\n' < words.txt | grep . | sort -u |\n  # Zatim se za svaku od njih ceo fajl čita iznova.\n  while read -r word; do\n    # Jedna reč po redu, pa broj redova jeste broj reči. Opcija x traži\n    # da ceo red bude ta reč, a ne da je samo sadrži.\n    hits=$(tr -s ' ' '\\n' < words.txt | grep -cx \"$word\")\n    echo \"$word $hits\"\n  done |\n  sort -k2,2nr -k1,1\n",
  "sort_uniq": "# Svaki razmak postaje novi red, a niz novih redova se sažme u jedan.\ntr -s ' ' '\\n' < words.txt |\n  # Ako fajl počinje razmakom, prvi red je prazan. On nije reč.\n  grep . |\n  # Iste reči dolaze jedna do druge.\n  sort |\n  # Svaki niz istih susednih redova postaje jedan red: broj, pa reč.\n  uniq -c |\n  # Najveći broj prvi. Poredi se vrednost broja, a ne tekst.\n  sort -k1,1nr -k2,2 |\n  # Traži se reč pa broj, a ovde je obrnuto.\n  awk '{ print $2, $1 }'\n"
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
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Counting",
     "prebrojavanje.html"
    ],
    [
     "Grouping consecutive runs",
     "grupisanje-uzastopnih.html"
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
     "HashMap",
     "hashmap.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   []
  ]
 ]
};
