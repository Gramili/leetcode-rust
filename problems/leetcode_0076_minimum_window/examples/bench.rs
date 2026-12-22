//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0076_minimum_window --example bench`
//!
//! Tri rasporeda ulaza, gde je n dužina teksta `s`:
//! - `common`: nasumična slova od A do Z, traži se deset od njih, pa je
//!   traženo skoro svako treće slovo i prozor je kratak;
//! - `rare`: tražena slova su po jedno na oko 200 mesta;
//! - `late`: jedno traženo slovo je samo na početku i na kraju teksta, pa
//!   gruba sila od svakog početka čita do kraja.

use leetcode_0076_minimum_window::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 7] = [10, 100, 300, 1_000, 3_000, 10_000, 100_000];
const ROUNDS: usize = 15;

/// Nasumičan ulaz; svaki poziv dobija drugačiji, da procesor ne bi naučio
/// grananja napamet.
fn input(layout: &str, n: usize, state: &mut u64) -> (String, String) {
    let mut next = |limit: usize| {
        *state ^= *state << 13;
        *state ^= *state >> 7;
        *state ^= *state << 17;
        ((*state >> 33) % limit as u64) as usize
    };
    let wanted = "QWERTYQWEE";
    let mut s: Vec<u8> = (0..n)
        .map(|_| match layout {
            "common" => b'A' + next(26) as u8,
            "rare" if next(200) == 0 => wanted.as_bytes()[next(10)],
            "rare" => b'a' + next(26) as u8,
            _ => b"abcdefgh"[next(8)],
        })
        .collect();
    if layout == "late" {
        (s[0], s[n - 1]) = (b'Z', b'Z');
        return (String::from_utf8(s).unwrap(), "Zabc".to_string());
    }
    (String::from_utf8(s).unwrap(), wanted.to_string())
}

/// Medijana po pozivu, u nanosekundama. Pravljenje ulaza i oslobađanje
/// rezultata se ne mere.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let size = (20_000 / n).clamp(1, 1_000);
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(10) && calls < 20_000 {
                let batch: Vec<_> = (0..size).map(|_| input(layout, n, &mut state)).collect();
                let mut results = Vec::with_capacity(size);
                let start = Instant::now();
                for (s, t) in batch {
                    results.push(solve(black_box(s), black_box(t)));
                }
                spent += start.elapsed();
                black_box(results);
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
    for layout in ["common", "rare", "late"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                // Kvadratno rešenje bi na najdužem tekstu radilo predugo.
                if name == "brute_force" && n > 10_000 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, layout, n);
                println!("{layout:<7} n={n:>6}  {name:<15} {ns:>12.1} ns");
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
