//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0465_optimal_account_balancing --example bench`
//!
//! n je broj ljudi (oznaka je do 12). Rasporedi: `spread` ima iznose od 1 do
//! 100, a `small` od 1 do 3, pa ima mnogo jednakih i suprotnih salda. Oba
//! poštuju zadatak: zapisa je najviše 8, pa se 12 ljudi raspada na bar četiri
//! odvojena društva. U `linked` su iznosi do 100, a svi su povezani sa n − 1
//! zapisa; za 12 ljudi je to preko granice zadatka. U `trios` je svako treći
//! platio isti iznos za sledeća dva, pa nema parova, a grupa je najviše.
//!
//! `greedy` nije rešenje: najveći dužnik najvećem poveriocu, ne uvek
//! najmanji broj plaćanja.

use leetcode_0465_optimal_account_balancing::{SOLUTIONS, Solution, greedy};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 4] = [3, 6, 9, 12];
const ROUNDS: usize = 9;

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačiji ulaz.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) as usize % limit
    };
    let edges = if layout == "linked" {
        n - 1
    } else {
        (n - 1).min(8)
    };
    // toliko odvojenih društava ostaje sa tim brojem zapisa
    let parts = n - edges;
    let top = if layout == "small" { 3 } else { 100 };
    let mut batch = 256;
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            loop {
                let inputs: Vec<Vec<Vec<i32>>> = (0..batch)
                    .map(|_| {
                        if layout == "trios" {
                            let price = 1 + below(100) as i32;
                            let pays = |i| vec![(i - i % 3) as i32, i as i32, price];
                            return (0..n).filter(|i| i % 3 != 0).map(pays).collect();
                        }
                        (parts..n)
                            .map(|i| {
                                // prvo po jedan zapis svakom društvu
                                let j = if i < 2 * parts { i - parts } else { below(i) };
                                let (from, to) = if below(2) == 0 { (i, j) } else { (j, i) };
                                vec![from as i32, to as i32, 1 + below(top) as i32]
                            })
                            .collect()
                    })
                    .collect();
                let start = Instant::now();
                for transactions in inputs {
                    black_box(solve(black_box(transactions)));
                }
                let spent = start.elapsed();
                if spent >= Duration::from_millis(3) {
                    break spent.as_nanos() as f64 / batch as f64;
                }
                batch *= 2;
            }
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["spread", "small", "trios", "linked"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS
                .into_iter()
                .chain([("greedy", greedy as Solution)])
            {
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>3}  {name:<13} {ns:>12.1} ns");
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
