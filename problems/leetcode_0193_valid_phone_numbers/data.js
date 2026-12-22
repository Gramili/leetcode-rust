// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "lang": "sh",
 "sources": {
  "digit_shape": "awk '{\n  shape = $0                     # red ostaje netaknut, menja se kopija\n  gsub(/[0-9]/, \"0\", shape)      # svaka cifra postaje nula\n}\n# Dalje je to obično poređenje dva teksta: bez sidara i bez kosih crta.\nshape == \"000-000-0000\" || shape == \"(000) 000-0000\"' file.txt\n",
  "glob_loop": "LC_ALL=C                         # da [0-9] budu samo cifre od 0 do 9\nd='[0-9]'\nd3=$d$d$d\n# Uslov posle || hvata poslednji red kad iza njega nema znaka za novi red.\nwhile IFS= read -r line || [[ -n $line ]]; do\n  # Šablon u case uvek mora da pokrije ceo tekst, pa sidra ne postoje.\n  case $line in\n    $d3-$d3-$d3$d | \"(\"$d3\") \"$d3-$d3$d)\n      printf '%s\\n' \"$line\" ;;\n  esac\ndone < file.txt\n",
  "grep_ere": "# ^ je početak reda, a $ kraj: ceo red mora da bude broj, a ne samo da ga sadrži.\n# Grupa u zagradama bira oblik početka; \\( i \\) su prave zagrade iz teksta.\ngrep -E '^([0-9]{3}-|\\([0-9]{3}\\) )[0-9]{3}-[0-9]{4}$' file.txt\n"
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
     "Canonical form",
     "kanonski-oblik.html"
    ],
    [
     "Finite automaton",
     "konacni-automat.html"
    ],
    [
     "Regular expressions",
     "regularni-izrazi.html"
    ],
    [
     "Wildcard matching",
     "dzokeri-u-obrascu.html"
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
