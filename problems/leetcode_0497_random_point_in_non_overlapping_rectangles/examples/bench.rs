//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0497_random_point_in_non_overlapping_rectangles --example bench`
//!
//! n je broj pravougaonika; zadatak dozvoljava do 100, a veći n pokazuje gde
//! bi se odnosi promenili.
//! - `small`: jedan `pick`, strane su od 1 do 10;
//! - `large`: jedan `pick`, strane su od 1 do 2000;
//! - `skewed`: jedan `pick`, jedan pravougaonik je 2000 x 2000, a ostali
//!   1 x 1, pa skoro svaka tačka dolazi iz istog;
//! - `build`: samo `new`, za pravougaonike iz `large`;
//! - `session`: `new` i 10.000 poziva `pick` zajedno, isti pravougaonici.
//!
//! Spisak svih tačaka se kod velikih strana pravi samo za jedan pravougaonik.
//!
//! `scan` nije rešenje sa stranice: jedan slučajan broj, pa redom oduzimanje
//! broja tačaka, bez binarne pretrage.

use leetcode_0497_random_point_in_non_overlapping_rectangles::{
    alias, all_points, prefix_sums, reservoir,
};
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [1, 10, 100, 1_000, 10_000];
const ROUNDS: usize = 11;

type Runner = fn(&str, usize) -> f64;

struct Random(u64);

impl Random {
    fn below(&mut self, n: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        (self.0 >> 20) as usize % n
    }
}

/// Svaki u svom polju, pa se ne preklapaju.
fn rects(layout: &str, n: usize, random: &mut Random) -> Vec<Vec<i32>> {
    let wide = random.below(n);
    (0..n)
        .map(|i| {
            let (a, b) = (i as i32 % 100 * 3_000, i as i32 / 100 * 3_000);
            let mut side = || match layout {
                "small" => 1 + random.below(10) as i32,
                "skewed" if i == wide => 2_000,
                "skewed" => 1,
                _ => 1 + random.below(2_000) as i32,
            };
            let (w, h) = (side(), side());
            vec![a, b, a + w, b + h]
        })
        .collect()
}

mod scan {
    use std::cell::Cell;

    pub struct Solution {
        rects: Vec<Vec<i32>>,
        points: Vec<u64>,
        total: u64,
        state: Cell<u64>,
    }

    impl Solution {
        pub fn with_seed(rects: Vec<Vec<i32>>, seed: u64) -> Self {
            let count = |r: &Vec<i32>| (r[2] - r[0] + 1) as u64 * (r[3] - r[1] + 1) as u64;
            let points: Vec<u64> = rects.iter().map(count).collect();
            let total = points.iter().sum();
            Self {
                rects,
                points,
                total,
                state: Cell::new(seed),
            }
        }

        pub fn pick(&self) -> Vec<i32> {
            let mut ticket = self.below(self.total);
            let mut i = 0;
            while ticket >= self.points[i] {
                ticket -= self.points[i];
                i += 1;
            }
            let rect = &self.rects[i];
            let (width, index) = (rect[2] - rect[0] + 1, ticket as i32);
            vec![rect[0] + index % width, rect[1] + index / width]
        }

        fn below(&self, n: u64) -> u64 {
            loop {
                let mut z = self.state.get().wrapping_add(0x9E37_79B9_7F4A_7C15);
                self.state.set(z);
                z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
                z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
                z ^= z >> 31;
                let wide = z as u128 * n as u128;
                let low = wide as u64;
                if low >= n || low >= n.wrapping_neg() % n {
                    return (wide >> 64) as u64;
                }
            }
        }
    }
}

macro_rules! runner {
    ($module:ident) => {{
        /// Medijana u nanosekundama.
        fn measure(layout: &str, n: usize) -> f64 {
            let mut random = Random(0x2545_F491_4F6C_DD1D);
            let rects = rects(layout, n, &mut random);
            let whole = layout == "session";
            let picks = !whole && layout != "build";
            let kept = picks.then(|| $module::Solution::with_seed(rects.clone(), 7));
            let mut samples: Vec<f64> = (0..ROUNDS)
                .map(|_| {
                    let (mut spent, mut calls, mut turns) = (Duration::ZERO, 0, 0);
                    while spent < Duration::from_millis(3) && turns < 200 {
                        turns += 1;
                        if let Some(kept) = &kept {
                            let many = (1_000_000 / n).clamp(64, 4_096);
                            let start = Instant::now();
                            for _ in 0..many {
                                black_box(black_box(kept).pick());
                            }
                            spent += start.elapsed();
                            calls += many;
                            continue;
                        }
                        let count = if whole { 1 } else { (5_000 / n).clamp(1, 500) };
                        let lists = vec![rects.clone(); count];
                        let mut done = Vec::with_capacity(count);
                        let start = Instant::now();
                        for list in lists {
                            let one = $module::Solution::with_seed(black_box(list), 7);
                            for _ in 0..if whole { 10_000 } else { 0 } {
                                black_box(one.pick());
                            }
                            done.push(one);
                        }
                        spent += start.elapsed();
                        calls += done.len();
                    }
                    spent.as_nanos() as f64 / calls as f64
                })
                .collect();
            samples.sort_by(f64::total_cmp);
            samples[ROUNDS / 2]
        }
        (stringify!($module), measure as Runner)
    }};
}

fn main() {
    let solutions = [
        runner!(all_points),
        runner!(reservoir),
        runner!(prefix_sums),
        runner!(alias),
        runner!(scan),
    ];
    let mut sections = Vec::new();
    for layout in ["small", "large", "skewed", "build", "session"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, measure) in solutions {
                // Deset velikih je već oko 80 MB, a sto blizu gigabajta.
                if name == "all_points" && layout != "small" && n > 1 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = in_fresh_process(&format!("{layout}/{n}/{name}"), || measure(layout, n));
                println!("{layout:<8} n={n:>6}  {name:<12} {ns:>13.1} ns");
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
