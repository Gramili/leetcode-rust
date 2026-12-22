//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0222_count_complete_tree_nodes --example bench`
//!
//! n je broj čvorova, a on kod potpunog stabla određuje ceo oblik, pa drugih
//! rasporeda nema. Uz okrugle veličine su i parovi oko stepena dvojke: 127
//! čvorova ima pun poslednji nivo, a 128 samo jedan čvor na novom.

use leetcode_0222_count_complete_tree_nodes::{SOLUTIONS, Solver};
use leetcode_types::bench::in_fresh_process;
use leetcode_types::{Tree, tree_from};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 11] = [
    10, 100, 127, 128, 1_000, 1_023, 1_024, 10_000, 32_767, 32_768, 50_000,
];
const ROUNDS: usize = 15;

/// Medijana po jednom pozivu, u nanosekundama. Broji se samo posao: stabla
/// ostaju živa do kraja, pa rešenje gasi vezu, a nikad čvorove.
fn measure(solve: Solver, n: usize) -> f64 {
    // Više stabala, da brza rešenja ne bi stalno čitala iste čvorove, koji
    // bi tada bili u najbližem kešu. Broj je isti za svako n: kad bi velikih
    // bilo manje, ispalo bi da se veće stablo broji brže od manjeg.
    let values: Vec<Option<i32>> = (0..n as i32).map(Some).collect();
    let trees: Vec<Tree> = (0..16).map(|_| tree_from(&values)).collect();
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            // Sat se čita tek posle celog kruga, jer je i samo čitanje skupo.
            let (mut calls, mut repeat) = (0u32, 1);
            let start = Instant::now();
            while start.elapsed() < Duration::from_millis(15) {
                for _ in 0..repeat {
                    for tree in &trees {
                        black_box(solve(black_box(tree.clone())));
                    }
                }
                calls += repeat * trees.len() as u32;
                repeat *= 2;
            }
            start.elapsed().as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let rows = SIZES.map(|n| {
        let mut fields = vec![format!("\"n\": {n}")];
        for (name, solve) in SOLUTIONS {
            let ns = in_fresh_process(&format!("{n}/{name}"), || measure(solve, n));
            println!("n={n:>6}  {name:<18} {ns:>11.1} ns");
            fields.push(format!("\"{name}\": {ns:.1}"));
        }
        format!("    {{{}}}", fields.join(", "))
    });
    // Putanja se čita pri pokretanju: ona upisana pri prevođenju bi posle
    // premeštanja projekta vodila na staro mesto.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(
        &path,
        format!("{{\n  \"complete\": [\n{}\n  ]\n}}\n", rows.join(",\n")),
    )
    .expect("upis bench.json");
    println!("-> {path}");
}
