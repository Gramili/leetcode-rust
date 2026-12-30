//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0384_shuffle_an_array --example bench`
//!
//! n je dužina niza, a vreme je za jedno mešanje, zajedno sa kopiranjem
//! početnog niza i oslobađanjem rezultata. Zadatak dozvoljava n do 50; veće
//! dužine pokazuju kako vreme raste.
//!
//! `in_place` nije rešenje sa stranice: isti postupak kao izabrano, ali nad
//! nizom koji već postoji, dakle bez kopiranja.

use leetcode_0384_shuffle_an_array::{draw_from_list, fisher_yates, random_keys};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [10, 50, 100, 1_000, 10_000, 100_000];
const ROUNDS: usize = 11;

/// Medijana po jednom mešanju, u nanosekundama.
fn measure(n: usize, mut shuffle: impl FnMut()) -> f64 {
    let batch = (20_000 / n).max(1);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(5) {
                let start = Instant::now();
                (0..batch).for_each(|_| shuffle());
                spent += start.elapsed();
                calls += batch;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

/// Isti generator i isto svođenje na opseg kao u rešenjima.
fn below(state: &mut u64, n: usize) -> usize {
    let n = n as u64;
    loop {
        *state = state.wrapping_add(0x9E37_79B9_7F4A_7C15);
        let mut z = *state;
        z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
        z ^= z >> 31;
        let wide = z as u128 * n as u128;
        let low = wide as u64;
        if low >= n || low >= n.wrapping_neg() % n {
            return (wide >> 64) as usize;
        }
    }
}

fn main() {
    let mut rows = Vec::new();
    for n in SIZES {
        let nums: Vec<i32> = (0..n as i32).collect();
        let drawn = draw_from_list::Solution::with_seed(nums.clone(), 7);
        let keyed = random_keys::Solution::with_seed(nums.clone(), 7);
        let swapped = fisher_yates::Solution::with_seed(nums.clone(), 7);
        let (mut own, mut state) = (nums, 7);
        let times = [
            (
                "draw_from_list",
                measure(n, || drop(black_box(drawn.shuffle()))),
            ),
            (
                "random_keys",
                measure(n, || drop(black_box(keyed.shuffle()))),
            ),
            (
                "fisher_yates",
                measure(n, || drop(black_box(swapped.shuffle()))),
            ),
            (
                "in_place",
                measure(n, || {
                    for i in 0..n - 1 {
                        let k = i + below(&mut state, n - i);
                        own.swap(i, k);
                    }
                    black_box(&mut own);
                }),
            ),
        ];
        let mut fields = vec![format!("\"n\": {n}")];
        for (name, ns) in times {
            println!("n={n:>6}  {name:<15} {ns:>13.1} ns");
            fields.push(format!("\"{name}\": {ns:.1}"));
        }
        rows.push(format!("    {{{}}}", fields.join(", ")));
    }
    // Putanja se čita pri pokretanju: ona upisana pri prevođenju bi posle
    // premeštanja projekta vodila na staro mesto.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    let text = format!("{{\n  \"shuffle\": [\n{}\n  ]\n}}\n", rows.join(",\n"));
    std::fs::write(&path, text).expect("upis bench.json");
    println!("-> {path}");
}
