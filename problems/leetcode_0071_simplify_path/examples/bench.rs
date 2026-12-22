//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0071_simplify_path --example bench`
//!
//! Ovde je n dužina putanje u bajtovima; zadatak dozvoljava do 3.000. Tri
//! rasporeda ulaza:
//! - `mixed`: imena od 1 do 8 slova, oko petine delova su "..", a desetina
//!   tačke i prazni delovi;
//! - `names`: samo imena, pa ništa ne otpada;
//! - `up`: prva polovina su kratka imena, a ostatak "..".

use leetcode_0071_simplify_path::{SOLUTIONS, Solver};
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 7] = [10, 30, 100, 300, 1_000, 3_000, 10_000];
const ROUNDS: usize = 15;

fn random_path(layout: &str, n: usize, random: &mut impl FnMut(usize) -> usize) -> String {
    let mut path = String::with_capacity(n + 10);
    while path.len() < n {
        path.push('/');
        let kind = random(10);
        if layout == "up" && path.len() * 5 > n * 2 || layout == "mixed" && kind < 2 {
            path.push_str("..");
        } else if layout == "mixed" && kind == 2 {
            path.push_str([".", ""][random(2)]);
        } else {
            let longest = if layout == "up" { 1 } else { 8 };
            path.extend((0..1 + random(longest)).map(|_| (b'a' + random(26) as u8) as char));
        }
    }
    path.truncate(n);
    path
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv dobija drugu putanju, da
/// procesor ne nauči napamet gde su tačke. Pravljenje ulaza i oslobađanje
/// rezultata se ne mere.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut random = |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        ((state >> 20) % limit as u64) as usize
    };
    let size = (200_000 / n).clamp(10, 1_000);
    let inputs: Vec<String> = (0..size)
        .map(|_| random_path(layout, n, &mut random))
        .collect();
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0_usize);
            while spent < Duration::from_millis(4) {
                let batch = inputs.clone();
                let mut results = Vec::with_capacity(size);
                let start = Instant::now();
                for path in batch {
                    results.push(solve(black_box(path)));
                }
                spent += start.elapsed();
                black_box(results);
                calls += size;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["mixed", "names", "up"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(solve, layout, n));
                println!("{layout:<6} n={n:>6}  {name:<13} {ns:>11.1} ns");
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
