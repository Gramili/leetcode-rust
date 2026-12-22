//! Meri tri rešenja sa stranice, a na istim ulazima i merge sort, quicksort i
//! biblioteku, i posebno samo pravljenje gomile. Upisuje `bench.json`.
//! `cargo run --release -p algo_heapsort --example bench`
//!
//! Svaki krug sortira više različitih nizova, jer bi jedan kratak niz procesor
//! naučio napamet. Sortiranje menja ulaz, pa se pre svakog poziva kopira; vreme
//! kopiranja se meri posebno i oduzima.

use algo_heapsort::{SOLUTIONS, Sorter, heapsort, push_up};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 7] = [10, 30, 100, 1_000, 10_000, 100_000, 1_000_000];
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

/// Samo za slučajan raspored: 80 MB, više nego što staje u keš memoriju.
const BEYOND_CACHE: usize = 10_000_000;
/// Izbor je O(n²), pa bi milion elemenata trajao satima.
const SELECTION_LIMIT: usize = 100_000;

fn input(n: usize, layout: &str, random: &mut Random) -> Vec<i64> {
    let values = if layout == "malo" { 8 } else { 1_000_000 };
    let mut v: Vec<i64> = (0..n).map(|_| random.below(values) as i64).collect();
    match layout {
        "sortiran" => v.sort(),
        "obrnut" => v.sort_by(|a, b| b.cmp(a)),
        _ => {}
    }
    v
}

fn main() {
    let others: [(&str, Sorter); 7] = [
        ("merge_sort", algo_merge_sort::merge_sort::sort),
        ("quicksort", algo_quicksort::three_way::sort),
        ("quicksort_median", algo_quicksort::median_pivot::sort),
        ("std_stable", |v| v.sort()),
        ("std_unstable", |v| v.sort_unstable()),
        ("build_up", push_up::build_heap),
        ("build_down", heapsort::build_heap),
    ];
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let mut sections = Vec::new();
    for layout in ["slucajan", "sortiran", "obrnut", "malo"] {
        let mut rows = Vec::new();
        let beyond = (layout == "slucajan").then_some(BEYOND_CACHE);
        for n in SIZES.into_iter().chain(beyond) {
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
            for (name, sort) in SOLUTIONS.into_iter().chain(others) {
                // Podela na dva dela je na ponavljanjima kvadratna, pa se meri
                // samo na slučajnom rasporedu.
                let skip = match name {
                    "selection" => n > SELECTION_LIMIT,
                    "quicksort_median" => layout != "slucajan",
                    _ => false,
                };
                if skip {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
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
