//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0342_power_of_four --example bench`
//!
//! Vreme je za jedan broj. `n` je koliko puta broj može da se podeli sa 4.
//! Rasporedi:
//! - `exact`: tačno n četvorki; polovina brojeva su stepeni, a ostalo su
//!   dvaput i triput stepen, pa padaju na različitim uslovima;
//! - `mixed`: isto, ali sa 0 do n četvorki, izmešano;
//! - `random`: bilo koji broj od 1 do 4^n;
//! - `signed`: kao `mixed`, ali je svaki drugi broj, slučajno, negativan.
//!
//! Još tri načina nisu rešenja sa stranice: `library` su gotove metode
//! (`is_power_of_two` i `trailing_zeros`), `candidate` pravi jedini mogući
//! stepen iz `ilog2` i poredi ga sa brojem, a `two_masks` je izabrano
//! rešenje sa dva odvojena preseka.

use leetcode_0342_power_of_four::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [u32; 6] = [1, 2, 4, 8, 12, 14];
const ROUNDS: usize = 15;
/// Koliko se brojeva obradi između dva čitanja sata.
const WORK: usize = 50_000;

fn library(n: i32) -> bool {
    n > 0 && (n as u32).is_power_of_two() && n.trailing_zeros().is_multiple_of(2)
}

fn two_masks(n: i32) -> bool {
    n > 0 && n & (n - 1) == 0 && n & 0x5555_5555 != 0
}

fn candidate(n: i32) -> bool {
    n > 0 && n == 1 << (n.ilog2() & !1)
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
            let fours = match layout {
                "exact" => n,
                "mixed" | "signed" => random.below(n + 1),
                _ => return 1 + random.below(4_u32.pow(n)) as i32,
            };
            // triput 4^14 još staje u i32
            let number = 4_i32.pow(fours) * [1, 1, 2, 3][random.below(4) as usize];
            if layout == "signed" && random.below(2) == 0 {
                -number
            } else {
                number
            }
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
    for layout in ["exact", "mixed", "random", "signed"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain([
                ("library", library as Solver),
                ("candidate", candidate as Solver),
                ("two_masks", two_masks as Solver),
            ]) {
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>3}  {name:<10} {ns:>8.2} ns");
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
