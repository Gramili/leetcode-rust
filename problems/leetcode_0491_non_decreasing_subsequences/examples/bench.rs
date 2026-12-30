//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0491_non_decreasing_subsequences --example bench`
//!
//! `n` je dužina niza, a svaki poziv dobija drugi niz. Rasporedi:
//! - `growing`: svi brojevi rastu, pa je svaki izbor od bar dva odgovor;
//! - `random`: slučajni od -100 do 100, jednakih skoro da i nema;
//! - `few`: samo tri različite vrednosti, pa se mnogo toga ponavlja;
//! - `falling`: svi opadaju, i odgovor je prazan.
//!
//! Još tri načina nisu rešenja sa stranice. Dva su oblici drugog:
//! `tried_set` pamti isprobane vrednosti u `HashSet`, a `tried_scan` ih
//! traži u već pređenom delu ponude. Treći, `growing_list`, je bez
//! rekurzije: broj produžava samo ono što ista vrednost još nije.

use leetcode_0491_non_decreasing_subsequences::{SOLUTIONS, Solution};
use leetcode_types::bench::in_fresh_process;
use std::collections::HashSet;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [3, 5, 8, 10, 12, 15];
const ROUNDS: usize = 15;

fn tried_set(nums: Vec<i32>) -> Vec<Vec<i32>> {
    fn extend(rest: &[i32], chosen: &mut Vec<i32>, found: &mut Vec<Vec<i32>>) {
        if chosen.len() > 1 {
            found.push(chosen.clone());
        }
        let last = chosen.last().copied().unwrap_or(-100);
        let mut tried = HashSet::new();
        for (i, &x) in rest.iter().enumerate() {
            if x >= last && tried.insert(x) {
                chosen.push(x);
                extend(&rest[i + 1..], chosen, found);
                chosen.pop();
            }
        }
    }
    let (mut found, mut chosen) = (Vec::new(), Vec::with_capacity(nums.len()));
    extend(&nums, &mut chosen, &mut found);
    found
}

fn tried_scan(nums: Vec<i32>) -> Vec<Vec<i32>> {
    fn extend(rest: &[i32], chosen: &mut Vec<i32>, found: &mut Vec<Vec<i32>>) {
        if chosen.len() > 1 {
            found.push(chosen.clone());
        }
        let last = chosen.last().copied().unwrap_or(-100);
        for (i, &x) in rest.iter().enumerate() {
            if x >= last && !rest[..i].contains(&x) {
                chosen.push(x);
                extend(&rest[i + 1..], chosen, found);
                chosen.pop();
            }
        }
    }
    let (mut found, mut chosen) = (Vec::new(), Vec::with_capacity(nums.len()));
    extend(&nums, &mut chosen, &mut found);
    found
}

fn growing_list(nums: Vec<i32>) -> Vec<Vec<i32>> {
    // u spisku su i prazan i jednočlani, jer se i oni produžavaju
    let mut found = vec![Vec::new()];
    // Za svaku vrednost od -100 do 100: koliki je bio spisak kad je
    // poslednji put stigla. Sve pre te granice je već produžila.
    let mut done = [0_usize; 201];

    for x in nums {
        let size = found.len();
        let from = std::mem::replace(&mut done[(x + 100) as usize], size);
        for i in from..size {
            let old: &Vec<i32> = &found[i];
            // manji broj bi pokvario red
            if old.last().is_some_and(|&last| last > x) {
                continue;
            }
            // tačno koliko treba, bez kasnije selidbe u veći blok
            let mut longer = Vec::with_capacity(old.len() + 1);
            longer.extend_from_slice(old);
            longer.push(x);
            found.push(longer);
        }
    }
    // zadatak traži bar dva broja
    found.retain(|s| s.len() > 1);
    found
}

fn random() -> impl FnMut(usize) -> usize {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) as usize % limit
    }
}

fn input(layout: &str, n: usize, below: &mut impl FnMut(usize) -> usize) -> Vec<i32> {
    let kinds = if layout == "few" { 3 } else { 201 };
    let mut nums: Vec<i32> = Vec::with_capacity(n);
    while nums.len() < n {
        let x = below(kinds) as i32 - 100;
        // kad niz raste ili opada, svi moraju da budu različiti
        if !matches!(layout, "growing" | "falling") || !nums.contains(&x) {
            nums.push(x);
        }
    }
    match layout {
        "growing" => nums.sort_unstable(),
        "falling" => nums.sort_unstable_by(|a, b| b.cmp(a)),
        _ => {}
    }
    nums
}

/// Medijana po pozivu, u nanosekundama. Oslobađanje rezultata se ne meri,
/// a oslobađanje ulaza je deo rešenja i meri se.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let mut below = random();
    let batch = (16_000 >> n).clamp(4, 500);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(5) {
                let inputs: Vec<Vec<i32>> =
                    (0..batch).map(|_| input(layout, n, &mut below)).collect();
                let mut results = Vec::with_capacity(batch);
                let start = Instant::now();
                for nums in inputs {
                    results.push(solve(black_box(nums)));
                }
                spent += start.elapsed();
                black_box(results);
                calls += batch;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    // Da alokator oslobođenu memoriju ne vraća sistemu između krugova, jer
    // se to nekim rešenjima desi, a nekim ne. Važi za procese koji mere.
    for name in ["MALLOC_TRIM_THRESHOLD_", "MALLOC_MMAP_THRESHOLD_"] {
        // SAFETY: program ima samo jednu nit.
        unsafe { std::env::set_var(name, "1000000000") };
    }
    let extra: [(&str, Solution); 3] = [
        ("tried_set", tried_set),
        ("tried_scan", tried_scan),
        ("growing_list", growing_list),
    ];
    let mut below = random();
    for _ in 0..200 {
        let nums = input("few", 9, &mut below);
        for (name, solve) in extra {
            let (mut got, mut want) = (solve(nums.clone()), SOLUTIONS[1].1(nums.clone()));
            got.sort_unstable();
            want.sort_unstable();
            assert_eq!(got, want, "{name}");
        }
    }

    let mut sections = Vec::new();
    for layout in ["growing", "random", "few", "falling"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain(extra) {
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(solve, layout, n));
                println!("{layout:<8} n={n:>3}  {name:<16} {ns:>12.0} ns");
                fields.push(format!("\"{name}\": {ns:.0}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju: ona upisana pri prevođenju bi posle
    // premeštanja projekta vodila na staro mesto.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
