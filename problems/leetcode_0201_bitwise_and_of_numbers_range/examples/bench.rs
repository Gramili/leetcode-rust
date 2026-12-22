//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0201_bitwise_and_of_numbers_range --example bench`
//!
//! `n` je broj bitova koji se gase, a vreme je za jedan opseg. Rasporedi:
//! tačno n, od 1 do n izmešano, i n uz krajeve `...0000` i `...1111`, gde
//! veći kraj ima najviše jedinica. `longest` je jedan opseg od 2^30 brojeva
//! koji nikad ne postane nula: najgori slučaj za petlju po brojevima.

use leetcode_0201_bitwise_and_of_numbers_range::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [u32; 8] = [1, 2, 4, 8, 12, 16, 24, 30];
const ROUNDS: usize = 15;
/// Najduži opseg, 2^16 brojeva, za koji se meri i petlja po brojevima.
const LAST_BRUTE: u32 = 16;

struct Random(u64);

impl Random {
    /// Slučajan broj od `bits` bitova, od 0 do 31.
    fn bits(&mut self, bits: u32) -> i32 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        (self.0 >> 20) as i32 & ((1_u32 << bits) - 1) as i32
    }
}

/// Opseg čiji se krajevi prvi put razlikuju na mestu n - 1. Najviši bit (30)
/// je uvek 1, da odgovor ne bi bio nula.
fn range(layout: &str, n: u32, random: &mut Random) -> (i32, i32) {
    let n = match layout {
        "mixed" => 1 + random.bits(16) as u32 % n,
        _ => n,
    };
    let start = (1 << 30 | random.bits(30)) >> n << n;
    let low = random.bits(n - 1);
    let high = random.bits(n - 1);
    match layout {
        "dense" => (start, start | ((1 << n) - 1)),
        _ => (start | low, start | 1 << (n - 1) | high),
    }
}

/// Medijana za jedan opseg, u nanosekundama. Pozivi su vezani u lanac:
/// odgovor je uvek nenegativan, pa je `last >> 31` nula i ne menja ulaz,
/// ali procesor mora da ga sačeka.
fn measure(solve: Solver, ranges: &[(i32, i32)], rounds: usize) -> f64 {
    let mut samples: Vec<f64> = (0..rounds)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0usize);
            while spent < Duration::from_millis(4) {
                let solve = black_box(solve);
                let start = Instant::now();
                let mut last = 0;
                for &(left, right) in ranges {
                    last = solve(left ^ (last >> 31), right);
                }
                black_box(last);
                spent += start.elapsed();
                calls += ranges.len();
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[rounds / 2]
}

fn main() {
    let mut groups = Vec::new();
    for layout in ["exact", "mixed", "dense"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut random = Random(0x2545_F491_4F6C_DD1D);
            let ranges: Vec<_> = (0..50_000).map(|_| range(layout, n, &mut random)).collect();
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                if name == "brute_force" && n > LAST_BRUTE {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                // petlja po brojevima dobija manje opsega, jer su dugi
                let count = match name {
                    "brute_force" => ranges.len().min(1 + 4_000_000 / (1 << n)),
                    _ => ranges.len(),
                };
                let ns = measure(solve, &ranges[..count], ROUNDS);
                println!("{layout:<7} n={n:>3}  {name:<18} {ns:>10.2} ns");
                fields.push(format!("\"{name}\": {ns:.2}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        groups.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Ostala rešenja ovde nisu zanimljiva: za njih je dužina opsega nebitna,
    // a jedan poziv je kraći od čitanja sata.
    let ns = measure(SOLUTIONS[0].1, &[(1 << 30, i32::MAX)], 3);
    println!("longest n= 30  brute_force {ns:>10.2} ns");
    groups.push(format!(
        "  \"longest\": [{{\"n\": 30, \"brute_force\": {ns:.0}}}]"
    ));
    // Putanja se čita pri pokretanju: ona upisana pri prevođenju bi posle
    // premeštanja projekta vodila na staro mesto.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", groups.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
