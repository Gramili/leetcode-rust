//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0085_maximal_rectangle --example bench`
//!
//! Tabela je n × n, do najvećih dozvoljenih 200 × 200. Tri rasporeda:
//! - `half`: svako polje je jedinica sa verovatnoćom 1/2;
//! - `dense`: nula je u proseku svako pedeseto polje;
//! - `full`: same jedinice.

use leetcode_0085_maximal_rectangle::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [5, 10, 20, 50, 100, 200];
const ROUNDS: usize = 15;

/// `seed` je različit za svaku tabelu. Kad bi se merio stalno isti, procesor
/// bi grananja naučio napamet i ona ne bi koštala ništa.
fn input(layout: &str, n: usize, seed: u64) -> Vec<Vec<char>> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64 ^ (seed * 0x9E37_79B9);
    let mut next = |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        ((state >> 20) % limit as u64) as usize
    };
    let mut cell = || match layout {
        "half" => ['0', '1'][next(2)],
        "dense" if next(50) == 0 => '0',
        _ => '1',
    };
    (0..n).map(|_| (0..n).map(|_| cell()).collect()).collect()
}

/// Medijana po pozivu, u nanosekundama. Kopiranje ulaza se ne meri, a
/// oslobađanje tabele da. Meri se prolaz kroz mnogo tabela odjednom, jer bi
/// samo čitanje sata trajalo duže od jednog kratkog poziva.
fn measure(solve: Solver, inputs: &[Vec<Vec<char>>]) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(4) && calls < 20_000 {
                let batch = inputs.to_vec();
                let start = Instant::now();
                for matrix in batch {
                    black_box(solve(black_box(matrix)));
                }
                spent += start.elapsed();
                calls += inputs.len() as u32;
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

/// Gruba sila preko ove granice traje predugo.
fn too_slow(name: &str, layout: &str, n: usize) -> bool {
    name == "brute_force" && layout != "half" && n > 100
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["half", "dense", "full"] {
        let mut rows = Vec::new();
        for n in SIZES {
            // Ukupno oko 400.000 polja, a najmanje deset tabela.
            let count = (400_000 / (n * n)).clamp(10, 3_000) as u64;
            let inputs: Vec<_> = (0..count).map(|seed| input(layout, n, seed)).collect();
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                if too_slow(name, layout, n) {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, &inputs);
                println!("{layout:<8} n={n:>6}  {name:<16} {ns:>14.1} ns");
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
