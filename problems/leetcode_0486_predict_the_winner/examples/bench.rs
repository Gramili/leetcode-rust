//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0486_predict_the_winner --example bench`
//!
//! n je broj polja; zadatak dozvoljava do 20, a 101 i 1001 su tu samo da se
//! vidi kako vreme raste. Svaki krug prolazi kroz 64 različita slučajna reda
//! (za velika n manje), a njihove kopije se prave pre merenja.
//!
//! `row_always` nije rešenje sa stranice: isti jedan red, ali bez izlaza za
//! paran broj polja.

use leetcode_0486_predict_the_winner::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::Instant;

const SIZES: [usize; 8] = [3, 5, 10, 15, 19, 20, 101, 1001];
const ROUNDS: usize = 31;

fn row_always(nums: Vec<i32>) -> bool {
    let n = nums.len();
    let mut lead = nums.clone();
    for l in (0..n - 1).rev() {
        for r in l + 1..n {
            lead[r] = (nums[l] - lead[r]).max(nums[r] - lead[r - 1]);
        }
    }
    lead[n - 1] >= 0
}

struct Random(u64);

impl Random {
    fn row(&mut self, n: usize) -> Vec<i32> {
        (0..n)
            .map(|_| {
                self.0 ^= self.0 << 13;
                self.0 ^= self.0 >> 7;
                self.0 ^= self.0 << 17;
                (self.0 % 10_000_001) as i32
            })
            .collect()
    }
}

/// Medijana po pozivu, u nanosekundama.
fn measure(solve: Solution, rows: &[Vec<i32>], repeat: usize) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let inputs: Vec<Vec<i32>> = (0..repeat).flat_map(|_| rows.to_vec()).collect();
            let calls = inputs.len();
            let start = Instant::now();
            for nums in inputs {
                black_box(solve(black_box(nums)));
            }
            start.elapsed().as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut random = Random(486);
    let mut lines = Vec::new();
    for n in SIZES {
        let rows: Vec<Vec<i32>> = (0..if n > 1000 { 4 } else { 64 })
            .map(|_| random.row(n))
            .collect();
        let mut fields = vec![format!("\"n\": {n}")];
        for (name, solve) in SOLUTIONS
            .into_iter()
            .chain([("row_always", row_always as Solution)])
        {
            if name == "recursion" && n > 20 {
                fields.push(format!("\"{name}\": null"));
                continue;
            }
            let repeat = match (name, n) {
                ("recursion", 15..) => 1,
                (_, 101..) => 1,
                _ => 200,
            };
            let ns = measure(solve, &rows, repeat);
            println!("n={n:>5}  {name:<15} {ns:>14.1} ns");
            fields.push(format!("\"{name}\": {ns:.1}"));
        }
        lines.push(format!("    {{{}}}", fields.join(", ")));
    }
    // Putanja se čita pri pokretanju: ona upisana pri prevođenju bi posle
    // premeštanja projekta vodila na staro mesto.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(
        &path,
        format!("{{\n  \"random\": [\n{}\n  ]\n}}\n", lines.join(",\n")),
    )
    .expect("upis bench.json");
    println!("-> {path}");
}
