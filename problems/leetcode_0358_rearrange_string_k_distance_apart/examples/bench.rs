//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0358_rearrange_string_k_distance_apart --example bench`
//!
//! n je dužina teksta (zadatak dozvoljava do 300.000). Ulazi:
//! - `even`: svih 26 slova približno jednako često, k najveće moguće;
//! - `few`: četiri slova, različito česta, k najveće moguće;
//! - `heavy`: pola teksta je jedno slovo, k = 2;
//! - `fail`: kao `even`, ali je k za jedan preveliko, pa rasporeda nema.

use leetcode_0358_rearrange_string_k_distance_apart::{SOLUTIONS, Solution, best_letter};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [10, 100, 1_000, 10_000, 100_000];
const LAYOUTS: [&str; 4] = ["even", "few", "heavy", "fail"];
const ROUNDS: usize = 11;

struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 20) % limit as u64) as usize
    }
}

fn input(layout: &str, n: usize, random: &mut Random) -> (String, i32) {
    loop {
        // koje slovo je najčešće menja se od poziva do poziva
        let shift = random.below(26);
        let s: String = (0..n)
            .map(|i| {
                let c = match layout {
                    "few" => random.below(4).min(random.below(4)),
                    "heavy" if i % 2 == 0 => 0,
                    "heavy" => 1 + random.below(25),
                    _ => random.below(26),
                };
                (b'a' + ((c + shift) % 26) as u8) as char
            })
            .collect();
        let mut count = [0; 26];
        s.bytes().for_each(|b| count[(b - b'a') as usize] += 1);
        let most = *count.iter().max().unwrap();
        let tops = count.iter().filter(|&&c| c == most).count();
        if most == 1 {
            continue;
        }
        // najveći mogući razmak, isti uslov kao na stranici
        let limit = (n - tops) / (most - 1);
        let k = match layout {
            "heavy" => 2,
            "fail" => limit + 1,
            _ => limit,
        };
        if (2..=n).contains(&k) && (layout == "fail" || k <= limit) {
            return (s, k as i32);
        }
    }
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv dobija drugačiji tekst.
/// U vreme ulazi i oslobađanje ulaza i odgovora, jednako za sva rešenja.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let size = (20_000 / n).clamp(2, 500);
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(3) {
                let batch: Vec<_> = (0..size).map(|_| input(layout, n, &mut random)).collect();
                let start = Instant::now();
                for (s, k) in batch {
                    black_box(solve(black_box(s), black_box(k)));
                }
                spent += start.elapsed();
                calls += size;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut random = Random(77);
    for layout in LAYOUTS {
        let (s, k) = input(layout, 200, &mut random);
        let answer = best_letter::rearrange_string(s, k);
        assert_eq!(answer.is_empty(), layout == "fail", "{layout}");
    }
    let mut sections = Vec::new();
    for layout in LAYOUTS {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, layout, n);
                println!("{layout:<5} n={n:>7}  {name:<12} {ns:>13.1} ns");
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
