//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0255_verify_preorder_sequence_in_binary_search_tree --example bench`
//!
//! n je dužina niza (zadatak dozvoljava do 10.000). Rasporedi:
//! - `random`: preorder stabla nasumičnog oblika, ispravan;
//! - `falling`: opadajući niz, dakle lanac levih čvorova;
//! - `rising`: rastući niz, dakle lanac desnih čvorova;
//! - `late`: nasumičan oblik, ali je najmanji broj premešten na kraj, pa
//!   je greška tek na poslednjem mestu.

use leetcode_0255_verify_preorder_sequence_in_binary_search_tree::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 4] = [10, 100, 1_000, 10_000];
const ROUNDS: usize = 15;

/// Niz nasumičnih brojeva; isto seme daje iste ulaze svim rešenjima.
struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 20) % limit as u64) as usize
    }
}

fn preorder(low: i32, n: usize, random: &mut Random, out: &mut Vec<i32>) {
    if n > 0 {
        let left = random.below(n);
        let root = low + left as i32;
        out.push(root);
        preorder(low, left, random, out);
        preorder(root + 1, n - 1 - left, random, out);
    }
}

fn make(layout: &str, n: usize, random: &mut Random) -> Vec<i32> {
    let top = n as i32;
    let mut values = Vec::with_capacity(n);
    match layout {
        "falling" => values.extend((1..=top).rev()),
        "rising" => values.extend(1..=top),
        "random" => preorder(1, n, random, &mut values),
        _ => {
            // Koren je bar 3, a bar jedan veći od njega postoji, pa broj 1
            // na kraju sigurno stiže posle odlaska udesno.
            loop {
                values.clear();
                preorder(2, n - 1, random, &mut values);
                if (3..top).contains(&values[0]) {
                    break;
                }
            }
            values.push(1);
        }
    }
    values
}

/// Medijana po pozivu, u nanosekundama. Kod nasumičnih oblika svaki poziv
/// ima drugačiji niz.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let batch = (100_000 / n).clamp(1, 1_000);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(3) {
                let inputs: Vec<Vec<i32>> =
                    (0..batch).map(|_| make(layout, n, &mut random)).collect();
                let start = Instant::now();
                for values in inputs {
                    assert_eq!(solve(black_box(values)), layout != "late");
                }
                spent += start.elapsed();
                calls += batch;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["random", "falling", "rising", "late"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, layout, n);
                println!("{layout:<8} n={n:>6}  {name:<15} {ns:>12.1} ns");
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
