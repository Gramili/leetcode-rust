//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0371_sum_of_two_integers --example bench`
//!
//! `n` je broj bitova sabiraka. Rasporedi: `positive` (oba pozitivna),
//! `signs` (jedan pozitivan, jedan negativan) i `chain` (prenos putuje kroz
//! tačno n mesta, dakle n krugova petlje sa XOR-om). `plus` je običan znak
//! `+` u istoj petlji: cena samog poziva.

use leetcode_0371_sum_of_two_integers::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [u32; 8] = [1, 2, 4, 8, 10, 16, 24, 30];
const ROUNDS: usize = 15;

struct Random(u64);

impl Random {
    fn next(&mut self) -> u64 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        self.0 >> 20
    }

    /// Slučajan broj od `bits` bitova, od 0 do 31.
    fn bits(&mut self, bits: u32) -> i32 {
        self.next() as i32 & ((1_u32 << bits) - 1) as i32
    }
}

fn pair(layout: &str, n: u32, random: &mut Random) -> (i32, i32) {
    let (a, b) = match layout {
        "positive" => (random.bits(n), random.bits(n)),
        "signs" => (random.bits(n), !random.bits(n)),
        // jedinice na gornjih n mesta, i još jedna na najnižem od njih;
        // ispod toga su slučajni bitovi koji prenos ne prave
        _ => (-1 << (32 - n), 1 << (32 - n) | random.bits(32 - n)),
    };
    if random.next() & 1 == 0 {
        (a, b)
    } else {
        (b, a)
    }
}

/// Medijana za jedan zbir, u nanosekundama. Pozivi su vezani u lanac:
/// `zero` je nula, ali prevodilac to ne zna, pa svaki poziv čeka prethodni.
fn measure(solve: Solver, pairs: &[(i32, i32)]) -> f64 {
    let zero = black_box(0);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0usize);
            while spent < Duration::from_millis(4) {
                let solve = black_box(solve);
                let start = Instant::now();
                let mut last = 0;
                for &(a, b) in pairs {
                    last = solve(a ^ (last & zero), b);
                }
                black_box(last);
                spent += start.elapsed();
                calls += pairs.len();
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut groups = Vec::new();
    for layout in ["positive", "signs", "chain"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut random = Random(0x2545_F491_4F6C_DD1D);
            let pairs: Vec<_> = (0..50_000).map(|_| pair(layout, n, &mut random)).collect();
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, &pairs);
                println!("{layout:<8} n={n:>3}  {name:<16} {ns:>8.2} ns");
                fields.push(format!("\"{name}\": {ns:.2}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        groups.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let pairs: Vec<_> = (0..50_000)
        .map(|_| pair("signs", 10, &mut random))
        .collect();
    let ns = measure(|a, b| a.wrapping_add(b), &pairs);
    println!("plus {ns:>8.2} ns");
    groups.push(format!("  \"plain\": [{{\"n\": 10, \"plus\": {ns:.2}}}]"));
    // Putanja se čita pri pokretanju: ona upisana pri prevođenju bi posle
    // premeštanja projekta vodila na staro mesto.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", groups.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
