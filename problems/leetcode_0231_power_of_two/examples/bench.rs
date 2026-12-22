//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0231_power_of_two --example bench`
//!
//! Vreme je za jedan broj. `n` je broj nula na kraju binarnog zapisa, dakle
//! koliko puta broj može da se podeli sa 2. Rasporedi:
//! - `exact`: tačno n nula na kraju, ispred njih mali neparan broj;
//! - `mixed`: od 0 do n nula, izmešano;
//! - `random`: bilo koji broj od 1 do 2^n.
//!
//! `library` i `count_ones` nisu rešenja sa stranice, nego
//! `u32::is_power_of_two` i `count_ones() == 1`.

use leetcode_0231_power_of_two::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [u32; 7] = [1, 2, 4, 8, 16, 24, 28];
const ROUNDS: usize = 15;
/// Koliko se brojeva obradi između dva čitanja sata.
const WORK: usize = 50_000;

fn library(n: i32) -> bool {
    n > 0 && (n as u32).is_power_of_two()
}

fn count_ones(n: i32) -> bool {
    n > 0 && n.count_ones() == 1
}

struct Random(u64);

impl Random {
    fn below(&mut self, limit: u32) -> u32 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        (self.0 >> 20) as u32 % limit
    }
}

fn numbers(layout: &str, n: u32, random: &mut Random) -> Vec<i32> {
    (0..WORK)
        .map(|_| {
            let zeros = match layout {
                "exact" => n,
                "mixed" => random.below(n + 1),
                _ => return 1 + random.below(1 << n) as i32,
            };
            // polovina su stepeni dvojke, a ostalo su 3, 5 i 7 puta stepen
            let odd = if random.below(2) == 0 {
                1
            } else {
                3 + 2 * random.below(3)
            };
            (odd << zeros) as i32
        })
        .collect()
}

/// Medijana za jedan broj, u nanosekundama. Pozivi su vezani u lanac: `none`
/// je nula, ali prevodilac to ne zna, pa procesor mora da sačeka odgovor.
fn measure(solve: Solver, layout: &str, n: u32) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let none = black_box(0);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0usize);
            while spent < Duration::from_millis(4) {
                let nums = numbers(layout, n, &mut random);
                let solve = black_box(solve);
                let start = Instant::now();
                let mut last = false;
                for &x in &nums {
                    last = solve(x ^ (i32::from(last) & none));
                }
                black_box(last);
                spent += start.elapsed();
                calls += WORK;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut groups = Vec::new();
    for layout in ["exact", "mixed", "random"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain([
                ("library", library as Solver),
                ("count_ones", count_ones as Solver),
            ]) {
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>3}  {name:<14} {ns:>8.2} ns");
                fields.push(format!("\"{name}\": {ns:.2}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        groups.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju: ona upisana pri prevođenju bi posle
    // premeštanja projekta vodila na staro mesto.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", groups.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
