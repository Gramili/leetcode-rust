//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0057_insert_interval --example bench`
//!
//! Na osi je broj intervala u spisku. Tri rasporeda:
//! - `short`: kratak nov interval na nasumičnom mestu;
//! - `long`: nov interval dugačak kao pola ose, pa proguta pola spiska;
//! - `first`: nov dolazi pre svih, pa svi ostali moraju da se pomere.

use leetcode_0057_insert_interval::{SOLUTIONS, Solver};
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 7] = [10, 30, 100, 300, 1_000, 3_000, 10_000];
const ROUNDS: usize = 15;
/// Najveća vrednost granice po tekstu zadatka.
const LIMIT: usize = 100_000;
/// Najveći broj različitih ulaza; kod dugih spiskova je dovoljno manje.
const INPUTS: usize = 64;

type Input = (Vec<Vec<i32>>, Vec<i32>);

/// Svaki poziv dobija drugačiji ulaz, da procesor ne nauči grananja.
fn inputs(layout: &str, n: usize) -> Vec<Input> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut next = |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state % limit as u64) as usize
    };
    // Osa se podeli na n delova, i u svakom je po jedan interval.
    let gap = LIMIT / n;
    (0..INPUTS.min(40_000_usize.div_ceil(n)))
        .map(|_| {
            let intervals = (0..n)
                .map(|k| {
                    // Na početku dela ostaje bar dva prazna mesta.
                    let start = k * gap + 2 + next(gap / 2);
                    let end = start + next(gap / 2 - 2);
                    vec![start as i32, end as i32]
                })
                .collect();
            let (start, len) = match layout {
                "short" => (next(LIMIT), next(gap)),
                "long" => (next(LIMIT / 2), LIMIT / 2),
                _ => (0, 1),
            };
            (intervals, vec![start as i32, (start + len) as i32])
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Svi ulazi se prvo prepišu, pa se
/// meri ceo krug odjednom: samo čitanje sata ovde traje oko mikrosekunde.
/// Kopiranje ulaza i oslobađanje rezultata su van merenja.
fn measure(solve: Solver, inputs: &[Input]) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(4) {
                let copies = inputs.to_vec();
                let mut results = Vec::with_capacity(copies.len());
                let start = Instant::now();
                for (intervals, new) in copies {
                    results.push(solve(black_box(intervals), new));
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
    for layout in ["short", "long", "first"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(solve, &inputs(layout, n)));
                println!("{layout:<5} n={n:>6}  {name:<12} {ns:>14.1} ns");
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
