// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "reject_49": "/// U proseku 2 · 49/40 = 2,45 poziva.\npub fn rand10(mut rand7: impl FnMut() -> i32) -> i32 {\n    loop {\n        // Prvo bacanje bira red, drugo mesto u redu: 0 do 48, i svaki\n        // broj dolazi iz tačno jednog para.\n        let cell = (rand7() - 1) * 7 + rand7() - 1;\n        // Prvih 40 se deli na deset grupa po četiri.\n        if cell < 40 {\n            return cell % 10 + 1;\n        }\n        // Ostalih 9 ne može na deset jednakih delova: baca se iz početka.\n    }\n}\n",
  "reuse_rest": "/// U proseku 329/150, dakle oko 2,19 poziva. Manje nije moguće.\npub fn rand10(mut rand7: impl FnMut() -> i32) -> i32 {\n    // Uvek važi: value je jedan od brojeva 0 do range - 1, svaki sa\n    // istom šansom.\n    let (mut value, mut range) = (rand7() - 1, 7);\n    loop {\n        // Još jedno bacanje: sedam puta više jednako verovatnih ishoda.\n        value = value * 7 + rand7() - 1;\n        range *= 7;\n        // Koliko ih ostaje kad se podele na deset jednakih grupa.\n        let rest = range % 10;\n        if value < range - rest {\n            return value % 10 + 1;\n        }\n        // Pao je višak. U njemu su svi ishodi opet jednako verovatni.\n        value -= range - rest;\n        range = rest;\n    }\n}\n",
  "two_factors": "/// U proseku 7/6 + 7/5, dakle oko 2,57 poziva.\npub fn rand10(mut rand7: impl FnMut() -> i32) -> i32 {\n    // Od 1 do 6 ima tri parna i tri neparna broja. Sedmica bi bila\n    // četvrti neparan, pa se za nju baca ponovo.\n    let mut half = rand7();\n    while half == 7 {\n        half = rand7();\n    }\n    // Od 1 do 5: šestica i sedmica se bacaju ponovo.\n    let mut fifth = rand7();\n    while fifth > 5 {\n        fifth = rand7();\n    }\n    // Parno je donja polovina, 1 do 5, a neparno gornja, 6 do 10.\n    if half % 2 == 0 { fifth } else { fifth + 5 }\n}\n"
 },
 "bench": {
  "cheap": [
   {
    "n": 10,
    "two_factors": 128.3,
    "reject_49": 85.9,
    "reuse_rest": 96.2
   },
   {
    "n": 100,
    "two_factors": 1240.7,
    "reject_49": 840.3,
    "reuse_rest": 922.8
   },
   {
    "n": 1000,
    "two_factors": 12361.7,
    "reject_49": 8389.9,
    "reuse_rest": 9164.6
   },
   {
    "n": 10000,
    "two_factors": 123495.8,
    "reject_49": 83897.1,
    "reuse_rest": 91968.5
   },
   {
    "n": 100000,
    "two_factors": 1231572.8,
    "reject_49": 836950.6,
    "reuse_rest": 920211.2
   }
  ],
  "costly": [
   {
    "n": 10,
    "two_factors": 7638.5,
    "reject_49": 7271.7,
    "reuse_rest": 6527.1
   },
   {
    "n": 100,
    "two_factors": 76282.5,
    "reject_49": 72622.3,
    "reuse_rest": 65171.3
   },
   {
    "n": 1000,
    "two_factors": 764905.9,
    "reject_49": 728866.2,
    "reuse_rest": 655620.2
   },
   {
    "n": 10000,
    "two_factors": 7634358.5,
    "reject_49": 7278185.5,
    "reuse_rest": 6517581.5
   },
   {
    "n": 100000,
    "two_factors": 76472647,
    "reject_49": 72801830,
    "reuse_rest": 65237275
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Math",
     "matematika.html"
    ],
    [
     "Random numbers",
     "slucajni-brojevi.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Digit by digit",
     "cifra-po-cifra.html"
    ],
    [
     "Rejection sampling",
     "uzorkovanje-odbacivanjem.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Matrix",
     "matrica.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "impl Fn",
     "impl-fn.html"
    ]
   ]
  ]
 ]
};
