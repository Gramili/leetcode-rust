//! Meri tri reda po važnosti, gomilu sa četvoro dece i `BinaryHeap`, i
//! upisuje `bench.json`. `cargo run --release -p ds_binary_heap --example bench`
//!
//! Tri rasporeda:
//! - `stalno`: u redu stalno čeka n; najvažniji izađe, a uđe nov, manje važan
//!   od njega za nasumičan iznos, kao u rasporedu događaja. Vreme po paru;
//! - `deset`: n elemenata stigne zajedno, pa se izvadi deset najvećih. Vreme
//!   za ceo posao;
//! - `talas`: n elemenata uđe jedan po jedan, pa svi izađu. Vreme po elementu.

use ds_binary_heap::{Priority, heap, sorted, unsorted, wide};
use leetcode_types::bench::in_fresh_process;
use std::collections::BinaryHeap;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [10, 100, 1_000, 10_000, 100_000, 1_000_000];
const LAYOUTS: [&str; 3] = ["stalno", "deset", "talas"];
/// Najviše toliko se nov element razlikuje od onog koji je izašao.
const SPREAD: u64 = 1 << 30;
const ROUNDS: usize = 15;
/// Najkraće trajanje jednog kruga.
const ROUND: Duration = Duration::from_millis(8);

struct Random(u64);

impl Random {
    fn next(&mut self) -> u64 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        self.0 >> 16
    }
}

/// Medijana po krugu, u nanosekundama. `prepare` pravi ulaze za ceo krug i ne
/// meri se, a ni oslobađanje. Broj ulaza se udvostručuje dok krug ne traje
/// bar `ROUND`, pa je sat pročitan samo dvaput po krugu.
fn measure<I>(mut prepare: impl FnMut() -> I, mut work: impl FnMut(&mut I)) -> f64 {
    let (mut samples, mut times): (Vec<f64>, usize) = (Vec::new(), 1);
    loop {
        let mut inputs: Vec<I> = (0..times).map(|_| prepare()).collect();
        let start = Instant::now();
        for input in &mut inputs {
            work(input);
        }
        let spent = start.elapsed();
        if spent < ROUND {
            times *= 2;
            continue;
        }
        samples.push(spent.as_nanos() as f64 / times as f64);
        // Krug duži od 100 ms meri se tri puta, a duži od sekunde jednom.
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

fn run<Q: Priority<u64>>(layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let items = |random: &mut Random| -> Vec<u64> {
        (0..n).map(|_| (1 << 60) - random.next() % SPREAD).collect()
    };
    match layout {
        "stalno" => {
            let mut queue = Q::from(items(&mut random));
            // Da se raspored ustali pre merenja.
            for _ in 0..(2 * n).min(20_000) {
                let top = queue.take().unwrap_or(1 << 60);
                queue.put(top - random.next() % SPREAD);
            }
            let steps = 1_000;
            measure(
                || {
                    (0..steps)
                        .map(|_| random.next() % SPREAD)
                        .collect::<Vec<_>>()
                },
                |less| {
                    for less in less {
                        let top = queue.take().unwrap_or(1 << 60);
                        queue.put(black_box(top) - *less);
                    }
                },
            ) / steps as f64
        }
        "deset" => measure(
            || (items(&mut random), None),
            |(items, kept)| {
                let mut queue = Q::from(std::mem::take(items));
                for _ in 0..10 {
                    black_box(queue.take());
                }
                // Red se oslobađa tek posle merenja.
                *kept = Some(queue);
            },
        ),
        _ => {
            measure(
                || items(&mut random),
                |items| {
                    let mut queue = Q::from(Vec::new());
                    for &item in &*items {
                        queue.put(item);
                    }
                    while let Some(item) = queue.take() {
                        black_box(item);
                    }
                },
            ) / n as f64
        }
    }
}

/// Deset najvećih kad gomila nije napravljena odjednom, nego ubacivanjem.
fn one_by_one(layout: &str, n: usize) -> f64 {
    if layout != "deset" {
        return run::<heap::Heap<u64>>(layout, n);
    }
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    measure(
        || {
            let items: Vec<u64> = (0..n).map(|_| (1 << 60) - random.next() % SPREAD).collect();
            (items, None)
        },
        |(items, kept)| {
            let mut queue = heap::Heap::new();
            for &item in &*items {
                queue.push(item);
            }
            for _ in 0..10 {
                black_box(queue.pop());
            }
            *kept = Some(queue);
        },
    )
}

type Runner = fn(&str, usize) -> f64;

fn main() {
    const ALL: usize = usize::MAX;
    // Ime, merenje i najveći n do kog merenje još ima smisla.
    let kinds: [(&str, Runner, [usize; 3]); 6] = [
        ("unsorted", run::<unsorted::Bag<u64>>, [ALL, ALL, 10_000]),
        ("sorted", run::<sorted::Line<u64>>, [ALL, ALL, 100_000]),
        ("heap", run::<heap::Heap<u64>>, [ALL; 3]),
        ("four", run::<wide::Heap<u64, 4>>, [ALL; 3]),
        ("one_by_one", one_by_one, [0, ALL, 0]),
        ("std", run::<BinaryHeap<u64>>, [ALL; 3]),
    ];
    let mut sections = Vec::new();
    for (which, layout) in LAYOUTS.iter().enumerate() {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, run, limits) in &kinds {
                if n > limits[which] {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                // Svako merenje kreće od čiste memorije.
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || run(layout, n));
                fields.push(format!("\"{name}\": {ns:.2}"));
            }
            eprintln!("{layout}: {}", fields.join(", "));
            rows.push(format!("    {{ {} }}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju, da ostane tačna i posle premeštanja.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let json = format!("{{\n{}\n}}\n", sections.join(",\n"));
    std::fs::write(format!("{root}/bench.json"), json).expect("bench.json");
}
