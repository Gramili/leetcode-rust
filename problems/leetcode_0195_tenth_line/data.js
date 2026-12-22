// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "lang": "sh",
 "sources": {
  "mapfile_skip": "# Preskoči devet redova, pa u niz rows učitaj najviše jedan, bez novog reda.\nmapfile -t -s 9 -n 1 rows < file.txt\n# Prazan niz znači da desetog reda nema. Prazan red je niz od jednog člana.\nif (( ${#rows[@]} > 0 )); then\n  printf '%s\\n' \"${rows[0]}\"\nfi\n",
  "sed_quit": "# -n gasi podrazumevano ispisivanje svakog reda.\n# Na desetom redu: p ga ispiše, a q odmah prekine čitanje.\nsed -n '10{p;q;}' file.txt\n",
  "tail_head": "# +10 znači „počni od desetog reda“, a ne „poslednjih deset“.\n# Od onoga što ostane uzima se samo prvi red; ako ne ostane ništa, nema ga.\ntail -n +10 file.txt | head -n 1\n"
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
     "Pipeline",
     "cevovod.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "String",
     "string.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   []
  ]
 ]
};
