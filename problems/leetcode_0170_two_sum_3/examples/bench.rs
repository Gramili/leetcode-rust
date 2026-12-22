//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0170_two_sum_3 --example bench`
//!
//! n je ukupan broj poziva. Jedan krug pravi novu strukturu i izvrši svih
//! n naredbi; upisuje se vreme po jednoj naredbi. Dodaju se nasumični parni
//! brojevi iz [−10⁵, 10⁵], a find pita pola-pola za zbir dva dodata broja
//! (odgovor true) ili za neparan broj iz [−2·10⁵, 2·10⁵] (uvek false, a to
//! je najgori slučaj: niko ne može da stane ranije). Tri rasporeda:
//! - `many_adds`: 90 % add, 10 % find;
//! - `half`: pola add, pola find;
//! - `many_finds`: 10 % add, 90 % find.

use leetcode_0170_two_sum_3::{Op, Runner, SOLUTIONS};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 7] = [10, 30, 100, 300, 1_000, 3_000, 10_000];
/// Preko ovoga svi parovi traju predugo; u JSON ide `null`.
const ALL_PAIRS_MAX: usize = 1_000;
const ROUNDS: usize = 15;
/// Toliko različitih spiskova naredbi se smenjuje, da procesor ne nauči
/// grananja napamet.
const VARIANTS: usize = 8;

fn ops(layout: &str, n: usize, seed: u64) -> Vec<Op> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64 ^ (seed * 0x9E37_79B9) ^ n as u64;
    let mut next = move |limit: u64| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 16) % limit
    };
    let add_percent = match layout {
        "many_adds" => 90,
        "half" => 50,
        _ => 10,
    };
    let mut added: Vec<i32> = Vec::new();
    (0..n)
        .map(|_| {
            if added.len() < 2 || next(100) < add_percent {
                let x = 2 * next(100_001) as i32 - 100_000;
                added.push(x);
                Op::Add(x)
            } else if next(2) == 0 {
                let a = added[next(added.len() as u64) as usize];
                let b = added[next(added.len() as u64) as usize];
                Op::Find(a + b)
            } else {
                Op::Find(2 * next(200_000) as i32 - 199_999)
            }
        })
        .collect()
}

/// Medijana po naredbi, u nanosekundama.
fn measure(run: Runner, lists: &[Vec<Op>]) -> f64 {
    let mut k = 0;
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0usize);
            while spent < Duration::from_millis(8) {
                let list = &lists[k % VARIANTS];
                k += 1;
                let start = Instant::now();
                black_box(run(black_box(list)));
                spent += start.elapsed();
                calls += list.len();
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["many_adds", "half", "many_finds"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let lists: Vec<Vec<Op>> = (0..VARIANTS as u64).map(|s| ops(layout, n, s)).collect();
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, run) in SOLUTIONS {
                if name == "all_pairs" && n > ALL_PAIRS_MAX {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(run, &lists);
                println!("{layout:<10}  n={n:>6}  {name:<11} {ns:>10.1} ns/naredbi");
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
