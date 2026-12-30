//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0492_construct_the_rectangle --example bench`
//!
//! Na osi je granica površine, do 10^7, koliko zadatak dozvoljava. Svaki
//! poziv dobija površinu iz gornje polovine, između n / 2 i n. Rasporedi:
//! `random` je bilo koji broj, `prime` prost, `twice` dvostruki prost, a
//! `square` potpun kvadrat.
//!
//! Način koji nije rešenje sa stranice: `odd_down` je spuštanje od korena
//! koje za neparnu površinu preskače parne širine.

use leetcode_0492_construct_the_rectangle::{SOLUTIONS, Solution, down_from_root};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [i32; 6] = [100, 1_000, 10_000, 100_000, 1_000_000, 10_000_000];
const ROUNDS: usize = 11;
const EXTRA: [(&str, Solution); 1] = [("odd_down", odd_down)];

fn odd_down(area: i32) -> Vec<i32> {
    let mut width = f64::from(area).sqrt() as i32;
    let step = 1 + area % 2;
    if step == 2 && width % 2 == 0 {
        width -= 1;
    }
    while area % width != 0 {
        width -= step;
    }
    vec![area / width, width]
}

struct Random(u64);

impl Random {
    fn below(&mut self, limit: u64) -> u64 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        (self.0 >> 20) % limit
    }
}

fn is_prime(n: i32) -> bool {
    n > 1 && (2..).take_while(|d| d * d <= n).all(|d| n % d != 0)
}

fn input(layout: &str, n: i32, random: &mut Random) -> i32 {
    let mut between = |low: i32, high: i32| low + random.below((high - low + 1) as u64) as i32;
    match layout {
        "random" => between(n / 2, n),
        "square" => {
            let root = |x: i32| f64::from(x).sqrt() as i32;
            let side = between(root(n / 2), root(n));
            side * side
        }
        _ => {
            let times = if layout == "twice" { 2 } else { 1 };
            loop {
                let prime = between(n / 2 / times, n / times);
                if is_prime(prime) {
                    return prime * times;
                }
            }
        }
    }
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačiji ulaz.
fn measure(solve: Solution, layout: &str, n: i32, batch: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(5) {
                let inputs: Vec<_> = (0..batch).map(|_| input(layout, n, &mut random)).collect();
                let start = Instant::now();
                for given in inputs {
                    black_box(solve(black_box(given)));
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
    for area in 1..=20_000 {
        assert_eq!(odd_down(area), down_from_root::construct_rectangle(area));
    }

    let mut sections = Vec::new();
    for layout in ["random", "prime", "twice", "square"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain(EXTRA) {
                // Sat je spor, pa brza rešenja idu po hiljadu poziva u krugu.
                let slow = (1_000_000 / n as usize).clamp(4, 1_000);
                let batch = if name == "every_width" { slow } else { 1_000 };
                let ns = measure(solve, layout, n, batch);
                println!("{layout:<8} n={n:>8}  {name:<16} {ns:>13.1} ns");
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju, ne pri prevođenju.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
