//! Meri uređenu mapu na četiri načina, i B+ stablo u još tri širine, i upisuje
//! `bench.json`. `cargo run --release -p ds_b_plus_tree --example bench`
//!
//! Ključ je `u32`, a vrednost `u64`. Ključevi su nasumični i različiti, i
//! dodaju se nasumičnim redom:
//! - `opseg`: sabiranje vrednosti iz opsega sa oko 100 zapisa, od nasumičnog
//!   mesta. Vreme po jednom upitu;
//! - `ceo`: sabiranje svih vrednosti, redom po ključu. Vreme po zapisu;
//! - `jedan`: vrednost za jedan ključ, koji uvek postoji;
//! - `dodavanje`: pravljenje cele mape. Vreme po zapisu;
//! - `memorija`: bajtova na heap-u po zapisu, sa praznim mestima.

use ds_b_plus_tree::{OrderedMap, WIDTH, b_plus_tree, b_tree, sorted_vec};
use leetcode_types::bench::in_fresh_process;
use std::alloc::{GlobalAlloc, Layout, System};
use std::collections::BTreeMap;
use std::hint::black_box;
use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering::Relaxed};
use std::time::{Duration, Instant};

const SIZES: [usize; 4] = [1_000, 10_000, 100_000, 1_000_000];
const LAYOUTS: [&str; 5] = ["opseg", "ceo", "jedan", "dodavanje", "memorija"];
const ROUNDS: usize = 15;
/// Najkraće trajanje jednog kruga.
const ROUND: Duration = Duration::from_millis(8);

/// Broji bajtove na heap-u, ali samo kad se to traži, da vreme ostane čisto.
struct Counting;
static COUNT: AtomicBool = AtomicBool::new(false);
static BYTES: AtomicUsize = AtomicUsize::new(0);

// SAFETY: svaki poziv ide pravo sistemskom alokatoru, sa istim argumentima;
// brojač sa strane ne dira memoriju.
unsafe impl GlobalAlloc for Counting {
    unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
        if COUNT.load(Relaxed) {
            BYTES.fetch_add(layout.size(), Relaxed);
        }
        unsafe { System.alloc(layout) }
    }
    unsafe fn dealloc(&self, at: *mut u8, layout: Layout) {
        if COUNT.load(Relaxed) {
            BYTES.fetch_sub(layout.size(), Relaxed);
        }
        unsafe { System.dealloc(at, layout) }
    }
}

#[global_allocator]
static ALLOCATOR: Counting = Counting;

struct Random(u64);

impl Random {
    fn next(&mut self) -> u32 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        (self.0 >> 20) as u32
    }
}

/// Različitim brojevima daje različite, a razbacane ključeve.
fn key(i: usize) -> u32 {
    let mut x = i as u32;
    x = (x ^ (x >> 16)).wrapping_mul(0x85EB_CA6B);
    x = (x ^ (x >> 13)).wrapping_mul(0xC2B2_AE35);
    x ^ (x >> 16)
}

/// Medijana po krugu, u nanosekundama. Sat se čita oko celog kruga, a broj
/// ponavljanja se udvostručuje dok krug ne traje bar `ROUND`.
fn measure(mut round: impl FnMut()) -> f64 {
    let (mut samples, mut times): (Vec<f64>, u32) = (Vec::new(), 1);
    loop {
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

/// `(ključ, vrednost)`, nasumičnim ili uzlaznim redom.
fn items(n: usize, ascending: bool) -> Vec<(u32, u64)> {
    let mut items: Vec<_> = (0..n).map(|i| (key(i), i as u64)).collect();
    if ascending {
        items.sort_unstable();
    }
    items
}

fn fill<T: OrderedMap>(items: &[(u32, u64)]) -> T {
    let mut map = T::default();
    for &(key, value) in items {
        map.put(key, value);
    }
    map
}

/// `ascending` puni mapu uzlazno kad se samo punjenje ne meri: uređen niz
/// na kraju izgleda isto, a ne čeka se kvadratno pomeranje.
fn run<T: OrderedMap>(layout: &str, n: usize, ascending: bool) -> f64 {
    let items = items(n, ascending && layout != "dodavanje");
    match layout {
        "dodavanje" => {
            return measure(|| {
                black_box(fill::<T>(&items));
            }) / n as f64;
        }
        "memorija" => {
            COUNT.store(true, Relaxed);
            let map = black_box(fill::<T>(&items));
            COUNT.store(false, Relaxed);
            let bytes = BYTES.load(Relaxed) as f64 / n as f64;
            drop(map);
            return bytes;
        }
        _ => {}
    }
    let map = black_box(fill::<T>(&items));
    let sum = |from, to| {
        let mut sum = 0u64;
        map.walk(from, to, |(_, value)| sum = sum.wrapping_add(value));
        sum
    };
    if layout == "ceo" {
        return measure(|| {
            black_box(sum(0, black_box(u32::MAX)));
        }) / n as f64;
    }
    // Ključevi su ravnomerni, pa ovoliko širok opseg ima oko 100 zapisa.
    let width = (100.0 / n as f64 * f64::from(u32::MAX)) as u32;
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let asked: Vec<u32> = (0..1 << 16)
        .map(|_| match layout {
            "opseg" => random.next() % (u32::MAX - width),
            _ => key(random.next() as usize % n),
        })
        .collect();
    let (mut at, times) = (0, 256);
    measure(|| {
        for _ in 0..times {
            let from = black_box(asked[at]);
            match layout {
                "opseg" => black_box(sum(from, from + width)),
                _ => black_box(map.find(from).unwrap_or(0)),
            };
            at = (at + 1) % asked.len();
        }
    }) / f64::from(times)
}

type Runner = fn(&str, usize, bool) -> f64;

fn main() {
    let kinds: [(&str, Runner); 7] = [
        ("sorted", run::<sorted_vec::SortedVec>),
        ("b_tree", run::<b_tree::BTree<WIDTH>>),
        ("b_plus", run::<b_plus_tree::BPlusTree<WIDTH>>),
        ("std", run::<BTreeMap<u32, u64>>),
        ("w8", run::<b_plus_tree::BPlusTree<8>>),
        ("w16", run::<b_plus_tree::BPlusTree<16>>),
        ("w128", run::<b_plus_tree::BPlusTree<128>>),
    ];
    let mut sections = Vec::new();
    for layout in LAYOUTS {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, run) in &kinds {
                // Milion upisa u uređen niz bi trajao minutima.
                if *name == "sorted" && layout == "dodavanje" && n > 100_000 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                // Svako merenje kreće od čiste memorije.
                let id = format!("{layout}/{n}/{name}");
                let value = in_fresh_process(&id, || run(layout, n, *name == "sorted"));
                fields.push(format!("\"{name}\": {value:.2}"));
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
