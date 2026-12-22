//! Meri tri rešenja i `slice::sort_unstable`, i upisuje `bench.json`.
//! `cargo run --release -p algo_quicksort --example bench`
//!
//! Svaki krug sortira više različitih nizova, jer bi jedan kratak niz procesor
//! naučio napamet. Sortiranje menja ulaz, pa se pre svakog poziva kopira; vreme
//! kopiranja se meri posebno i oduzima.

use algo_quicksort::SOLUTIONS;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [10, 30, 100, 1_000, 10_000, 100_000];
/// Toliko elemenata ukupno imaju različiti nizovi jednog kruga.
const POOL: usize = 20_000;
const ROUNDS: usize = 15;
/// Najkraće trajanje jednog kruga.
const ROUND: Duration = Duration::from_millis(8);

/// Xorshift sa fiksnim semenom: isti ulazi pri svakom pokretanju.
struct Random(u64);

impl Random {
    fn below(&mut self, n: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        (self.0 % n as u64) as usize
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

fn input(n: usize, layout: &str, random: &mut Random) -> Vec<i64> {
    match layout {
        "jednaki" => return vec![random.below(1_000_000) as i64; n],
        "malo" => return (0..n).map(|_| random.below(8) as i64).collect(),
        _ => {}
    }
    let mut v: Vec<i64> = (0..n).map(|_| random.below(1_000_000) as i64).collect();
    match layout {
        "sortiran" => v.sort(),
        "obrnut" => v.sort_by(|a, b| b.cmp(a)),
        "planina" => {
            // Raste do sredine, pa opada: parni po veličini idu sleva, a
            // neparni zdesna.
            let mut values = v.clone();
            values.sort();
            for (i, x) in values.into_iter().enumerate() {
                let place = if i % 2 == 0 { i / 2 } else { n - 1 - i / 2 };
                v[place] = x;
            }
        }
        _ => {}
    }
    v
}

fn main() {
    // Pivot sa ivice na uređenom nizu ide u dubinu n, a to ne staje na
    // običan stek. Zato merenje radi u niti sa velikim stekom.
    std::thread::Builder::new()
        .stack_size(1 << 30)
        .spawn(run)
        .expect("nit za merenje")
        .join()
        .expect("merenje");
}

fn run() {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let mut sections = Vec::new();
    for layout in [
        "slucajan", "sortiran", "obrnut", "planina", "malo", "jednaki",
    ] {
        let mut rows = Vec::new();
        for n in SIZES {
            let count = (POOL / n).max(1);
            let pool: Vec<Vec<i64>> = (0..count).map(|_| input(n, layout, &mut random)).collect();
            let mut work = vec![0i64; n];
            let copy = measure(|| {
                for v in &pool {
                    work.copy_from_slice(black_box(v));
                    black_box(&mut work);
                }
            });
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, sort) in SOLUTIONS
                .into_iter()
                .chain([("std", std_unstable as fn(&mut [i64]))])
            {
                let both = measure(|| {
                    for v in &pool {
                        work.copy_from_slice(black_box(v));
                        sort(black_box(&mut work));
                    }
                });
                let ns = (both - copy).max(0.0) / count as f64;
                println!("{layout:<9} n={n:>7}  {name:<12} {ns:>14.1} ns");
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

fn std_unstable(v: &mut [i64]) {
    v.sort_unstable();
}
