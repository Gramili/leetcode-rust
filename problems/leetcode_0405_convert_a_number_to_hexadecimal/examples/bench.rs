//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0405_convert_a_number_to_hexadecimal --example bench`
//!
//! n je broj heksadecimalnih cifara, od 1 do 8. Rasporedi: `exact` su
//! slučajni brojevi sa tačno n cifara, a `mixed` brojevi od 1 do n cifara,
//! izmešani, da dužina ne može da se pogodi. Svaki poziv dobija drugačiji
//! broj, a sat se čita oko celog kruga.
//!
//! Još dva načina nisu rešenja sa stranice: `library` je `format!("{:x}")`,
//! a `parallel` računa svih osam cifara odjednom, u jednom u64.

use leetcode_0405_convert_a_number_to_hexadecimal::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

#[path = "support/delayed_free.rs"]
mod delayed_free;
use delayed_free::{DelayedFree, without_free};

#[global_allocator]
static ALLOCATOR: DelayedFree = DelayedFree;

const ROUNDS: usize = 15;
/// Koliko se brojeva obradi između dva čitanja sata.
const BATCH: usize = 2_000;

fn library(num: i32) -> String {
    format!("{num:x}")
}

fn parallel(num: i32) -> String {
    let bits = num as u32;
    // Razmakni osam grupa od po četiri bita, svaku u svoj bajt.
    let mut x = u64::from(bits);
    x = (x | x << 16) & 0x0000_FFFF_0000_FFFF;
    x = (x | x << 8) & 0x00FF_00FF_00FF_00FF;
    x = (x | x << 4) & 0x0F0F_0F0F_0F0F_0F0F;
    // U bajtovima gde je cifra 10 ili veća nastane jedinica.
    let letters = (x + 0x0606_0606_0606_0606) >> 4 & 0x0101_0101_0101_0101;
    let text = (x + 0x3030_3030_3030_3030 + letters * 39).to_be_bytes();
    let zeros = (bits | 1).leading_zeros() as usize / 4;
    String::from_utf8(text[zeros..].to_vec()).expect("samo cifre i slova")
}

/// Medijana po pozivu, u nanosekundama. Oslobađanje rezultata se ne meri.
fn measure(solve: Solution, layout: &str, n: u32) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: u32| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) as u32 % limit
    };
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(5) {
                let batch: Vec<i32> = (0..BATCH)
                    .map(|_| {
                        let digits = if layout == "mixed" { 1 + below(n) } else { n };
                        // prva cifra nije nula, ostale su bilo koje
                        let first = 1 + below(15);
                        let rest = below(1 << 16) << 16 | below(1 << 16);
                        let low = (1_u32 << (4 * (digits - 1))) - 1;
                        (first << (4 * (digits - 1)) | rest & low) as i32
                    })
                    .collect();
                spent += without_free(|| {
                    let start = Instant::now();
                    for &num in &batch {
                        black_box(solve(black_box(num)));
                    }
                    start.elapsed()
                });
                calls += BATCH;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    for num in [0, 9, 10, 26, 255, 256, i32::MAX, -1, i32::MIN] {
        assert_eq!(parallel(num), library(num));
    }
    let mut sections = Vec::new();
    for layout in ["exact", "mixed"] {
        let mut rows = Vec::new();
        for n in 1..=8 {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain([
                ("library", library as Solution),
                ("parallel", parallel as Solution),
            ]) {
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n}  {name:<11} {ns:>8.1} ns");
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
