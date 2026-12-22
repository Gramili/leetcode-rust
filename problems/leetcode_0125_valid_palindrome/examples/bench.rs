//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0125_valid_palindrome --example bench`
//!
//! Tri rasporeda, gde je n broj znakova (zadatak dozvoljava do 200.000):
//! - `sentence`: palindrom kao rečenica, oko petine znakova se ne računa;
//! - `differ`: isto, ali se jedan par na nasumičnom mestu razlikuje;
//! - `symbols`: palindrom u kom se četiri od pet znakova ne računaju.

use leetcode_0125_valid_palindrome::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

#[path = "support/delayed_free.rs"]
mod delayed_free;
use delayed_free::{DelayedFree, without_free};

#[global_allocator]
static ALLOCATOR: DelayedFree = DelayedFree;

const SIZES: [usize; 5] = [10, 100, 1_000, 10_000, 200_000];
const ROUNDS: usize = 15;

/// Niz nasumičnih brojeva; isto seme daje iste ulaze svim rešenjima.
struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 20) % limit as u64) as usize
    }
}

const LETTERS: &[u8] = b"abcdefghijklmnopqrstuvwxyz0123456789";
const OTHERS: &[u8] = b" ,.:;!?'-";

/// Jedan tekst traženog rasporeda, dužine n.
fn text(layout: &str, n: usize, random: &mut Random) -> String {
    let skip = if layout == "symbols" { 80 } else { 20 };
    let mut s = vec![0u8; n];
    // Mesta koja se ne računaju biraju se nezavisno sa obe strane, pa
    // pokazivači ne idu u korak.
    for byte in s.iter_mut() {
        if random.below(100) < skip {
            *byte = OTHERS[random.below(OTHERS.len())];
        }
    }
    let kept: Vec<usize> = (0..n).filter(|&i| s[i] == 0).collect();
    for k in 0..kept.len().div_ceil(2) {
        let letter = LETTERS[random.below(LETTERS.len())];
        // Ista vrednost na uparenim mestima, a veličina slova nasumična.
        for i in [kept[k], kept[kept.len() - 1 - k]] {
            s[i] = if random.below(2) == 0 {
                letter.to_ascii_uppercase()
            } else {
                letter
            };
        }
    }
    if layout == "differ" && kept.len() >= 2 {
        let k = random.below(kept.len() / 2);
        let other = s[kept[k]].to_ascii_lowercase();
        s[kept[kept.len() - 1 - k]] = if other == b'z' { b'y' } else { b'z' };
    }
    String::from_utf8(s).unwrap()
}

/// Medijana po pozivu, u nanosekundama. Pravljenje teksta i oslobađanje
/// ulaza se ne mere; kopija koju rešenje samo napravi se meri.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    // Svaki poziv dobija drugi tekst, da procesor ne nauči grananja napamet.
    let size = (400_000 / n).clamp(4, 500);
    let want = layout != "differ";
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(4) && calls < 20_000 {
                let batch: Vec<String> = (0..size).map(|_| text(layout, n, &mut random)).collect();
                let mut results = Vec::with_capacity(size);
                spent += without_free(|| {
                    let start = Instant::now();
                    for s in batch {
                        results.push(solve(black_box(s)));
                    }
                    start.elapsed()
                });
                assert!(results.iter().all(|&ok| ok == want || n < 3));
                calls += size as u32;
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["sentence", "differ", "symbols"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, layout, n);
                println!("{layout:<9} n={n:>6}  {name:<13} {ns:>12.1} ns");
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
