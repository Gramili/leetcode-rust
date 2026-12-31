//! Meri tri rešenja i upisuje `bench.json`; posebno ista dva brža postupka
//! nad `u128`, gde deljenje više nije jedna instrukcija procesora.
//! `cargo run --release -p algo_euclid --example bench`
//!
//! Svaki krug prolazi kroz mnogo različitih parova, da procesor ne bi naučio
//! grananja jednog para napamet.

use algo_euclid::SOLUTIONS;
use std::hint::black_box;
use std::time::{Duration, Instant};

/// Broj bitova većeg broja.
const SIZES: [u32; 8] = [8, 16, 24, 32, 40, 48, 56, 63];
const PAIRS: usize = 1_000;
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

    /// Slučajan broj sa tačno toliko bitova.
    fn bits(&mut self, bits: u32) -> u64 {
        (self.next() | 1 << 63) >> (64 - bits)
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

/// Najveći susedni par Fibonačijevih brojeva sa najviše toliko bitova.
fn fibonacci(bits: u32) -> (u64, u64) {
    let (mut a, mut b) = (2u64, 1u64);
    while (a + b) >> bits == 0 {
        (a, b) = (a + b, a);
    }
    (a, b)
}

/// Par za zadati raspored, ili ništa kad za tu dužinu nema smisla.
fn pair(layout: &str, bits: u32, random: &mut Random) -> (u64, u64) {
    match layout {
        "slucajan" => (random.bits(bits), random.bits(bits)),
        "fibonaci" => {
            // Zajednički činilac ne menja broj deljenja, a parove razlikuje.
            let (a, b) = fibonacci(bits - 3);
            let d = random.next() % 8 + 1;
            (a * d, b * d)
        }
        _ => (random.bits(bits), random.bits(6)),
    }
}

/// Isti postupci nad 128 bita, samo za poređenje.
fn remainder_128(mut a: u128, mut b: u128) -> u128 {
    while b != 0 {
        (a, b) = (b, a % b);
    }
    a
}

fn binary_128(mut a: u128, mut b: u128) -> u128 {
    if a == 0 || b == 0 {
        return a | b;
    }
    let shared = (a | b).trailing_zeros();
    a >>= a.trailing_zeros();
    b >>= b.trailing_zeros();
    while a != b {
        let diff = a.abs_diff(b);
        a = a.min(b);
        b = diff >> diff.trailing_zeros();
    }
    a << shared
}

fn main() {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let mut sections = Vec::new();
    for layout in ["slucajan", "fibonaci", "daleki"] {
        let mut rows = Vec::new();
        for bits in SIZES {
            let pairs: Vec<(u64, u64)> = (0..PAIRS)
                .map(|_| pair(layout, bits, &mut random))
                .collect();
            let mut fields = vec![format!("\"n\": {bits}")];
            for (name, gcd) in SOLUTIONS {
                // Oduzimanje bi za daleke brojeve radilo milijarde koraka.
                if name == "subtract" && layout == "daleki" && bits > 24 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(|| {
                    for &(a, b) in &pairs {
                        black_box(gcd(black_box(a), black_box(b)));
                    }
                }) / PAIRS as f64;
                println!("{layout:<9} n={bits:>3}  {name:<10} {ns:>12.1} ns");
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }

    let mut rows = Vec::new();
    for bits in [64u32, 96, 127] {
        let mut wide = || {
            let high = u128::from(random.next() | 1 << 63) << 64;
            (high | u128::from(random.next())) >> (128 - bits)
        };
        let pairs: Vec<(u128, u128)> = (0..PAIRS).map(|_| (wide(), wide())).collect();
        let mut fields = vec![format!("\"n\": {bits}")];
        type Gcd128 = fn(u128, u128) -> u128;
        let both: [(&str, Gcd128); 2] = [("remainder", remainder_128), ("binary", binary_128)];
        for (name, gcd) in both {
            let ns = measure(|| {
                for &(a, b) in &pairs {
                    black_box(gcd(black_box(a), black_box(b)));
                }
            }) / PAIRS as f64;
            println!("u128      n={bits:>3}  {name:<10} {ns:>12.1} ns");
            fields.push(format!("\"{name}\": {ns:.1}"));
        }
        rows.push(format!("    {{{}}}", fields.join(", ")));
    }
    sections.push(format!("  \"siroki\": [\n{}\n  ]", rows.join(",\n")));

    // Putanja se čita pri pokretanju, da ostane tačna i posle premeštanja projekta.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
