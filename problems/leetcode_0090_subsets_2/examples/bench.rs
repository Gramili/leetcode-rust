//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0090_subsets_2 --example bench`
//!
//! Na osi je dužina niza. Zadatak dozvoljava do 10 brojeva; 14 je tu samo
//! da se vidi kako vreme raste dalje. Tri rasporeda:
//! - `distinct`: svi brojevi su različiti, pa je podskupova 2ⁿ;
//! - `pairs`: svaka vrednost se javlja dvaput, podskupova je 3 na n/2;
//! - `equal`: svi brojevi su isti, podskupova je samo n + 1.

use leetcode_0090_subsets_2::{SOLUTIONS, Solver};
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 8] = [1, 2, 3, 4, 6, 8, 10, 14];
const ROUNDS: usize = 21;

/// `count` nizova sa traženim ponavljanjem, u nasumičnom redosledu.
fn inputs(layout: &str, n: usize, count: usize) -> Vec<Vec<i32>> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut next = |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state % limit as u64) as usize
    };
    (0..count)
        .map(|_| {
            let mut pool: Vec<i32> = (-10..=10).collect();
            let copies = match layout {
                "distinct" => 1,
                "pairs" => 2,
                _ => n,
            };
            let mut nums = Vec::with_capacity(n + copies);
            while nums.len() < n {
                let x = pool.swap_remove(next(pool.len()));
                nums.extend(std::iter::repeat_n(x, copies));
            }
            nums.truncate(n);
            for i in (1..n).rev() {
                nums.swap(i, next(i + 1));
            }
            nums
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Pravljenje ulaza i oslobađanje
/// rezultata se ne mere; oslobađanje ulaza je deo rešenja i meri se.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    // Mnogo poziva po jednom čitanju sata, a malo kad je rezultat velik.
    let inputs = inputs(layout, n, (8_000 >> n).clamp(1, 1_000));
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(10) {
                let batch = inputs.clone();
                let mut results = Vec::with_capacity(batch.len());
                let start = Instant::now();
                for nums in batch {
                    results.push(solve(black_box(nums)));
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
    // Da alokator oslobođenu memoriju ne vraća sistemu između krugova, jer
    // se to nekim rešenjima desi, a nekim ne. Važi za procese koji mere.
    for name in ["MALLOC_TRIM_THRESHOLD_", "MALLOC_MMAP_THRESHOLD_"] {
        // SAFETY: program ima samo jednu nit.
        unsafe { std::env::set_var(name, "1000000000") };
    }
    let mut sections = Vec::new();
    for layout in ["distinct", "pairs", "equal"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(solve, layout, n));
                println!("{layout:<9} n={n:>3}  {name:<16} {ns:>13.1} ns");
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
