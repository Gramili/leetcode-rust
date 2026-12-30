// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "one_pass": "pub fn valid_ip_address(query_ip: String) -> String {\n    fn scan(text: &[u8]) -> Option<&'static str> {\n        // Prvi razdvajač odredi vrstu; 0 znači da ga još nije bilo.\n        let mut kind = 0;\n        let mut closed = 0;\n        // Trenutni deo: dužina, vrednost, i ima li slova a do f.\n        let (mut len, mut value, mut letters) = (0_u32, 0_u32, false);\n        for &byte in text {\n            match byte {\n                b'0'..=b'9' => {\n                    len += 1;\n                    value = value * 10 + u32::from(byte - b'0');\n                }\n                b'a'..=b'f' | b'A'..=b'F' => {\n                    len += 1;\n                    letters = true;\n                }\n                b'.' | b':' => {\n                    if kind != 0 && kind != byte {\n                        return None;\n                    }\n                    kind = byte;\n                    if !fits(kind, len, value, letters) {\n                        return None;\n                    }\n                    closed += 1;\n                    (len, value, letters) = (0, 0, false);\n                }\n                _ => return None,\n            }\n            // Nijedna vrsta nema deo duži od četiri. Izlaz odmah ovde\n            // znači i da `value` nikad ne pređe 99.999.\n            if len > 4 {\n                return None;\n            }\n        }\n        // Iza poslednjeg dela nema razdvajača, pa se zatvara posebno.\n        if !fits(kind, len, value, letters) {\n            return None;\n        }\n        match (kind, closed) {\n            (b'.', 3) => Some(\"IPv4\"),\n            (b':', 7) => Some(\"IPv6\"),\n            _ => None,\n        }\n    }\n    /// Da li je završen deo ispravan za datu vrstu adrese?\n    fn fits(kind: u8, len: u32, value: u32, letters: bool) -> bool {\n        if kind == b':' {\n            return len > 0;\n        }\n        // Broj bez suvišnih nula ima tačno ovoliko cifara. Prazan deo i\n        // vodeća nula zato padaju na istom poređenju.\n        let digits = 1 + u32::from(value > 9) + u32::from(value > 99);\n        !letters && value <= 255 && len == digits\n    }\n    scan(query_ip.as_bytes()).unwrap_or(\"Neither\").to_string()\n}\n",
  "split_parts": "pub fn valid_ip_address(query_ip: String) -> String {\n    // Deo IPv4 adrese: 0 do 255, bez suvišne nule na početku.\n    let decimal = |part: &str| {\n        // Dužina ide prva: posle nje broj ima najviše tri cifre, pa\n        // čitanje ne može da se prelije.\n        (1..=3).contains(&part.len())\n            && part.bytes().all(|b| b.is_ascii_digit())\n            && (part.len() == 1 || !part.starts_with('0'))\n            && part.parse::<u16>().is_ok_and(|value| value <= 255)\n    };\n    // Deo IPv6 adrese: jedna do četiri heksadecimalne cifre.\n    let hex = |part: &str| {\n        // Nule na početku ovde ne smetaju.\n        let digits = part.bytes().all(|b| b.is_ascii_hexdigit());\n        digits && (1..=4).contains(&part.len())\n    };\n    // `split` čuva i prazne delove, pa se tačka na kraju ili dve\n    // dvotačke zaredom vide kao prazan tekst.\n    let parts = |mark: char| query_ip.split(mark);\n    let answer = if parts('.').count() == 4 && parts('.').all(decimal) {\n        \"IPv4\"\n    } else if parts(':').count() == 8 && parts(':').all(hex) {\n        \"IPv6\"\n    } else {\n        \"Neither\"\n    };\n    answer.to_string()\n}\n",
  "std_types": "use std::net::{Ipv4Addr, Ipv6Addr};\n\npub fn valid_ip_address(query_ip: String) -> String {\n    // Za IPv4 su pravila ista: četiri broja do 255, bez vodećih nula.\n    let v4 = query_ip.parse::<Ipv4Addr>().is_ok();\n    // IPv6 u biblioteci sme da se skrati: \"::\" zamenjuje niz nula.\n    let short = query_ip.contains(\"::\");\n    // Sme i da se završi kao IPv4: \"::ffff:1.2.3.4\".\n    let mixed = query_ip.contains('.');\n    let answer = if v4 {\n        \"IPv4\"\n    } else if !short && !mixed && query_ip.parse::<Ipv6Addr>().is_ok() {\n        \"IPv6\"\n    } else {\n        \"Neither\"\n    };\n    answer.to_string()\n}\n"
 },
 "bench": {
  "v4": [
   {
    "n": 7,
    "split_parts": 121.4,
    "one_pass": 53.7,
    "std_types": 62
   },
   {
    "n": 9,
    "split_parts": 138.1,
    "one_pass": 66.2,
    "std_types": 79.7
   },
   {
    "n": 11,
    "split_parts": 150,
    "one_pass": 71.2,
    "std_types": 81.9
   },
   {
    "n": 13,
    "split_parts": 147.1,
    "one_pass": 71.2,
    "std_types": 81.2
   },
   {
    "n": 15,
    "split_parts": 142.5,
    "one_pass": 65.9,
    "std_types": 74.9
   }
  ],
  "v6": [
   {
    "n": 15,
    "split_parts": 235.1,
    "one_pass": 90.3,
    "std_types": 200.4
   },
   {
    "n": 23,
    "split_parts": 377,
    "one_pass": 146.6,
    "std_types": 248.9
   },
   {
    "n": 31,
    "split_parts": 437,
    "one_pass": 180,
    "std_types": 277.3
   },
   {
    "n": 39,
    "split_parts": 380.8,
    "one_pass": 177.1,
    "std_types": 251.3
   }
  ],
  "late": [
   {
    "n": 15,
    "split_parts": 228.6,
    "one_pass": 86.8,
    "std_types": 194.6
   },
   {
    "n": 23,
    "split_parts": 370.4,
    "one_pass": 144.1,
    "std_types": 248.2
   },
   {
    "n": 31,
    "split_parts": 428.5,
    "one_pass": 177.7,
    "std_types": 274.4
   },
   {
    "n": 39,
    "split_parts": 375.2,
    "one_pass": 179.5,
    "std_types": 243.7
   }
  ],
  "digits": [
   {
    "n": 15,
    "split_parts": 71.7,
    "one_pass": 41.7,
    "std_types": 89.9
   },
   {
    "n": 39,
    "split_parts": 73.9,
    "one_pass": 41.4,
    "std_types": 76.2
   },
   {
    "n": 100,
    "split_parts": 81.7,
    "one_pass": 42.4,
    "std_types": 91.1
   },
   {
    "n": 1000,
    "split_parts": 267.5,
    "one_pass": 53.3,
    "std_types": 228.5
   },
   {
    "n": 10000,
    "split_parts": 1836.8,
    "one_pass": 72.9,
    "std_types": 1574.5
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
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
     "Finite automaton",
     "konacni-automat.html"
    ],
    [
     "Simulation",
     "simulacija.html"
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
   [
    [
     "any and all",
     "any-i-all.html"
    ],
    [
     "as_bytes",
     "as-bytes.html"
    ],
    [
     "IpAddr",
     "ipaddr.html"
    ],
    [
     "is_ascii_alphanumeric",
     "is-ascii-alphanumeric.html"
    ],
    [
     "match",
     "match.html"
    ],
    [
     "parse",
     "parse.html"
    ],
    [
     "split",
     "split.html"
    ]
   ]
  ]
 ]
};
