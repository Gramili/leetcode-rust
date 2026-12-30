//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0354_russian_doll_envelopes --example bench`
//!
//! n je broj koverti; 100.000 je najviše što zadatak dozvoljava. Rasporedi:
//! - `random`: obe mere slučajne, od 1 do 100.000;
//! - `nested`: sve staju jedna u drugu, izmešanim redom, pa je odgovor n;
//! - `few_widths`: samo deset širina, visine slučajne, pa je odgovor do 10.
//!
//! Tri dodatna načina nisu rešenja sa stranice: `in_place` uređuje sam ulaz,
//! `packed` širinu i obrnutu visinu spoji u jedan `u64`, a `two_checks` je
//! tabela koja poredi i širinu, bez pravila o opadajućim visinama.

use leetcode_0354_russian_doll_envelopes::{SOLUTIONS, Solution};
use leetcode_types::bench::in_fresh_process;
use std::cmp::Reverse;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [5, 10, 100, 1_000, 10_000, 100_000];

fn count_tails(heights: impl Iterator<Item = i32>) -> i32 {
    let mut tails: Vec<i32> = Vec::new();
    for h in heights {
        let at = tails.partition_point(|&tail| tail < h);
        match tails.get_mut(at) {
            Some(tail) => *tail = h,
            None => tails.push(h),
        }
    }
    tails.len() as i32
}

fn in_place(mut envelopes: Vec<Vec<i32>>) -> i32 {
    envelopes.sort_unstable_by_key(|e| (e[0], Reverse(e[1])));
    count_tails(envelopes.iter().map(|e| e[1]))
}

fn packed(envelopes: Vec<Vec<i32>>) -> i32 {
    let mut keys: Vec<u64> = envelopes
        .iter()
        .map(|e| (e[0] as u64) << 32 | u64::from(!(e[1] as u32)))
        .collect();
    keys.sort_unstable();
    count_tails(keys.into_iter().map(|key| !(key as u32) as i32))
}

fn two_checks(envelopes: Vec<Vec<i32>>) -> i32 {
    let mut sizes: Vec<(i32, i32)> = envelopes.iter().map(|e| (e[0], e[1])).collect();
    sizes.sort_unstable();
    let mut counts: Vec<i32> = Vec::with_capacity(sizes.len());
    for (i, &(w, h)) in sizes.iter().enumerate() {
        let earlier = sizes[..i].iter().zip(&counts);
        let inside = earlier.fold(0, |best, (&(a, b), &count)| {
            best.max(if a < w && b < h { count } else { 0 })
        });
        counts.push(inside + 1);
    }
    counts.into_iter().max().unwrap_or(0)
}

fn input(layout: &str, n: usize, below: &mut impl FnMut(usize) -> usize) -> Vec<Vec<i32>> {
    let mut sizes: Vec<[usize; 2]> = (0..n)
        .map(|i| match layout {
            "random" => [below(100_000) + 1, below(100_000) + 1],
            "nested" => [i + 1, i + 1],
            _ => [below(10) + 1, below(100_000) + 1],
        })
        .collect();
    if layout == "nested" {
        for i in (1..n).rev() {
            sizes.swap(i, below(i + 1));
        }
    }
    sizes
        .iter()
        .map(|s| s.iter().map(|&x| x as i32).collect())
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačiji ulaz.
fn measure(solve: Solution, layout: &str, n: usize, rounds: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) as usize % limit
    };
    let batch = (50_000 / n).clamp(1, 1_000);
    let mut samples: Vec<f64> = (0..rounds)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(4) {
                let inputs: Vec<Vec<Vec<i32>>> =
                    (0..batch).map(|_| input(layout, n, &mut below)).collect();
                let start = Instant::now();
                for one in inputs {
                    black_box(solve(black_box(one)));
                }
                spent += start.elapsed();
                calls += batch;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[rounds / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["random", "nested", "few_widths"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain([
                ("in_place", in_place as Solution),
                ("packed", packed as Solution),
                ("two_checks", two_checks as Solution),
            ]) {
                let table = name == "best_ending_here" || name == "two_checks";
                // Sporija tabela je samo uz poređenje, pa ne mora do kraja.
                if name == "two_checks" && n > 10_000 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                // Kvadratno za najveće n traje sekunde, pa je krug samo jedan.
                let rounds = match n {
                    100_000 if table => 1,
                    10_000 if table => 5,
                    _ => 9,
                };
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(solve, layout, n, rounds));
                println!("{layout:<10} n={n:>7}  {name:<17} {ns:>15.1} ns");
                fields.push(format!("\"{name}\": {ns:.1}"));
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
