// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "cycle": "/// Petlja se završava jer modul 1337 nije deljiv kvadratom prostog broja.\npub fn super_pow(a: i32, b: Vec<i32>) -> i32 {\n    const M: i32 = 1337;\n    let first = a % M;\n    // circle[i] je a na i + 1; nulti stepen ne mora da bude u krugu\n    let mut circle = vec![first];\n    let mut next = first * first % M;\n    while next != first {\n        circle.push(next);\n        next = next * first % M;\n    }\n    let len = circle.len();\n    // ostatak izložioca pri deljenju dužinom kruga, cifru po cifru\n    let rest = b.iter().fold(0, |rest, &d| (rest * 10 + d as usize) % len);\n    // izložilac 1 je na mestu 0, a ostatak 0 znači poslednje mesto\n    circle[(rest + len - 1) % len]\n}\n",
  "decimal_power": "/// Pet množenja po cifri, kolika god ona bila.\npub fn super_pow(a: i32, b: Vec<i32>) -> i32 {\n    const M: i32 = 1337;\n    let a = a % M;\n    // powers[d] je a na d, za svaku moguću cifru\n    let mut powers = [1; 10];\n    for d in 1..10 {\n        powers[d] = powers[d - 1] * a % M;\n    }\n    let mut result = 1;\n    for digit in b {\n        // deseti stepen preko kvadrata, jer je 10 = 8 + 2\n        let second = result * result % M;\n        let fourth = second * second % M;\n        let eighth = fourth * fourth % M;\n        let tenth = eighth * second % M;\n        result = tenth * powers[digit as usize] % M;\n    }\n    result\n}\n",
  "euler": "/// Cifre se samo čitaju; množi se tek na kraju, najviše 22 puta.\npub fn super_pow(a: i32, b: Vec<i32>) -> i32 {\n    const M: i32 = 1337; // 7 · 191\n    const PHI: i32 = 1140; // 6 · 190\n    let mut exponent = 0;\n    for digit in b {\n        exponent = (exponent * 10 + digit) % PHI;\n    }\n    // b nije nula, pa ostatak 0 znači pun krug. Stepen nula bi dao 1, a\n    // za osnovu deljivu sa 7 ili 191 to nije tačno\n    if exponent == 0 {\n        exponent = PHI;\n    }\n    let (mut square, mut result) = (a % M, 1);\n    while exponent > 0 {\n        // množi se uvek, makar jedinicom: bitovi izložioca su nasumični,\n        // pa bi procesor grananje oko množenja često pogrešno predvideo\n        let factor = [1, square][(exponent & 1) as usize];\n        result = result * factor % M;\n        square = square * square % M;\n        exponent >>= 1;\n    }\n    result\n}\n",
  "one_by_one": "/// `result` je a na onoliko koliko piše u pročitanim ciframa.\npub fn super_pow(a: i32, b: Vec<i32>) -> i32 {\n    const M: i32 = 1337;\n    // posle ovoga je svaki činilac ispod 1337, a proizvod ispod 1,8 miliona\n    let a = a % M;\n    let mut result = 1;\n    for digit in b {\n        // nova cifra: izložilac e postaje 10 · e + digit\n        let shorter = result;\n        result = 1;\n        for _ in 0..10 {\n            result = result * shorter % M;\n        }\n        for _ in 0..digit {\n            result = result * a % M;\n        }\n    }\n    result\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 1,
    "one_by_one": 54.3,
    "decimal_power": 40.8,
    "cycle": 1607.5,
    "euler": 24.3
   },
   {
    "n": 2,
    "one_by_one": 113.5,
    "decimal_power": 50,
    "cycle": 1598.9,
    "euler": 42.4
   },
   {
    "n": 3,
    "one_by_one": 173.2,
    "decimal_power": 66.1,
    "cycle": 1616.5,
    "euler": 61.7
   },
   {
    "n": 5,
    "one_by_one": 293.5,
    "decimal_power": 103.2,
    "cycle": 1624,
    "euler": 72
   },
   {
    "n": 10,
    "one_by_one": 589.2,
    "decimal_power": 196.2,
    "cycle": 1676.6,
    "euler": 97.3
   },
   {
    "n": 30,
    "one_by_one": 1771.9,
    "decimal_power": 569.9,
    "cycle": 1828.7,
    "euler": 198.2
   },
   {
    "n": 100,
    "one_by_one": 5912.2,
    "decimal_power": 1882,
    "cycle": 2404.6,
    "euler": 554.8
   },
   {
    "n": 300,
    "one_by_one": 17741.3,
    "decimal_power": 5632.2,
    "cycle": 3987.3,
    "euler": 1571.7
   },
   {
    "n": 1000,
    "one_by_one": 59144.5,
    "decimal_power": 18757.7,
    "cycle": 9576.9,
    "euler": 5139.8
   },
   {
    "n": 2000,
    "one_by_one": 118293.7,
    "decimal_power": 37508.4,
    "cycle": 17419.1,
    "euler": 10243.8
   }
  ],
  "nines": [
   {
    "n": 1,
    "one_by_one": 72.9,
    "decimal_power": 40.5,
    "cycle": 1602.1,
    "euler": 27.2
   },
   {
    "n": 2,
    "one_by_one": 152.6,
    "decimal_power": 52.3,
    "cycle": 1607.8,
    "euler": 46
   },
   {
    "n": 3,
    "one_by_one": 232.5,
    "decimal_power": 69.5,
    "cycle": 1614.9,
    "euler": 64.4
   },
   {
    "n": 5,
    "one_by_one": 391.9,
    "decimal_power": 106.7,
    "cycle": 1628.4,
    "euler": 74
   },
   {
    "n": 10,
    "one_by_one": 791.4,
    "decimal_power": 199.8,
    "cycle": 1668,
    "euler": 99.6
   },
   {
    "n": 30,
    "one_by_one": 2388.2,
    "decimal_power": 573.4,
    "cycle": 1829.3,
    "euler": 200.7
   },
   {
    "n": 100,
    "one_by_one": 7978.9,
    "decimal_power": 1887.1,
    "cycle": 2392.3,
    "euler": 557.4
   },
   {
    "n": 300,
    "one_by_one": 23952.6,
    "decimal_power": 5635.1,
    "cycle": 3998,
    "euler": 1576.1
   },
   {
    "n": 1000,
    "one_by_one": 79859.6,
    "decimal_power": 18763.1,
    "cycle": 9564,
    "euler": 5142.2
   },
   {
    "n": 2000,
    "one_by_one": 159730.8,
    "decimal_power": 37511.4,
    "cycle": 17455.2,
    "euler": 10222.4
   }
  ],
  "short_cycle": [
   {
    "n": 1,
    "one_by_one": 54.3,
    "decimal_power": 40.9,
    "cycle": 146.2,
    "euler": 24.4
   },
   {
    "n": 2,
    "one_by_one": 113.9,
    "decimal_power": 50,
    "cycle": 153.5,
    "euler": 42.4
   },
   {
    "n": 3,
    "one_by_one": 173.2,
    "decimal_power": 66.3,
    "cycle": 160.1,
    "euler": 61.6
   },
   {
    "n": 5,
    "one_by_one": 293.3,
    "decimal_power": 103.1,
    "cycle": 174.2,
    "euler": 72.2
   },
   {
    "n": 10,
    "one_by_one": 589.9,
    "decimal_power": 196.3,
    "cycle": 214,
    "euler": 97.3
   },
   {
    "n": 30,
    "one_by_one": 1771.5,
    "decimal_power": 569.9,
    "cycle": 371.7,
    "euler": 198.2
   },
   {
    "n": 100,
    "one_by_one": 5910.3,
    "decimal_power": 1881.9,
    "cycle": 922.3,
    "euler": 554.6
   },
   {
    "n": 300,
    "one_by_one": 17738.8,
    "decimal_power": 5633.4,
    "cycle": 2517.5,
    "euler": 1571.1
   },
   {
    "n": 1000,
    "one_by_one": 59150.3,
    "decimal_power": 18757.7,
    "cycle": 8055.3,
    "euler": 5139.5
   },
   {
    "n": 2000,
    "one_by_one": 118282,
    "decimal_power": 37510.7,
    "cycle": 15954.9,
    "euler": 10236.4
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
     "Modular arithmetic",
     "modularna-aritmetika.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Cycle and stride",
     "ciklus-i-korak.html"
    ],
    [
     "Digit by digit",
     "cifra-po-cifra.html"
    ],
    [
     "Euler's theorem",
     "ojlerova-teorema.html"
    ],
    [
     "Fast exponentiation",
     "brzo-stepenovanje.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Array",
     "niz.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "const",
     "const.html"
    ],
    [
     "fold",
     "fold.html"
    ]
   ]
  ]
 ]
};
