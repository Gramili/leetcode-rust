//! Meri tri rešenja, `sort` i `sort_unstable`, i upisuje `bench.json`.
//! `cargo run --release -p algo_counting_radix_sort --example bench`
//!
//! Svaki krug uređuje više različitih nizova, jer bi jedan kratak niz procesor
//! naučio napamet. Uređivanje menja ulaz, pa se pre svakog poziva kopira; vreme
//! kopiranja se meri posebno i oduzima.

use algo_counting_radix_sort::{SOLUTIONS, Sorter};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 9] = [10, 30, 100, 300, 1_000, 3_000, 10_000, 100_000, 1_000_000];
/// Toliko članova ukupno imaju različiti nizovi jednog kruga.
const POOL: usize = 20_000;
const ROUNDS: usize = 7;
/// Najkraće trajanje jednog kruga.
const ROUND: Duration = Duration::from_millis(5);

/// Xorshift sa fiksnim semenom: isti ulazi pri svakom pokretanju.
struct Random(u64);

impl Random {
    fn below(&mut self, n: u64) -> u64 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        self.0 % n
    }
}

/// Medijana po krugu, u nanosekundama. Sat se čita oko celog kruga, a ne oko
/// poziva, pa se broj ponavljanja udvostručuje dok krug ne traje bar `ROUND`.
/// Krug duži od 50 ms meri se tri puta.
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
        if spent.as_millis() > 50 && samples.len() >= 3 {
            break;
        }
    }
    samples.sort_by(f64::total_cmp);
    samples[samples.len() / 2]
}

fn main() {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let mut sections = Vec::new();
    // Raspon vrednosti: brojanje traži po jedan brojač za svaku.
    let layouts = [
        ("milion", 1_000_000),
        ("uzak", 1_000),
        ("sirok", 50_000_000),
        ("uredjen", 1_000_000),
    ];
    for (layout, range) in layouts {
        let mut rows = Vec::new();
        for n in SIZES {
            // Brojač po vrednosti: jedan niz je dovoljan i predugačak posao.
            let count = if layout == "sirok" && n < 1_000 {
                20
            } else {
                (POOL / n).max(1)
            };
            let pool: Vec<Vec<i32>> = (0..count)
                .map(|_| {
                    let mut v: Vec<i32> = (0..n).map(|_| random.below(range) as i32).collect();
                    if layout == "uredjen" {
                        v.sort();
                    }
                    v
                })
                .collect();
            let mut work = vec![0i32; n];
            let copy = measure(|| {
                for v in &pool {
                    work.copy_from_slice(black_box(v));
                    black_box(&mut work);
                }
            });
            let mut fields = vec![format!("\"n\": {n}")];
            let std: [(&str, Sorter); 2] = [
                ("std", |v| v.sort()),
                ("std_unstable", |v| v.sort_unstable()),
            ];
            for (name, sort) in SOLUTIONS.into_iter().chain(std) {
                // Sa 50 miliona brojača je i jedan niz dovoljan za krug.
                let used = if layout == "sirok" && name == "counting" {
                    1
                } else {
                    count
                };
                let both = measure(|| {
                    for v in &pool[..used] {
                        work.copy_from_slice(black_box(v));
                        sort(black_box(&mut work));
                    }
                });
                let ns = (both / used as f64 - copy / count as f64).max(0.0);
                println!("{layout:<8} n={n:>8}  {name:<13} {ns:>14.1} ns");
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju, da ostane tačna i posle premeštanja projekta.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
