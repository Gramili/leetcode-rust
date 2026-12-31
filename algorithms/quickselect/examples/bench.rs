//! Meri četiri rešenja, uređivanje, gomilu i `select_nth_unstable`, i upisuje
//! `bench.json`. `cargo run --release -p algo_quickselect --example bench`
//!
//! Svaki krug obrađuje više različitih nizova, jer bi jedan kratak niz procesor
//! naučio napamet. Izbor menja ulaz, pa se pre svakog poziva kopira; vreme
//! kopiranja se meri posebno i oduzima.

use algo_quickselect::{SOLUTIONS, Selector, median_of_three_killer};
use std::collections::BinaryHeap;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [10, 100, 1_000, 10_000, 100_000];
/// Toliko članova ukupno imaju različiti nizovi jednog kruga.
const POOL: usize = 20_000;
const ROUNDS: usize = 9;
/// Najkraće trajanje jednog kruga.
const ROUND: Duration = Duration::from_millis(5);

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
/// Krug duži od 100 ms meri se tri puta, a duži od pola sekunde samo jednom.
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
            100..500 => 3,
            _ => 1,
        };
        if samples.len() >= enough {
            break;
        }
    }
    samples.sort_by(f64::total_cmp);
    samples[samples.len() / 2]
}

/// Uređivanje celog niza, pa čitanje jednog mesta.
fn by_sorting(v: &mut [i64], k: usize) -> i64 {
    v.sort_unstable();
    v[k]
}

/// Gomila od k + 1 najmanjih, na vrhu je najveći od njih.
fn by_heap(v: &mut [i64], k: usize) -> i64 {
    let mut heap: BinaryHeap<i64> = v[..=k].iter().copied().collect();
    for &x in &v[k + 1..] {
        let mut top = heap.peek_mut().expect("gomila nije prazna");
        if x < *top {
            *top = x;
        }
    }
    *heap.peek().expect("gomila nije prazna")
}

fn by_std(v: &mut [i64], k: usize) -> i64 {
    *v.select_nth_unstable(k).1
}

fn input(n: usize, layout: &str, random: &mut Random) -> Vec<i64> {
    match layout {
        "jednaki" => return vec![random.below(1_000_000) as i64; n],
        "podmetnut" => return median_of_three_killer(n),
        _ => {}
    }
    let mut v: Vec<i64> = (0..n).map(|_| random.below(1_000_000) as i64).collect();
    if layout == "sortiran" {
        v.sort();
    }
    v
}

fn main() {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let mut sections = Vec::new();
    // Traži se sredina, osim u „mali_k“, gde se traži peti najmanji.
    for layout in ["slucajan", "sortiran", "podmetnut", "jednaki", "mali_k"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let k = if layout == "mali_k" { 4 } else { n / 2 };
            let count = if layout == "podmetnut" {
                1
            } else {
                (POOL / n).max(if n < 100_000 { 1 } else { 5 })
            };
            let pool: Vec<Vec<i64>> = (0..count).map(|_| input(n, layout, &mut random)).collect();
            let mut work = vec![0i64; n];
            let copy = measure(|| {
                for v in &pool {
                    work.copy_from_slice(black_box(v));
                    black_box(&mut work);
                }
            }) / count as f64;
            let mut fields = vec![format!("\"n\": {n}")];
            let others: [(&str, Selector); 3] =
                [("sorting", by_sorting), ("heap", by_heap), ("std", by_std)];
            for (name, select) in SOLUTIONS.into_iter().chain(others) {
                // Kvadratno rešenje na dugačkom nizu: jedan niz je dovoljan.
                let slow = name == "last_pivot" && n == 100_000 && layout != "slucajan";
                let used = if slow { 1 } else { count };
                let both = measure(|| {
                    for v in &pool[..used] {
                        work.copy_from_slice(black_box(v));
                        black_box(select(black_box(&mut work), k));
                    }
                }) / used as f64;
                let ns = (both - copy).max(0.0);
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
