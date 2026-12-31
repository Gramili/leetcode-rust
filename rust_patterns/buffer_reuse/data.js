// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "by_lines": "use std::io::{self, BufRead};\n\n/// Koliko redova počinje sa ERR.\npub fn errors(log: impl BufRead) -> io::Result<usize> {\n    let mut count = 0;\n    // Svaki krug donosi nov String, bez znaka za kraj reda.\n    for line in log.lines() {\n        if line?.starts_with(\"ERR\") {\n            count += 1;\n        }\n    }\n    Ok(count)\n}\n",
  "no_clear": "use std::io::{self, BufRead};\n\n/// Koliko redova počinje sa ERR. POGREŠNO: bafer se ne prazni.\npub fn errors(mut log: impl BufRead) -> io::Result<usize> {\n    let mut count = 0;\n    let mut line = String::new();\n    // Nula pročitanih bajtova znači kraj.\n    while log.read_line(&mut line)? > 0 {\n        // Ovde line sadrži sve dosadašnje redove, a ne samo poslednji.\n        if line.starts_with(\"ERR\") {\n            count += 1;\n        }\n    }\n    Ok(count)\n}\n",
  "reused": "use std::io::{self, BufRead};\n\n/// Koliko redova počinje sa ERR.\npub fn errors(mut log: impl BufRead) -> io::Result<usize> {\n    let mut count = 0;\n    let mut line = String::new();\n    loop {\n        // Prvo pražnjenje, da ga nijedan continue niže ne preskoči.\n        line.clear();\n        // Čitanje dopisuje na kraj; nula bajtova znači kraj ulaza.\n        if log.read_line(&mut line)? == 0 {\n            return Ok(count);\n        }\n        if line.starts_with(\"ERR\") {\n            count += 1;\n        }\n    }\n}\n",
  "whole": "use std::io::{self, BufRead};\n\n/// Koliko redova počinje sa ERR.\npub fn errors(mut log: impl BufRead) -> io::Result<usize> {\n    let mut text = String::new();\n    // Ceo ulaz odjednom; mora da stane u memoriju.\n    log.read_to_string(&mut text)?;\n    // Redovi su pogledi u text, bez svojih slova.\n    Ok(text.lines().filter(|line| line.starts_with(\"ERR\")).count())\n}\n"
 },
 "bench": {
  "kratki": [
   {
    "n": 10,
    "by_lines": 802.9,
    "no_clear": 616.5,
    "reused": 449.9,
    "whole": 305.1
   },
   {
    "n": 100,
    "by_lines": 7121.8,
    "no_clear": 3963,
    "reused": 3529.4,
    "whole": 2182.4
   },
   {
    "n": 1000,
    "by_lines": 70305.4,
    "no_clear": 34851,
    "reused": 34414.5,
    "whole": 20508.3
   },
   {
    "n": 10000,
    "by_lines": 705235.7,
    "no_clear": 346188.4,
    "reused": 343510.6,
    "whole": 209014.9
   },
   {
    "n": 100000,
    "by_lines": 7019821,
    "no_clear": 3464236.5,
    "reused": 3475986.8,
    "whole": 2333684
   }
  ],
  "dugi": [
   {
    "n": 10,
    "by_lines": 1158.3,
    "no_clear": 988.4,
    "reused": 813.8,
    "whole": 584
   },
   {
    "n": 100,
    "by_lines": 10916.2,
    "no_clear": 7438.7,
    "reused": 7021.9,
    "whole": 5000.3
   },
   {
    "n": 1000,
    "by_lines": 110311.1,
    "no_clear": 73684.9,
    "reused": 71982.6,
    "whole": 55553.6
   },
   {
    "n": 10000,
    "by_lines": 1127444.8,
    "no_clear": 742424.3,
    "reused": 734475.9,
    "whole": 860637.9
   },
   {
    "n": 100000,
    "by_lines": 12063650,
    "no_clear": 8953002,
    "reused": 8112993,
    "whole": 8836373
   }
  ]
 },
 "concepts": []
};
