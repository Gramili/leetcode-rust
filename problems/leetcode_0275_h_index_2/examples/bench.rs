//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0275_h_index_2 --example bench`
//!
//! n je broj radova (zadatak dozvoljava do 100.000), a niz je uređen
//! rastuće. Rasporedi: `even` ima 0 do 1000 citata, sve jednako verovatno, pa
//! je h veliko; `few` ima najviše osam radova sa mnogo citata, a ostali su
//! bez ijednog; `full` ima svuda 1000 citata, pa je h najveće moguće.
//!
//! `bounded` nije rešenje sa stranice: to je `halving` koji unapred odbaci
//! sve osim poslednjih max radova, gde je max najveći broj citata.
//!
//! Pravljenje nizova i njihovo oslobađanje se ne mere.

use leetcode_0275_h_index_2::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

#[path = "support/delayed_free.rs"]
mod delayed_free;
use delayed_free::{DelayedFree, without_free};

#[global_allocator]
static ALLOCATOR: DelayedFree = DelayedFree;

const SIZES: [usize; 5] = [10, 100, 1_000, 10_000, 100_000];
const ROUNDS: usize = 11;

fn bounded(citations: Vec<i32>) -> i32 {
    let n = citations.len();
    let most = citations[n - 1] as usize;
    let (mut low, mut high) = (n.saturating_sub(most), n);
    while low < high {
        let middle = low + (high - low) / 2;
        if citations[middle] as usize >= n - middle {
            high = middle;
        } else {
            low = middle + 1;
        }
    }
    (n - low) as i32
}

/// Uređen niz citata, svaki put drugačiji.
fn sorted(layout: &str, n: usize, below: &mut impl FnMut(usize) -> usize) -> Vec<i32> {
    match layout {
        "full" => vec![1_000; n],
        "few" => {
            let cited = 1 + below(8);
            let mut list = vec![0; n - cited];
            list.resize(n, 1_000);
            list
        }
        _ => {
            // Brojanje umesto uređivanja, da priprema ne traje predugo.
            let mut papers = [0; 1_001];
            (0..n).for_each(|_| papers[below(1_001)] += 1);
            let runs = papers.iter().enumerate();
            runs.flat_map(|(c, &many)| std::iter::repeat_n(c as i32, many))
                .collect()
        }
    }
}

/// Medijana po pozivu, u nanosekundama.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) as usize % limit
    };
    // Jedno čitanje sata košta oko 1,2 µs, pa se deli na bar 64 poziva.
    let size = (200_000 / n).clamp(64, 1_000);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(1) && calls < 3 * size {
                let batch: Vec<_> = (0..size).map(|_| sorted(layout, n, &mut below)).collect();
                spent += without_free(|| {
                    let start = Instant::now();
                    for citations in batch {
                        black_box(solve(black_box(citations)));
                    }
                    start.elapsed()
                });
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
    for layout in ["even", "few", "full"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS
                .into_iter()
                .chain([("bounded", bounded as Solver)])
            {
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>7}  {name:<12} {ns:>13.1} ns");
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
