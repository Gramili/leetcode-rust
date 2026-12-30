//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0474_ones_and_zeroes --example bench`
//!
//! `n` je broj tekstova, i svaki poziv dobija druge. Granice su m = n = 100,
//! najveće dozvoljene. Rasporedi: `short` su tekstovi od 1 do 10 znakova,
//! `long` od 1 do 100, a `tight` su kratki uz granice 10 i 10, dakle
//! mala tabela.
//!
//! `search` je meren samo za 10 i 20 tekstova; od 40 naviše raste
//! eksponencijalno čim ne staju svi. Dva načina nisu rešenja sa stranice:
//! `cells` je `in_place` polje po polje, u i32, bez kopije reda, a `wide` je
//! `in_place` u i32, sa kopijom.

use leetcode_0474_ones_and_zeroes::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [10, 20, 40, 200, 600];
const ROUNDS: usize = 11;

fn cells(strs: Vec<String>, m: i32, n: i32) -> i32 {
    let (m, n) = (m as usize, n as usize);
    let mut best = vec![vec![0; n + 1]; m + 1];
    for s in strs {
        let ones = s.bytes().filter(|&b| b == b'1').count();
        let zeros = s.len() - ones;
        for z in (zeros..=m).rev() {
            for o in (ones..=n).rev() {
                best[z][o] = best[z][o].max(best[z - zeros][o - ones] + 1);
            }
        }
    }
    best[m][n]
}

fn wide(strs: Vec<String>, m: i32, n: i32) -> i32 {
    let (m, n) = (m as usize, n as usize);
    let width = n + 1;
    let mut best = vec![0_i32; (m + 1) * width];
    let mut old = vec![0_i32; width];
    for s in strs {
        let ones = s.bytes().filter(|&b| b == b'1').count();
        let zeros = s.len() - ones;
        if zeros > m || ones > n {
            continue;
        }
        for z in (zeros..=m).rev() {
            let from = (z - zeros) * width;
            old.copy_from_slice(&best[from..from + width]);
            let row = &mut best[z * width..][..width];
            for (most, rest) in row[ones..].iter_mut().zip(&old) {
                *most = (*most).max(rest + 1);
            }
        }
    }
    best[m * width + n]
}

/// Medijana po pozivu, u nanosekundama. Sat se čita oko cele serije.
fn measure(solve: Solution, layout: &str, count: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) as usize % limit
    };
    let longest = if layout == "long" { 100 } else { 10 };
    let limit = if layout == "tight" { 10 } else { 100 };
    let mut batch = 4;
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            loop {
                let inputs: Vec<Vec<String>> = (0..batch)
                    .map(|_| {
                        (0..count)
                            .map(|_| {
                                (0..=below(longest))
                                    .map(|_| if below(2) == 0 { '0' } else { '1' })
                                    .collect()
                            })
                            .collect()
                    })
                    .collect();
                let start = Instant::now();
                for strs in inputs {
                    black_box(solve(black_box(strs), limit, limit));
                }
                let spent = start.elapsed();
                if spent >= Duration::from_millis(8) {
                    break spent.as_nanos() as f64 / batch as f64;
                }
                batch *= 2;
            }
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let extra: [(&str, Solution); 2] = [("cells", cells), ("wide", wide)];
    let mut sections = Vec::new();
    for layout in ["short", "long", "tight"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain(extra) {
                if name == "search" && n > 20 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>3}  {name:<9} {ns:>12.0} ns");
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
