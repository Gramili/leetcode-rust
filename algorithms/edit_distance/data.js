// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "band": "/// Stubac poravnanja: slovo prve i slovo druge reči. `None` je praznina:\n/// dole znači da se slovo izbacuje, a gore da se ubacuje.\npub type Column = (Option<char>, Option<char>);\n\n/// Cena polja van trake. Polovina, da dodavanje jedinice ne prelije broj.\nconst FAR: u32 = u32::MAX / 2;\n\npub fn edit_script(a: &str, b: &str) -> Vec<Column> {\n    // Znakovi, a ne bajtovi: č i š u tekstu zauzimaju po dva bajta.\n    let a: Vec<char> = a.chars().collect();\n    let b: Vec<char> = b.chars().collect();\n    let widest = a.len().min(b.len());\n    let mut extra = 0;\n    loop {\n        if let Some(script) = within(&a, &b, extra) {\n            return script;\n        }\n        // Dvostruko šira traka: svi raniji pokušaji zajedno koštaju\n        // otprilike koliko i poslednji.\n        extra = (2 * extra + 1).min(widest);\n    }\n}\n\n/// Spisak izmena, ako traka sa `extra` dodatnih dijagonala sa svake strane\n/// dokazuje da je najjeftiniji.\nfn within(a: &[char], b: &[char], extra: usize) -> Option<Vec<Column>> {\n    let (m, n) = (a.len(), b.len());\n    // Dijagonala polja je j - i. Put kreće sa 0, a završava na n - m, pa\n    // te dve i sve između njih moraju u traku.\n    let below = m.saturating_sub(n) + extra;\n    let beyond = n.saturating_sub(m) + extra;\n    // Jedno mesto više: poslednje u redu zauvek ostaje FAR, kao ograda.\n    let width = below + beyond + 2;\n    // Red pamti samo traku; polje (i, j) je na mestu j + below - i.\n    let mut cost = vec![FAR; (m + 1) * width];\n    for j in 0..=beyond.min(n) {\n        cost[j + below] = j as u32;\n    }\n    for i in 1..=m {\n        let (done, row) = cost.split_at_mut(i * width);\n        let above = &done[(i - 1) * width..];\n        let mut left = FAR;\n        for j in i.saturating_sub(below)..=(i + beyond).min(n) {\n            let c = j + below - i;\n            left = if j == 0 {\n                i as u32\n            } else {\n                // Redovi su pomereni za jedan, pa je polje gore levo na\n                // istom mestu c, a polje iznad na c + 1.\n                let pair = above[c] + u32::from(a[i - 1] != b[j - 1]);\n                pair.min(above[c + 1] + 1).min(left + 1)\n            };\n            row[c] = left;\n        }\n    }\n\n    // Ko izađe iz trake, mora da pređe bar `extra + 1` dijagonala viška i\n    // da se vrati. Takav put nije jeftiniji od limit + 1.\n    let total = cost[m * width + n + below - m];\n    let limit = m.abs_diff(n) + 2 * extra + 1;\n    if total as usize > limit && extra < m.min(n) {\n        return None;\n    }\n\n    // Povratak je isti kao kod cele tabele.\n    let (mut i, mut j) = (m, n);\n    let mut script = Vec::with_capacity(m + n);\n    while i > 0 || j > 0 {\n        let at = i * width + j + below - i;\n        let both = i > 0 && j > 0;\n        let fee = u32::from(both && a[i - 1] != b[j - 1]);\n        if both && cost[at] == cost[at - width] + fee {\n            i -= 1;\n            j -= 1;\n            script.push((Some(a[i]), Some(b[j])));\n        } else if i > 0 && cost[at] == cost[at - width + 1] + 1 {\n            i -= 1;\n            script.push((Some(a[i]), None));\n        } else {\n            j -= 1;\n            script.push((None, Some(b[j])));\n        }\n    }\n    script.reverse();\n    Some(script)\n}\n",
  "full_table": "/// Stubac poravnanja: slovo prve i slovo druge reči. `None` je praznina:\n/// dole znači da se slovo izbacuje, a gore da se ubacuje.\npub type Column = (Option<char>, Option<char>);\n\npub fn edit_script(a: &str, b: &str) -> Vec<Column> {\n    // Znakovi, a ne bajtovi: č i š u tekstu zauzimaju po dva bajta.\n    let a: Vec<char> = a.chars().collect();\n    let b: Vec<char> = b.chars().collect();\n    // Tabela je jedan niz; polje (i, j) je na mestu i * width + j. U njemu\n    // je cena prelaska sa prvih i slova reči a na prvih j slova reči b.\n    let width = b.len() + 1;\n    let mut cost = vec![0u32; (a.len() + 1) * width];\n    // Iz prazne reči se do j slova stiže sa j ubacivanja.\n    for (j, cell) in cost[..width].iter_mut().enumerate() {\n        *cell = j as u32;\n    }\n    for i in 1..=a.len() {\n        let (done, rest) = cost.split_at_mut(i * width);\n        let above = &done[(i - 1) * width..];\n        let row = &mut rest[..width];\n        // Do prazne reči se stiže izbacivanjem svih i slova.\n        row[0] = i as u32;\n        for j in 1..width {\n            // Poslednji stubac: par slova, ili praznina dole, ili gore.\n            let pair = above[j - 1] + u32::from(a[i - 1] != b[j - 1]);\n            row[j] = pair.min(above[j] + 1).min(row[j - 1] + 1);\n        }\n    }\n\n    // Povratak: u svakom polju se pita iz kog suseda je cena mogla doći.\n    let (mut i, mut j) = (a.len(), b.len());\n    let mut script = Vec::with_capacity(i + j);\n    while i > 0 || j > 0 {\n        let here = cost[i * width + j];\n        let both = i > 0 && j > 0;\n        let fee = u32::from(both && a[i - 1] != b[j - 1]);\n        if both && here == cost[(i - 1) * width + j - 1] + fee {\n            i -= 1;\n            j -= 1;\n            script.push((Some(a[i]), Some(b[j])));\n        } else if i > 0 && here == cost[(i - 1) * width + j] + 1 {\n            i -= 1;\n            script.push((Some(a[i]), None));\n        } else {\n            // Ostaje samo levi sused, jer je cena od nekog morala doći.\n            j -= 1;\n            script.push((None, Some(b[j])));\n        }\n    }\n    // Prvi je nađen poslednji stubac, pa se redosled okreće.\n    script.reverse();\n    script\n}\n",
  "hirschberg": "/// Stubac poravnanja: slovo prve i slovo druge reči. `None` je praznina:\n/// dole znači da se slovo izbacuje, a gore da se ubacuje.\npub type Column = (Option<char>, Option<char>);\n\npub fn edit_script(a: &str, b: &str) -> Vec<Column> {\n    // Znakovi, a ne bajtovi: č i š u tekstu zauzimaju po dva bajta.\n    let a: Vec<char> = a.chars().collect();\n    let b: Vec<char> = b.chars().collect();\n    let mut script = Vec::with_capacity(a.len() + b.len());\n    solve(&a, &b, &mut script);\n    script\n}\n\n/// Na kraj spiska dodaje stupce koji od `a` prave `b`, redom sleva.\nfn solve(a: &[char], b: &[char], script: &mut Vec<Column>) {\n    if b.is_empty() {\n        // Nema šta da se napravi, pa se sve što je ostalo izbacuje.\n        script.extend(a.iter().map(|&x| (Some(x), None)));\n        return;\n    }\n    if a.len() <= 1 {\n        // Jedino slovo ide naspram istog takvog, a ako ga nema, naspram\n        // prvog. Sva ostala slova reči b se ubacuju.\n        let x = a.first().copied();\n        let place = b.iter().position(|&y| Some(y) == x).unwrap_or(0);\n        for (j, &y) in b.iter().enumerate() {\n            script.push((if j == place { x } else { None }, Some(y)));\n        }\n        return;\n    }\n    let (top, bottom) = a.split_at(a.len() / 2);\n    let cut = crossing(top, bottom, b);\n    // Redovi su ovde već oslobođeni; pamti se samo mesto preseka.\n    let (left, right) = b.split_at(cut);\n    solve(top, left, script);\n    solve(bottom, right, script);\n}\n\n/// Koliko slova reči `b` pripada gornjoj polovini reči `a`.\nfn crossing(top: &[char], bottom: &[char], b: &[char]) -> usize {\n    // down[j]: cena od gornje polovine do prvih j slova.\n    let down = last_row(top.iter(), b.iter());\n    // up[k]: cena od donje polovine do poslednjih k slova. Obe reči se\n    // čitaju otpozadi, pa je to isti račun.\n    let up = last_row(bottom.iter().rev(), b.iter().rev());\n    // Svaki put negde prelazi sredinu. Najjeftiniji prelazi tamo gde je\n    // zbir dve polovine najmanji.\n    (0..=b.len())\n        .min_by_key(|&j| down[j] + up[b.len() - j])\n        .unwrap_or(0)\n}\n\n/// Poslednji red tabele; čuva se jedan red, koji se prepisuje u mestu.\nfn last_row<'a>(\n    a: impl Iterator<Item = &'a char>,\n    b: impl ExactSizeIterator<Item = &'a char> + Clone,\n) -> Vec<u32> {\n    let mut row: Vec<u32> = (0..=b.len() as u32).collect();\n    for x in a {\n        // `corner` je polje gore levo, pre nego što ga red pregazi.\n        let mut corner = row[0];\n        row[0] += 1;\n        let mut left = row[0];\n        for (cell, y) in row[1..].iter_mut().zip(b.clone()) {\n            let pair = corner + u32::from(x != y);\n            corner = *cell;\n            left = pair.min(corner + 1).min(left + 1);\n            *cell = left;\n        }\n    }\n    row\n}\n"
 },
 "bench": {
  "razlicite": [
   {
    "n": 10,
    "edits": 9,
    "full_table": 763.7,
    "full_table_mem": 772,
    "hirschberg": 1598.2,
    "hirschberg_mem": 376,
    "band": 1414.7,
    "band_mem": 992
   },
   {
    "n": 30,
    "edits": 27,
    "full_table": 3229.1,
    "full_table_mem": 4612,
    "hirschberg": 6545.2,
    "hirschberg_mem": 1016,
    "band": 6609.4,
    "band_mem": 4736
   },
   {
    "n": 100,
    "edits": 88,
    "full_table": 29113.7,
    "full_table_mem": 43236,
    "hirschberg": 48515.7,
    "hirschberg_mem": 3240,
    "band": 74928,
    "band_mem": 54144
   },
   {
    "n": 300,
    "edits": 272,
    "full_table": 264619.9,
    "full_table_mem": 369636,
    "hirschberg": 365592.8,
    "hirschberg_mem": 9640,
    "band": 822027.7,
    "band_mem": 623680
   },
   {
    "n": 1000,
    "edits": 887,
    "full_table": 3009027.5,
    "full_table_mem": 4032036,
    "hirschberg": 3749923.5,
    "hirschberg_mem": 32040,
    "band": 6301603.9,
    "band_mem": 4124128
   },
   {
    "n": 3000,
    "edits": 2638,
    "full_table": 30218591.3,
    "full_table_mem": 36096036,
    "hirschberg": 32878739,
    "hirschberg_mem": 96040,
    "band": 81125581,
    "band_mem": 49240416
   },
   {
    "n": 10000,
    "edits": 8807,
    "full_table": 387466589,
    "full_table_mem": 400320036,
    "hirschberg": 361550802,
    "hirschberg_mem": 320040,
    "band": 1210984439,
    "band_mem": 655665568
   }
  ],
  "slicne": [
   {
    "n": 10,
    "edits": 1,
    "full_table": 882.2,
    "full_table_mem": 772,
    "hirschberg": 1495.7,
    "hirschberg_mem": 376,
    "band": 612.6,
    "band_mem": 376
   },
   {
    "n": 30,
    "edits": 1,
    "full_table": 4013.9,
    "full_table_mem": 4464,
    "hirschberg": 6446.9,
    "hirschberg_mem": 984,
    "band": 937.2,
    "band_mem": 1116
   },
   {
    "n": 100,
    "edits": 2,
    "full_table": 28976.1,
    "full_table_mem": 43236,
    "hirschberg": 47705.2,
    "hirschberg_mem": 3240,
    "band": 2780.4,
    "band_mem": 4048
   },
   {
    "n": 300,
    "edits": 6,
    "full_table": 223364.8,
    "full_table_mem": 370848,
    "hirschberg": 364771.7,
    "hirschberg_mem": 9656,
    "band": 19400.8,
    "band_mem": 18076
   },
   {
    "n": 1000,
    "edits": 20,
    "full_table": 2279745.6,
    "full_table_mem": 4048100,
    "hirschberg": 3743358.8,
    "hirschberg_mem": 32120,
    "band": 251070.6,
    "band_mem": 168224
   },
   {
    "n": 3000,
    "edits": 60,
    "full_table": 23288206.7,
    "full_table_mem": 36108048,
    "hirschberg": 33832770.7,
    "hirschberg_mem": 96056,
    "band": 1768865.3,
    "band_mem": 852300
   },
   {
    "n": 10000,
    "edits": 193,
    "full_table": 313711720,
    "full_table_mem": 400320036,
    "hirschberg": 374774674,
    "hirschberg_mem": 320040,
    "band": 20268487,
    "band_mem": 10481056
   }
  ],
  "pomerene": [
   {
    "n": 10,
    "edits": 2,
    "full_table": 812.7,
    "full_table_mem": 772,
    "hirschberg": 1476.6,
    "hirschberg_mem": 376,
    "band": 752.1,
    "band_mem": 464
   },
   {
    "n": 30,
    "edits": 6,
    "full_table": 4072.5,
    "full_table_mem": 4612,
    "hirschberg": 6318.9,
    "hirschberg_mem": 1016,
    "band": 2234.1,
    "band_mem": 1760
   },
   {
    "n": 100,
    "edits": 20,
    "full_table": 29498.1,
    "full_table_mem": 43236,
    "hirschberg": 49626.1,
    "hirschberg_mem": 3240,
    "band": 23633.8,
    "band_mem": 15360
   },
   {
    "n": 300,
    "edits": 60,
    "full_table": 221388.2,
    "full_table_mem": 369636,
    "hirschberg": 380334.9,
    "hirschberg_mem": 9640,
    "band": 140467.2,
    "band_mem": 84288
   },
   {
    "n": 1000,
    "edits": 200,
    "full_table": 2257795.6,
    "full_table_mem": 4032036,
    "hirschberg": 3816150.9,
    "hirschberg_mem": 32040,
    "band": 1862429.4,
    "band_mem": 1049056
   },
   {
    "n": 3000,
    "edits": 600,
    "full_table": 23115311.3,
    "full_table_mem": 36096036,
    "hirschberg": 33650633.7,
    "hirschberg_mem": 96040,
    "band": 22092000.3,
    "band_mem": 12364128
   },
   {
    "n": 10000,
    "edits": 2000,
    "full_table": 304719047,
    "full_table_mem": 400320036,
    "hirschberg": 361987569,
    "hirschberg_mem": 320040,
    "band": 165535102,
    "band_mem": 82168224
   }
  ]
 },
 "concepts": []
};
