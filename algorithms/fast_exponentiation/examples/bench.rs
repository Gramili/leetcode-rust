//! Meri tri rešenja po modulu, i posebno običan stepen prema `u64::pow`.
//! Upisuje `bench.json`.
//! `cargo run --release -p algo_fast_exponentiation --example bench`
//!
//! Svaki krug prolazi kroz mnogo različitih ulaza, jer bi bitove jednog
//! izložioca procesor naučio napamet.

use algo_fast_exponentiation::SOLUTIONS;
use std::hint::black_box;
use std::time::{Duration, Instant};

/// Broj bitova izložioca.
const SIZES: [u32; 9] = [2, 4, 8, 12, 16, 20, 32, 48, 64];
const INPUTS: usize = 512;
const ROUNDS: usize = 15;
/// Najkraće trajanje jednog kruga.
const ROUND: Duration = Duration::from_millis(8);

/// Xorshift sa fiksnim semenom: isti ulazi pri svakom pokretanju.
struct Random(u64);

impl Random {
    fn next(&mut self) -> u64 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        self.0
    }
}

/// Medijana po krugu, u nanosekundama. Sat se čita oko celog kruga, a ne oko
/// poziva, pa se broj ponavljanja udvostručuje dok krug ne traje bar `ROUND`.
/// Krug duži od 100 ms meri se tri puta, a duži od sekunde samo jednom.
fn measure(mut round: impl FnMut()) -> f64 {
    let mut samples: Vec<f64> = Vec::new();
    let mut times = 1u32;
    while samples.len() < ROUNDS {
        let start = Instant::now();
        for _ in 0..times {
            round();
        }
        let spent = start.elapsed();
        if spent < ROUND {
            times *= 2;
            continue;
        }
        samples.push(spent.as_nanos() as f64 / f64::from(times));
        let enough = match spent.as_millis() {
            0..100 => ROUNDS,
            100..1000 => 3,
            _ => 1,
        };
        if samples.len() >= enough {
            break;
        }
    }
    samples.sort_by(f64::total_cmp);
    samples[samples.len() / 2]
}

/// Izložilac sa tačno toliko bitova, po zadatom rasporedu jedinica.
fn exponent(layout: &str, bits: u32, random: &mut Random) -> u64 {
    match layout {
        "jedinice" => u64::MAX >> (64 - bits),
        "dvojka" => 1 << (bits - 1),
        _ => (random.next() | 1 << 63) >> (64 - bits),
    }
}

fn by_loop(base: u64, exponent: u32) -> u64 {
    let mut result = 1;
    for _ in 0..exponent {
        result *= black_box(base);
    }
    result
}

fn by_squaring(mut base: u64, mut exponent: u32) -> u64 {
    let mut result = 1;
    while exponent > 0 {
        if exponent & 1 == 1 {
            result *= base;
        }
        exponent >>= 1;
        if exponent > 0 {
            base *= base;
        }
    }
    result
}

fn main() {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let mut sections = Vec::new();
    for layout in ["slucajan", "jedinice", "dvojka", "mali"] {
        let mut rows = Vec::new();
        for bits in SIZES {
            let inputs: Vec<(u64, u64, u64)> = (0..INPUTS)
                .map(|_| {
                    let modulus = if layout == "mali" {
                        1_000_000_007
                    } else {
                        random.next() | 1 << 63
                    };
                    (random.next(), exponent(layout, bits, &mut random), modulus)
                })
                .collect();
            let mut fields = vec![format!("\"n\": {bits}")];
            for (name, power) in SOLUTIONS {
                let slow = name == "one_by_one";
                if slow && bits > 20 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                // Množenje redom za duge izložioce traje, pa je ulaza manje.
                let used = if slow {
                    INPUTS.min(1 << (21 - bits))
                } else {
                    INPUTS
                };
                let ns = measure(|| {
                    for &(b, e, m) in &inputs[..used] {
                        black_box(power(black_box(b), black_box(e), black_box(m)));
                    }
                }) / used as f64;
                println!("{layout:<9} n={bits:>3}  {name:<11} {ns:>14.1} ns");
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }

    // Običan stepen, bez modula: izložioci do n, osnova 2 ili 3.
    let mut rows = Vec::new();
    for top in [5u32, 10, 20, 40] {
        let inputs: Vec<(u64, u32)> = (0..INPUTS)
            .map(|_| {
                (
                    random.next() % 2 + 2,
                    random.next() as u32 % (top / 2 + 1) + top / 2,
                )
            })
            .collect();
        let mut fields = vec![format!("\"n\": {top}")];
        type Pow = fn(u64, u32) -> u64;
        let forms: [(&str, Pow); 3] = [
            ("loop", by_loop),
            ("squaring", by_squaring),
            ("std", u64::pow),
        ];
        for (name, power) in forms {
            let ns = measure(|| {
                for &(b, e) in &inputs {
                    black_box(power(black_box(b), black_box(e)));
                }
            }) / INPUTS as f64;
            println!("običan    e={top:>3}  {name:<11} {ns:>14.1} ns");
            fields.push(format!("\"{name}\": {ns:.1}"));
        }
        rows.push(format!("    {{{}}}", fields.join(", ")));
    }
    sections.push(format!("  \"obican\": [\n{}\n  ]", rows.join(",\n")));

    // Putanja se čita pri pokretanju, da ostane tačna i posle premeštanja projekta.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
