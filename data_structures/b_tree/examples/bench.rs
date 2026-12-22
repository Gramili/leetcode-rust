//! Meri uređen niz, binarno stablo, B-stablo i `BTreeSet`, i upisuje `bench.json`. B-stablo se meri u tri širine čvora.
//! `cargo run --release -p ds_b_tree --example bench`
//!
//! Tri rasporeda, a broj je uvek vreme po jednoj operaciji:
//! - `trazenje`: pretraga u skupu koji je dodavan nasumičnim redom; pola
//!   traženih ključeva postoji, a pola ne;
//! - `dodavanje`: pravljenje celog skupa, ključevi dolaze nasumičnim redom;
//! - `uzlazno`: isto, ali ključevi dolaze od najmanjeg ka najvećem.

use ds_b_tree::{OrderedSet, WIDTH, b_tree::BTree, search_tree::SearchTree, sorted_vec::SortedVec};
use leetcode_types::bench::in_fresh_process;
use std::collections::BTreeSet;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [100, 1_000, 10_000, 100_000, 1_000_000];
const ROUNDS: usize = 15;
/// Najkraće trajanje jednog kruga.
const ROUND: Duration = Duration::from_millis(8);
/// Posle toliko merenja jedne vrednosti se ne počinje nov krug.
const ENOUGH: Duration = Duration::from_secs(2);
/// Toliko različitih pretraga, da procesor ne nauči put napamet.
const QUERIES: usize = 100_000;

struct Random(u64);

impl Random {
    fn below(&mut self, n: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 16) % n as u64) as usize
    }
}

/// Parni brojevi od 0 do 2n, nasumičnim ili uzlaznim redom. Neparnih nema,
/// pa pretraga za njima uvek promaši, i to na svim mestima podjednako.
fn keys(n: usize, shuffled: bool, random: &mut Random) -> Vec<i32> {
    let mut keys: Vec<i32> = (0..n as i32).map(|i| 2 * i).collect();
    if shuffled {
        for i in (1..n).rev() {
            keys.swap(i, random.below(i + 1));
        }
    }
    keys
}

fn build<S: OrderedSet>(keys: &[i32]) -> S {
    let mut set = S::default();
    for &key in keys {
        set.insert(black_box(key));
    }
    set
}

fn median(mut samples: Vec<f64>) -> f64 {
    samples.sort_by(f64::total_cmp);
    samples[samples.len() / 2]
}

/// Sat se čita oko celog kruga. Oslobađanje skupa se ne meri.
fn build_time<S: OrderedSet>(n: usize, shuffled: bool) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let count = (20_000 / n).max(1);
    let (mut samples, mut total) = (Vec::new(), Duration::ZERO);
    while samples.len() < ROUNDS && total < ENOUGH {
        let (mut spent, mut calls) = (Duration::ZERO, 0);
        while spent < ROUND {
            let inputs: Vec<_> = (0..count).map(|_| keys(n, shuffled, &mut random)).collect();
            let mut sets = Vec::with_capacity(count);
            let start = Instant::now();
            for input in &inputs {
                sets.push(build::<S>(input));
            }
            spent += start.elapsed();
            calls += count * n;
            black_box(&mut sets);
        }
        total += spent;
        samples.push(spent.as_nanos() as f64 / calls as f64);
    }
    median(samples)
}

fn search_time<S: OrderedSet>(n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let set: S = build(&keys(n, true, &mut random));
    let queries: Vec<i32> = (0..QUERIES).map(|_| random.below(2 * n) as i32).collect();
    let (mut samples, mut total) = (Vec::new(), Duration::ZERO);
    let mut from = 0;
    while samples.len() < ROUNDS && total < ENOUGH {
        let (mut calls, start) = (0, Instant::now());
        while start.elapsed() < ROUND {
            // Kratak komad, da i spora pretraga stane u krug.
            let part = &queries[from..from + 1_000];
            let found = part.iter().filter(|&&key| set.contains(key)).count();
            black_box(found);
            from = (from + 1_000) % QUERIES;
            calls += 1_000;
        }
        total += start.elapsed();
        samples.push(start.elapsed().as_nanos() as f64 / f64::from(calls));
    }
    median(samples)
}

fn measure<S: OrderedSet>(layout: &str, n: usize) -> f64 {
    match layout {
        "trazenje" => search_time::<S>(n),
        _ => build_time::<S>(n, layout == "dodavanje"),
    }
}

type Measure = fn(&str, usize) -> f64;

fn main() {
    // Ime, merenje i najveći skup do kog merenje još ima smisla.
    let sets: [(&str, Measure, [usize; 3]); 6] = [
        (
            "sorted_vec",
            measure::<SortedVec>,
            [usize::MAX, 100_000, usize::MAX],
        ),
        (
            "search_tree",
            measure::<SearchTree>,
            [usize::MAX, usize::MAX, 10_000],
        ),
        ("b_tree", measure::<BTree<WIDTH>>, [usize::MAX; 3]),
        ("narrow", measure::<BTree<4>>, [usize::MAX; 3]),
        ("wide", measure::<BTree<128>>, [usize::MAX; 3]),
        ("std", measure::<BTreeSet<i32>>, [usize::MAX; 3]),
    ];
    let mut sections = Vec::new();
    for (which, layout) in ["trazenje", "dodavanje", "uzlazno"].iter().enumerate() {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, measure, limits) in &sets {
                if n > limits[which] {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                // Svaki skup kreće od čiste memorije.
                let id = format!("{layout} {n} {name}");
                let ns = in_fresh_process(&id, || measure(layout, n));
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            eprintln!("{layout}: {}", fields.join(", "));
            rows.push(format!("    {{ {} }}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju, da ostane tačna i posle premeštanja projekta.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let json = format!("{{\n{}\n}}\n", sections.join(",\n"));
    std::fs::write(format!("{root}/bench.json"), json).expect("bench.json");
}
