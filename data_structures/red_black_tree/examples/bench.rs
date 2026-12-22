//! Meri tri binarna stabla, B-stablo sa susedne stranice i `BTreeSet`, i
//! upisuje `bench.json`.
//! `cargo run --release -p ds_red_black_tree --example bench`
//!
//! Četiri rasporeda, a broj je uvek vreme po jednoj operaciji:
//! - `uzlazno`: pravljenje skupa, ključevi od najmanjeg ka najvećem;
//! - `dodavanje`: isto, nasumičnim redom;
//! - `trazenje`: pretraga u skupu dodavanom nasumičnim redom; pola traženih
//!   ključeva postoji, a pola ne;
//! - `smena`: jedan ključ izlazi, drugi ulazi, a veličina ostaje ista.

use ds_b_tree::{WIDTH, b_tree::BTree};
use ds_red_black_tree::{
    OrderedSet, rebuilt::RebuiltTree, red_black::RedBlackTree, search_tree::SearchTree,
};
use leetcode_types::bench::in_fresh_process;
use std::collections::BTreeSet;
use std::hint::black_box;
use std::time::{Duration, Instant};

/// B-stablo ume samo da doda i da nađe; brisanje nema.
#[derive(Default)]
struct Wide(BTree<WIDTH>);

impl OrderedSet for Wide {
    fn insert(&mut self, key: i32) -> bool {
        self.0.insert(key)
    }
    fn remove(&mut self, _: i32) -> bool {
        unreachable!("raspored sa brisanjem se za B-stablo ne meri")
    }
    fn contains(&self, key: i32) -> bool {
        self.0.contains(key)
    }
    fn keys(&self) -> Vec<i32> {
        self.0.to_vec()
    }
}

const SIZES: [usize; 5] = [100, 1_000, 10_000, 100_000, 1_000_000];
const LAYOUTS: [&str; 4] = ["uzlazno", "dodavanje", "trazenje", "smena"];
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

/// Ključevi kruže kroz spisak dvaput duži od skupa: izlazi onaj koji je
/// najduže u skupu, a ulazi sledeći.
fn swap_time<S: OrderedSet>(n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let ring = keys(2 * n, true, &mut random);
    let mut set: S = build(&ring[..n]);
    let (mut samples, mut total, mut at) = (Vec::new(), Duration::ZERO, 0);
    while samples.len() < ROUNDS && total < ENOUGH {
        let (mut calls, start) = (0, Instant::now());
        while start.elapsed() < ROUND {
            for _ in 0..500 {
                black_box(set.remove(ring[at]));
                black_box(set.insert(ring[(at + n) % (2 * n)]));
                at = (at + 1) % (2 * n);
            }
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
        "smena" => swap_time::<S>(n),
        _ => build_time::<S>(n, layout == "dodavanje"),
    }
}

type Measure = fn(&str, usize) -> f64;

fn main() {
    const ALL: usize = usize::MAX;
    // Ime, merenje i najveći skup do kog merenje još ima smisla, redom kao
    // u `LAYOUTS`.
    let sets: [(&str, Measure, [usize; 4]); 5] = [
        (
            "search_tree",
            measure::<SearchTree>,
            [10_000, ALL, ALL, ALL],
        ),
        ("rebuilt", measure::<RebuiltTree>, [10_000, ALL, ALL, ALL]),
        ("red_black", measure::<RedBlackTree>, [ALL; 4]),
        ("b_tree", measure::<Wide>, [ALL, ALL, ALL, 0]),
        ("std", measure::<BTreeSet<i32>>, [ALL; 4]),
    ];
    let mut sections = Vec::new();
    for (which, layout) in LAYOUTS.iter().enumerate() {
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
