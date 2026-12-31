// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "counting": "pub fn sort<T: Copy>(v: &mut [T], key: impl Fn(&T) -> i32) {\n    let Some(min) = v.iter().map(&key).min() else {\n        return; // prazan niz\n    };\n    let max = v.iter().map(&key).max().unwrap_or(min);\n    // Razlika dva i32 ne staje uvek u i32, a u u32 staje.\n    let range = max.abs_diff(min) as usize + 1;\n    let slot = |x: &T| key(x).abs_diff(min) as usize;\n\n    // Broji se u polje posle svog: tako zbir daje samo manje.\n    let mut start = vec![0usize; range + 1];\n    for x in v.iter() {\n        start[slot(x) + 1] += 1;\n    }\n    // Posle zbira je start[s] broj članova sa manjim ključem.\n    for s in 1..=range {\n        start[s] += start[s - 1];\n    }\n    // Redom sa ulaza, pa jednaki ostaju kako su stigli.\n    let input = v.to_vec();\n    for x in &input {\n        let at = &mut start[slot(x)];\n        v[*at] = *x;\n        *at += 1;\n    }\n}\n",
  "lsd": "pub fn sort<T: Copy>(v: &mut [T], key: impl Fn(&T) -> i32) {\n    let n = v.len();\n    // Okrenut bit znaka stavlja negativne ispred pozitivnih.\n    let bytes = |x: &T| (key(x) ^ i32::MIN).to_le_bytes();\n\n    // Brojači za sve četiri cifre odjednom: red članova ne menja zbir.\n    let mut count = [[0usize; 256]; 4];\n    for x in v.iter() {\n        for (d, byte) in bytes(x).into_iter().enumerate() {\n            count[d][usize::from(byte)] += 1;\n        }\n    }\n\n    let mut spare = v.to_vec();\n    let (mut from, mut to) = (v, &mut spare[..]);\n    let mut in_spare = false;\n    // Od najniže cifre ka najvišoj.\n    for (d, free) in count.iter_mut().enumerate() {\n        // Svi imaju istu cifru: prolaz ne bi pomerio ništa.\n        if free.contains(&n) {\n            continue;\n        }\n        // Broj članova sa manjom cifrom je mesto prvog sa ovom.\n        let mut next = 0;\n        for slot in free.iter_mut() {\n            let have = std::mem::replace(slot, next);\n            next += have;\n        }\n        // Redom sleva: ista cifra zadržava red iz ranijih prolaza.\n        for x in from.iter() {\n            let at = &mut free[usize::from(bytes(x)[d])];\n            to[*at] = *x;\n            *at += 1;\n        }\n        // Izlaz ovog prolaza je ulaz sledećeg.\n        std::mem::swap(&mut from, &mut to);\n        in_spare = !in_spare;\n    }\n    // Posle neparnog broja prolaza rezultat je u pomoćnom nizu.\n    if in_spare {\n        to.copy_from_slice(from);\n    }\n}\n",
  "msd": "pub fn sort<T: Copy>(v: &mut [T], key: impl Fn(&T) -> i32) {\n    let bits = |x: &T| (key(x) ^ i32::MIN) as u32;\n    let mut spare = v.to_vec();\n    split(v, &mut spare, 24, &bits);\n}\n\n/// Ispod ove dužine 256 brojača košta više od običnog umetanja.\nconst SHORT: usize = 32;\n\nfn split<T: Copy, F>(v: &mut [T], spare: &mut [T], shift: u32, bits: &F)\nwhere\n    F: Fn(&T) -> u32,\n{\n    if v.len() <= SHORT {\n        return insert(v, bits);\n    }\n    let digit = |x: &T| (bits(x) >> shift & 0xFF) as usize;\n    // Grupa d zauzima mesta od edge[d] do edge[d + 1].\n    let mut edge = [0usize; 257];\n    for x in v.iter() {\n        edge[digit(x) + 1] += 1;\n    }\n    for d in 0..256 {\n        edge[d + 1] += edge[d];\n    }\n    let mut free = edge;\n    for x in v.iter() {\n        let d = digit(x);\n        spare[free[d]] = *x;\n        free[d] += 1;\n    }\n    v.copy_from_slice(spare);\n    // Posle najniže cifre su u grupi samo jednaki ključevi.\n    if shift == 0 {\n        return;\n    }\n    for d in 0..256 {\n        let group = edge[d]..edge[d + 1];\n        // Grupe se više ne mešaju, pa svaka ide za sebe.\n        split(&mut v[group.clone()], &mut spare[group], shift - 8, bits);\n    }\n}\n\n/// Obično stabilno umetanje, za kratke grupe.\nfn insert<T: Copy>(v: &mut [T], bits: &impl Fn(&T) -> u32) {\n    for i in 1..v.len() {\n        let x = v[i];\n        let mut hole = i;\n        while hole > 0 && bits(&v[hole - 1]) > bits(&x) {\n            v[hole] = v[hole - 1];\n            hole -= 1;\n        }\n        v[hole] = x;\n    }\n}\n"
 },
 "bench": {
  "milion": [
   {
    "n": 10,
    "counting": 1907718.1,
    "lsd": 771.3,
    "msd": 93.7,
    "std": 71.1,
    "std_unstable": 72
   },
   {
    "n": 30,
    "counting": 2143432.7,
    "lsd": 922.3,
    "msd": 383.5,
    "std": 276.4,
    "std_unstable": 164.2
   },
   {
    "n": 100,
    "counting": 2240049.8,
    "lsd": 1515.1,
    "msd": 3505.9,
    "std": 1217.2,
    "std_unstable": 796.9
   },
   {
    "n": 300,
    "counting": 2267774.2,
    "lsd": 2948.1,
    "msd": 7013.5,
    "std": 4179.4,
    "std_unstable": 2858.6
   },
   {
    "n": 1000,
    "counting": 2422410.4,
    "lsd": 9217,
    "msd": 30370.8,
    "std": 16452.2,
    "std_unstable": 10984.3
   },
   {
    "n": 3000,
    "counting": 2393005.6,
    "lsd": 26724.6,
    "msd": 57612.2,
    "std": 53189.9,
    "std_unstable": 37002.4
   },
   {
    "n": 10000,
    "counting": 2633411.7,
    "lsd": 91768.2,
    "msd": 165978.5,
    "std": 196622,
    "std_unstable": 139767.5
   },
   {
    "n": 100000,
    "counting": 5288116.3,
    "lsd": 970742.4,
    "msd": 2063442.3,
    "std": 2328442,
    "std_unstable": 1699273.3
   },
   {
    "n": 1000000,
    "counting": 42874345.7,
    "lsd": 11491743.7,
    "msd": 15792216.7,
    "std": 28192829.7,
    "std_unstable": 20263792.7
   }
  ],
  "uzak": [
   {
    "n": 10,
    "counting": 1803.3,
    "lsd": 608.5,
    "msd": 102.2,
    "std": 72.3,
    "std_unstable": 71.8
   },
   {
    "n": 30,
    "counting": 2219.3,
    "lsd": 716.3,
    "msd": 376.2,
    "std": 274.9,
    "std_unstable": 169.7
   },
   {
    "n": 100,
    "counting": 2524.9,
    "lsd": 1683.3,
    "msd": 5780,
    "std": 1521.2,
    "std_unstable": 799.7
   },
   {
    "n": 300,
    "counting": 3151.4,
    "lsd": 2420.1,
    "msd": 7851.7,
    "std": 4632.8,
    "std_unstable": 2833.4
   },
   {
    "n": 1000,
    "counting": 5699.2,
    "lsd": 7379.1,
    "msd": 17470.9,
    "std": 16486.6,
    "std_unstable": 10927.3
   },
   {
    "n": 3000,
    "counting": 12855.6,
    "lsd": 21640.2,
    "msd": 42736.7,
    "std": 54090.4,
    "std_unstable": 36723.8
   },
   {
    "n": 10000,
    "counting": 42926.8,
    "lsd": 71491,
    "msd": 135071.2,
    "std": 185182.1,
    "std_unstable": 133595.9
   },
   {
    "n": 100000,
    "counting": 536150.9,
    "lsd": 742788,
    "msd": 1374514.6,
    "std": 1240757.8,
    "std_unstable": 999922.1
   },
   {
    "n": 1000000,
    "counting": 6236433.8,
    "lsd": 8226811.8,
    "msd": 16629069.8,
    "std": 12813131.8,
    "std_unstable": 9782029.8
   }
  ],
  "sirok": [
   {
    "n": 10,
    "counting": 94044512.3,
    "lsd": 899.4,
    "msd": 49.5,
    "std": 21.8,
    "std_unstable": 23.2
   },
   {
    "n": 30,
    "counting": 153730704.6,
    "lsd": 1084.3,
    "msd": 248.4,
    "std": 181.8,
    "std_unstable": 134.1
   },
   {
    "n": 100,
    "counting": 153116265.5,
    "lsd": 1792,
    "msd": 3827,
    "std": 857.9,
    "std_unstable": 650.3
   },
   {
    "n": 300,
    "counting": 161831030.8,
    "lsd": 3890.5,
    "msd": 6516.7,
    "std": 4060.8,
    "std_unstable": 2517.1
   },
   {
    "n": 1000,
    "counting": 163491709.7,
    "lsd": 12704.9,
    "msd": 15455.3,
    "std": 16628.6,
    "std_unstable": 11195
   },
   {
    "n": 3000,
    "counting": 164763766.2,
    "lsd": 33364.9,
    "msd": 38356.1,
    "std": 53178.9,
    "std_unstable": 37129.3
   },
   {
    "n": 10000,
    "counting": 164990731,
    "lsd": 111405.4,
    "msd": 147025.9,
    "std": 200645,
    "std_unstable": 139459.5
   },
   {
    "n": 100000,
    "counting": 173582622.6,
    "lsd": 1229867.6,
    "msd": 1953230.6,
    "std": 2346871.4,
    "std_unstable": 1696785.9
   },
   {
    "n": 1000000,
    "counting": 260967097.2,
    "lsd": 13226231.2,
    "msd": 18649627.2,
    "std": 28196946.2,
    "std_unstable": 20312326.2
   }
  ],
  "uredjen": [
   {
    "n": 10,
    "counting": 1906984,
    "lsd": 770.7,
    "msd": 31.9,
    "std": 8,
    "std_unstable": 10
   },
   {
    "n": 30,
    "counting": 2173179.1,
    "lsd": 932.9,
    "msd": 55.3,
    "std": 38.7,
    "std_unstable": 17.6
   },
   {
    "n": 100,
    "counting": 2262191.2,
    "lsd": 1507.5,
    "msd": 3078.5,
    "std": 84.4,
    "std_unstable": 65.5
   },
   {
    "n": 300,
    "counting": 2288155.2,
    "lsd": 3103.3,
    "msd": 4652.4,
    "std": 189.5,
    "std_unstable": 168.7
   },
   {
    "n": 1000,
    "counting": 2308793.7,
    "lsd": 9463.4,
    "msd": 28920.2,
    "std": 558.3,
    "std_unstable": 536.4
   },
   {
    "n": 3000,
    "counting": 2369689.8,
    "lsd": 26641.7,
    "msd": 56026.7,
    "std": 1658.3,
    "std_unstable": 1594.5
   },
   {
    "n": 10000,
    "counting": 2489226.2,
    "lsd": 89895.4,
    "msd": 146740,
    "std": 5236.1,
    "std_unstable": 5551.2
   },
   {
    "n": 100000,
    "counting": 3048573,
    "lsd": 994790.9,
    "msd": 1338017.7,
    "std": 52993.5,
    "std_unstable": 51576
   },
   {
    "n": 1000000,
    "counting": 8168559.2,
    "lsd": 12239545.2,
    "msd": 16801980.2,
    "std": 795343.4,
    "std_unstable": 793108.9
   }
  ]
 },
 "concepts": []
};
