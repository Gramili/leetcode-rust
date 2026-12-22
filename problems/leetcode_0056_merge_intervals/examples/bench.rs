//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0056_merge_intervals --example bench`
//!
//! Na osi je broj intervala. Granice su uvek između 0 i 10.000, koliko
//! zadatak dozvoljava. Tri rasporeda:
//! - `apart`: kratki intervali, pa većina ostaje za sebe;
//! - `overlap`: dugački intervali, pa od njih ostane nekoliko celina;
//! - `sorted`: kao `apart`, ali je ulaz već uređen po početku.

use leetcode_0056_merge_intervals::{SOLUTIONS, Solver};
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 7] = [10, 30, 100, 300, 1_000, 3_000, 10_000];
const ROUNDS: usize = 15;
/// Najveća vrednost granice po tekstu zadatka.
const LIMIT: usize = 10_000;
/// Najveći broj različitih ulaza; kod dugih spiskova je dovoljno manje.
const INPUTS: usize = 64;

/// Svaki poziv dobija drugačiji ulaz, da procesor ne nauči grananja.
fn inputs(layout: &str, n: usize) -> Vec<Vec<Vec<i32>>> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut next = |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state % limit as u64) as usize
    };
    // Prosečno rastojanje između dva susedna početka.
    let gap = LIMIT / n;
    let longest = if layout == "overlap" {
        8 * gap
    } else {
        gap / 2
    };
    (0..INPUTS.min(40_000_usize.div_ceil(n)))
        .map(|_| {
            let mut intervals: Vec<Vec<i32>> = (0..n)
                .map(|_| {
                    let start = next(LIMIT + 1);
                    let end = (start + next(longest + 1)).min(LIMIT);
                    vec![start as i32, end as i32]
                })
                .collect();
            if layout == "sorted" {
                intervals.sort_unstable();
            }
            intervals
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Svi ulazi se prvo prepišu, pa se
/// meri ceo krug odjednom: samo čitanje sata ovde traje oko mikrosekunde.
/// Kopiranje ulaza i oslobađanje rezultata su van merenja.
fn measure(solve: Solver, inputs: &[Vec<Vec<i32>>]) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(4) {
                let copies = inputs.to_vec();
                let mut results = Vec::with_capacity(copies.len());
                let start = Instant::now();
                for intervals in copies {
                    results.push(solve(black_box(intervals)));
                }
                spent += start.elapsed();
                calls += black_box(results).len();
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    // Bez ovoga bi alokator oslobođenu memoriju vraćao sistemu, pa je u
    // sledećem krugu ponovo tražio. To se nekim rešenjima desi, a nekim ne.
    // Važi za procese koji mere.
    for name in ["MALLOC_TRIM_THRESHOLD_", "MALLOC_MMAP_THRESHOLD_"] {
        // SAFETY: program ima samo jednu nit.
        unsafe { std::env::set_var(name, "1000000000") };
    }
    let mut sections = Vec::new();
    for layout in ["apart", "overlap", "sorted"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(solve, &inputs(layout, n)));
                println!("{layout:<8} n={n:>6}  {name:<11} {ns:>14.1} ns");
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
