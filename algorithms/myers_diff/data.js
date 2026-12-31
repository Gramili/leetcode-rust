// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "lcs_table": "type Edit = (Option<usize>, Option<usize>);\n\npub fn diff(old: &[&str], new: &[&str]) -> Vec<Edit> {\n    let (n, m) = (old.len(), new.len());\n    // keep[x * width + y]: koliko redova dele ostaci old[x..] i new[y..].\n    // Poslednji red i poslednja kolona su prazni ostaci, dakle nule.\n    let width = m + 1;\n    let mut keep = vec![0_u32; (n + 1) * width];\n    for x in (0..n).rev() {\n        for y in (0..m).rev() {\n            let at = x * width + y;\n            keep[at] = if old[x] == new[y] {\n                // Isti redovi: uparivanje nikad ne može da pokvari ostatak.\n                keep[at + width + 1] + 1\n            } else {\n                // Bar jedan od ta dva reda ispada.\n                keep[at + width].max(keep[at + 1])\n            };\n        }\n    }\n\n    // Tabela gleda unapred, pa se i put čita od početka ka kraju.\n    let (mut x, mut y) = (0, 0);\n    let mut script = Vec::with_capacity(n + m);\n    while x < n || y < m {\n        let at = x * width + y;\n        if x < n && y < m && old[x] == new[y] {\n            script.push((Some(x), Some(y)));\n            x += 1;\n            y += 1;\n        } else if y == m || (x < n && keep[at + width] >= keep[at + 1]) {\n            // Kad je svejedno, prvo ide brisanje, pa umetanje.\n            script.push((Some(x), None));\n            x += 1;\n        } else {\n            script.push((None, Some(y)));\n            y += 1;\n        }\n    }\n    script\n}\n",
  "myers_linear": "type Edit = (Option<usize>, Option<usize>);\n/// Dokle je stigao talas od početka, i dokle talas od kraja.\ntype Far = [Vec<usize>; 2];\n\npub fn diff(old: &[&str], new: &[&str]) -> Vec<Edit> {\n    // Dva niza za ceo posao: svaki poziv ih koristi od početka.\n    let size = 2 * (old.len() + new.len()) + 3;\n    let mut far = [vec![0; size], vec![0; size]];\n    let mut script = Vec::with_capacity(old.len() + new.len());\n    solve(old, new, (0, 0), &mut far, &mut script);\n    script\n}\n\n/// Dopisuje izmene od `old` do `new`; `at` je mesto gde ovi delovi počinju\n/// u celim tekstovima.\nfn solve(\n    mut old: &[&str],\n    mut new: &[&str],\n    at: (usize, usize),\n    far: &mut Far,\n    script: &mut Vec<Edit>,\n) {\n    // Isti redovi na početku i na kraju su sigurno deo najkraćeg puta.\n    let same = |(a, b): &(&&str, &&str)| a == b;\n    let head = old.iter().zip(new).take_while(same).count();\n    (old, new) = (&old[head..], &new[head..]);\n    let tail = old.iter().rev().zip(new.iter().rev());\n    let tail = tail.take_while(same).count();\n    old = &old[..old.len() - tail];\n    new = &new[..new.len() - tail];\n    script.extend((0..head).map(|i| (Some(at.0 + i), Some(at.1 + i))));\n    let (left, top) = (at.0 + head, at.1 + head);\n\n    if old.is_empty() || new.is_empty() {\n        // Ostalo je samo brisanje ili samo umetanje, pa izbora nema.\n        script.extend((0..old.len()).map(|i| (Some(left + i), None)));\n        script.extend((0..new.len()).map(|i| (None, Some(top + i))));\n    } else {\n        let (x, y) = middle(old, new, far);\n        solve(&old[..x], &new[..y], (left, top), far, script);\n        solve(&old[x..], &new[y..], (left + x, top + y), far, script);\n    }\n    let (x, y) = (left + old.len(), top + new.len());\n    script.extend((0..tail).map(|i| (Some(x + i), Some(y + i))));\n}\n\n/// Tačka na najkraćem putu do koje ima pola izmena. Traži se sa oba kraja\n/// odjednom, dok se dva talasa ne sretnu.\nfn middle(old: &[&str], new: &[&str], far: &mut Far) -> (usize, usize) {\n    let (n, m) = (old.len(), new.len());\n    let zero = n + m + 1;\n    let slot = |k: isize| zero.wrapping_add_signed(k);\n    // Dijagonala na kojoj je cilj. Dijagonala k jednog talasa je\n    // dijagonala delta - k drugog, jer on broji od suprotnog ugla.\n    let delta = n as isize - m as isize;\n    // Drugi talas čita oba teksta od kraja.\n    let same = |x: usize, y: usize, from_end: bool| {\n        if from_end {\n            old[n - 1 - x] == new[m - 1 - y]\n        } else {\n            old[x] == new[y]\n        }\n    };\n    let [ahead, back] = far;\n    (ahead[slot(1)], back[slot(1)]) = (0, 0);\n\n    for d in 0.. {\n        for from_end in [false, true] {\n            let (mine, other) = if from_end {\n                (&mut *back, &*ahead)\n            } else {\n                (&mut *ahead, &*back)\n            };\n            for k in (-d..=d).step_by(2) {\n                let (left, right) = (mine[slot(k - 1)], mine[slot(k + 1)]);\n                let down = k == -d || (k != d && left < right);\n                let mut x = if down { right } else { left + 1 };\n                let mut y = x.wrapping_add_signed(-k);\n                while x < n && y < m && same(x, y, from_end) {\n                    x += 1;\n                    y += 1;\n                }\n                mine[slot(k)] = x;\n\n                // Drugi talas je na ovoj dijagonali bio samo ako je ista\n                // parnost i ako je dovoljno blizu.\n                let theirs = delta - k;\n                let reach = if from_end { d } else { d - 1 };\n                let met = theirs.abs() <= reach\n                    && (theirs - reach) % 2 == 0\n                    && x + other[slot(theirs)] >= n;\n                if met {\n                    return if from_end { (n - x, m - y) } else { (x, y) };\n                }\n            }\n        }\n    }\n    unreachable!(\"talasi se sretnu posle najviše (n + m + 1) / 2 krugova\")\n}\n",
  "myers_trace": "type Edit = (Option<usize>, Option<usize>);\n\npub fn diff(old: &[&str], new: &[&str]) -> Vec<Edit> {\n    let (n, m) = (old.len(), new.len());\n    // Dijagonala je x - y, i ide od -m do n. Pomak je prebacuje u indeks.\n    let zero = n + m + 1;\n    let slot = |k: isize| zero.wrapping_add_signed(k);\n    // far[k]: najveći x do kog se stiglo na dijagonali k.\n    let mut far = vec![0_usize; 2 * zero + 1];\n    // Stanje posle svakog kruga; po njemu se na kraju vraća unazad.\n    let mut rounds: Vec<Vec<usize>> = Vec::new();\n\n    'search: for d in 0..=(n + m) as isize {\n        // Posle d izmena se stoji na dijagonali iste parnosti kao d.\n        for k in (-d..=d).step_by(2) {\n            let mut x = if from_above(&far, slot(k), k, d) {\n                far[slot(k + 1)] // umetanje: x ostaje, y raste\n            } else {\n                far[slot(k - 1)] + 1 // brisanje: x raste\n            };\n            let mut y = x.wrapping_add_signed(-k);\n            // Zmija: isti redovi su besplatni, pa se klizi dok može.\n            while x < n && y < m && old[x] == new[y] {\n                x += 1;\n                y += 1;\n            }\n            far[slot(k)] = x;\n            if x >= n && y >= m {\n                break 'search;\n            }\n        }\n        rounds.push(far[slot(-d)..=slot(d)].to_vec());\n    }\n\n    let (mut x, mut y) = (n, m);\n    let mut script = Vec::with_capacity(n + m);\n    // Krug d se objašnjava stanjem posle kruga d - 1.\n    while let Some(before) = rounds.pop() {\n        let d = rounds.len() as isize + 1;\n        // U tom isečku je dijagonala 0 na mestu d - 1.\n        let slot = |k: isize| (k + d - 1) as usize;\n        let k = x as isize - y as isize;\n        let shorter = |a, b| before[slot(a)] < before[slot(b)];\n        let down = k == -d || (k != d && shorter(k - 1, k + 1));\n        let from = if down { k + 1 } else { k - 1 };\n        let start = before[slot(from)] + usize::from(!down);\n        // Prvo zmija unazad, pa jedna izmena ispred nje.\n        while x > start {\n            x -= 1;\n            y -= 1;\n            script.push((Some(x), Some(y)));\n        }\n        if down {\n            y -= 1;\n            script.push((None, Some(y)));\n        } else {\n            x -= 1;\n            script.push((Some(x), None));\n        }\n    }\n    // Ostaje zmija iz kruga 0, od samog početka.\n    script.extend((0..x).rev().map(|i| (Some(i), Some(i))));\n    script.reverse();\n    script\n}\n\n/// Da li se na dijagonalu k stiže umetanjem, sa dijagonale k + 1? Uzima se\n/// ona susedna dijagonala sa koje se stiže dalje.\nfn from_above(far: &[usize], at: usize, k: isize, d: isize) -> bool {\n    k == -d || (k != d && far[at - 1] < far[at + 1])\n}\n"
 },
 "bench": {
  "malo": [
   {
    "n": 10,
    "lcs_table": 633,
    "lcs_table_mem": 1124,
    "myers_trace": 319,
    "myers_trace_mem": 1112,
    "myers_linear": 290,
    "myers_linear_mem": 1328,
    "edits": 1.9
   },
   {
    "n": 30,
    "lcs_table": 3493,
    "lcs_table_mem": 5764,
    "myers_trace": 542,
    "myers_trace_mem": 3032,
    "myers_linear": 508,
    "myers_linear_mem": 3888,
    "edits": 1.8
   },
   {
    "n": 100,
    "lcs_table": 31047,
    "lcs_table_mem": 47204,
    "myers_trace": 1122,
    "myers_trace_mem": 9752,
    "myers_linear": 1038,
    "myers_linear_mem": 12848,
    "edits": 1.9
   },
   {
    "n": 300,
    "lcs_table": 266786,
    "lcs_table_mem": 381604,
    "myers_trace": 3727,
    "myers_trace_mem": 29304,
    "myers_linear": 6648,
    "myers_linear_mem": 38448,
    "edits": 6
   },
   {
    "n": 1000,
    "lcs_table": 3064717,
    "lcs_table_mem": 4072004,
    "myers_trace": 13214,
    "myers_trace_mem": 98456,
    "myers_linear": 40502,
    "myers_linear_mem": 128048,
    "edits": 18
   },
   {
    "n": 3000,
    "lcs_table": 32701213,
    "lcs_table_mem": 36216004,
    "myers_trace": 49142,
    "myers_trace_mem": 312888,
    "myers_linear": 197317,
    "myers_linear_mem": 384048,
    "edits": 54
   },
   {
    "n": 10000,
    "lcs_table": null,
    "myers_trace": 304096,
    "myers_trace_mem": 1267256,
    "myers_linear": 976800,
    "myers_linear_mem": 1280048,
    "edits": 194
   }
  ],
  "petina": [
   {
    "n": 10,
    "lcs_table": 644,
    "lcs_table_mem": 1124,
    "myers_trace": 443,
    "myers_trace_mem": 1208,
    "myers_linear": 505,
    "myers_linear_mem": 1328,
    "edits": 3.5
   },
   {
    "n": 30,
    "lcs_table": 3513,
    "lcs_table_mem": 5764,
    "myers_trace": 1419,
    "myers_trace_mem": 3608,
    "myers_linear": 2575,
    "myers_linear_mem": 3888,
    "edits": 9.9
   },
   {
    "n": 100,
    "lcs_table": 31210,
    "lcs_table_mem": 47204,
    "myers_trace": 7467,
    "myers_trace_mem": 16664,
    "myers_linear": 15392,
    "myers_linear_mem": 12848,
    "edits": 33.5
   },
   {
    "n": 300,
    "lcs_table": 265581,
    "lcs_table_mem": 381604,
    "myers_trace": 45775,
    "myers_trace_mem": 105624,
    "myers_linear": 81103,
    "myers_linear_mem": 38448,
    "edits": 99.6
   },
   {
    "n": 1000,
    "lcs_table": 3058455,
    "lcs_table_mem": 4072004,
    "myers_trace": 457062,
    "myers_trace_mem": 1077144,
    "myers_linear": 635521,
    "myers_linear_mem": 128048,
    "edits": 344
   },
   {
    "n": 3000,
    "lcs_table": 32341548,
    "lcs_table_mem": 36216004,
    "myers_trace": 3574806,
    "myers_trace_mem": 7654712,
    "myers_linear": 4097734,
    "myers_linear_mem": 384048,
    "edits": 958
   },
   {
    "n": 10000,
    "lcs_table": null,
    "myers_trace": null,
    "myers_linear": 44610658,
    "myers_linear_mem": 1280048,
    "edits": 3272
   }
  ],
  "razliciti": [
   {
    "n": 10,
    "lcs_table": 503,
    "lcs_table_mem": 1124,
    "myers_trace": 1885,
    "myers_trace_mem": 4952,
    "myers_linear": 1757,
    "myers_linear_mem": 1328,
    "edits": 15.8
   },
   {
    "n": 30,
    "lcs_table": 3163,
    "lcs_table_mem": 5764,
    "myers_trace": 9872,
    "myers_trace_mem": 21368,
    "myers_linear": 12014,
    "myers_linear_mem": 3888,
    "edits": 44.6
   },
   {
    "n": 100,
    "lcs_table": 30033,
    "lcs_table_mem": 47204,
    "myers_trace": 82285,
    "myers_trace_mem": 168120,
    "myers_linear": 102544,
    "myers_linear_mem": 12848,
    "edits": 140.5
   },
   {
    "n": 300,
    "lcs_table": 267090,
    "lcs_table_mem": 381604,
    "myers_trace": 668310,
    "myers_trace_mem": 1359800,
    "myers_linear": 748281,
    "myers_linear_mem": 38448,
    "edits": 419
   },
   {
    "n": 1000,
    "lcs_table": 3026189,
    "lcs_table_mem": 4072004,
    "myers_trace": 13553683,
    "myers_trace_mem": 15601976,
    "myers_linear": 7654691,
    "myers_linear_mem": 128048,
    "edits": 1400.7
   },
   {
    "n": 3000,
    "lcs_table": 32255508,
    "lcs_table_mem": 36216004,
    "myers_trace": 120591001,
    "myers_trace_mem": 138796344,
    "myers_linear": 66612507,
    "myers_linear_mem": 384048,
    "edits": 4158
   },
   {
    "n": 10000,
    "lcs_table": null,
    "myers_trace": null,
    "myers_linear": 734499305,
    "myers_linear_mem": 1280048,
    "edits": 13838
   }
  ]
 },
 "concepts": []
};
