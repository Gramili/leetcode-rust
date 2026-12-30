//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0469_convex_polygon --example bench`
//!
//! n je broj temena, od 3 do 10.000:
//! - `convex`: konveksan poligon, pa svako rešenje mora do kraja;
//! - `last`: jedino udubljenje je u temenu do kog obilazak stiže poslednje;
//! - `first`: udubljenje je na samom početku obilaska.

use leetcode_0469_convex_polygon::{SOLUTIONS, Solver, convex, turns};
use std::hint::black_box;
use std::time::{Duration, Instant};

#[path = "support/delayed_free.rs"]
mod delayed_free;
use delayed_free::{DelayedFree, without_free};

#[global_allocator]
static ALLOCATOR: DelayedFree = DelayedFree;

const SIZES: [usize; 6] = [3, 10, 30, 100, 1_000, 10_000];
const ROUNDS: usize = 11;

type Polygon = Vec<Vec<i32>>;

fn make(layout: &str, n: usize, below: &mut impl FnMut(usize) -> usize) -> Polygon {
    let mut points = convex(n, below);
    // Trougao je uvek konveksan, pa za njega udubljenja nema.
    if layout == "convex" || n == 3 {
        return points;
    }
    // Teme povučeno ka sredini mnogougla. Rešenje sa skretanjima počinje od
    // poslednjeg temena, pa pretposlednje gleda na samom kraju.
    let at = if layout == "last" { n - 2 } else { 1 };
    points[at] = vec![0, 0];
    assert!(!turns::is_convex(points.clone()));
    points
}

/// Medijana po pozivu, u nanosekundama. Vraćanje memorije sistemu se ne
/// meri: svaka tačka je poseban `Vec`, pa bi to trajalo duže od obilaska.
/// Prolaz kroz tačke pri puštanju ulaza ostaje u merenju.
fn measure(solve: Solver, inputs: &[Polygon]) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0_u32);
            while spent < Duration::from_millis(5) {
                let batch = inputs.to_vec();
                spent += without_free(|| {
                    let start = Instant::now();
                    for polygon in batch {
                        black_box(solve(black_box(polygon)));
                    }
                    start.elapsed()
                });
                calls += inputs.len() as u32;
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        ((state >> 20) % limit as u64) as usize
    };
    let mut sections = Vec::new();
    for layout in ["convex", "last", "first"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let count = (10_000 / n).clamp(1, 200);
            let inputs: Vec<_> = (0..count).map(|_| make(layout, n, &mut below)).collect();
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                // Ovde se proverava i odgovor za najveće n, za koje je test
                // bez optimizacije presporo.
                let right = |p: &Polygon| solve(p.clone()) == (layout == "convex" || n == 3);
                assert!(inputs.iter().all(right), "{name}, {layout}, n = {n}");
                let ns = measure(solve, &inputs);
                println!("{layout:<7} n={n:>6}  {name:<11} {ns:>13.1} ns");
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju, da bi premeštanje projekta radilo.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
