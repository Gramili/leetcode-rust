//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0044_wildcard_matching --example bench`
//!
//! Tekst ima n slova. Tri rasporeda:
//! - `usual`: slova a, b, c, d; obrazac je isti tekst u kom je deo slova
//!   zamenjen upitnikom, a neki komadi zvezdicom, pa opisuje tekst;
//! - `repeat`: tekst od samih a, a obrazac `*aa…ab*` sa n / 2 slova; svaki
//!   pokušaj skoro uspe, pa propadne na poslednjem slovu;
//! - `stars`: tekst od a i b, a obrazac `*a*b*a…` sa n / 2 slova i na kraju
//!   slovom c, koga nema, pa rekurzija isprobava sve podele.

use leetcode_0044_wildcard_matching::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 8] = [10, 20, 30, 100, 200, 500, 1_000, 2_000];
const ROUNDS: usize = 15;
const INPUTS: usize = 64;
/// Iznad ovoga rekurzija sa mnogo zvezdica predugo traje.
const RECURSIVE_LIMIT: usize = 20;

/// Svaki poziv dobija drugačiji ulaz, da procesor ne nauči grananja.
fn inputs(layout: &str, n: usize) -> Vec<(String, String)> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut next = |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state % limit as u64) as usize
    };
    (0..INPUTS)
        .map(|k| match layout {
            "usual" => {
                let s: String = (0..n).map(|_| ['a', 'b', 'c', 'd'][next(4)]).collect();
                let mut p = String::new();
                let mut at = 0;
                while at < n {
                    match next(10) {
                        0 => {
                            p.push('*');
                            at += next(8);
                        }
                        1 => p.push('?'),
                        _ => p.push_str(&s[at..=at]),
                    }
                    at += 1;
                }
                (s, p)
            }
            // Dužina komada se malo menja od poziva do poziva.
            "repeat" => ("a".repeat(n), format!("*{}b*", "a".repeat(n / 2 - k % 4))),
            _ => {
                let s: String = (0..n).map(|_| ['a', 'b'][next(2)]).collect();
                let p: String = (0..n / 4).map(|_| ["*a", "*b"][next(2)]).collect();
                (s, p + "*c*")
            }
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Kopiranje ulaza se ne meri.
fn measure(solve: Solver, inputs: &[(String, String)]) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(4) && calls < 20_000 {
                let batch = inputs.to_vec();
                let mut results = Vec::with_capacity(batch.len());
                let start = Instant::now();
                for (s, p) in batch {
                    results.push(solve(black_box(s), black_box(p)));
                }
                spent += start.elapsed();
                black_box(results);
                calls += inputs.len() as u32;
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["usual", "repeat", "stars"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let inputs = inputs(layout, n);
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                if name == "recursive" && layout == "stars" && n > RECURSIVE_LIMIT {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, &inputs);
                println!("{layout:<6} n={n:>5}  {name:<11} {ns:>14.1} ns");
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
