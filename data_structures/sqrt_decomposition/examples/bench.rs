//! Meri broj manjih od x u opsegu, uz izmene, i upisuje `bench.json`.
//! `cargo run --release -p ds_sqrt_decomposition --example bench`
//!
//! Vrednosti, mesta i opsezi su nasumični, a svaki krug dobija nove:
//! - `pola`: na svako pitanje jedna izmena, vreme po operaciji;
//! - `citanje`: jedna izmena na 99 pitanja, vreme po operaciji;
//! - `izmene`: 99 izmena na jedno pitanje, vreme po operaciji;
//! - `memorija`: bajtova na heap-u po elementu;
//! - `blok`: podela na blokove uz `pola`, za razne dužine bloka. Tu je `n`
//!   dužina bloka, a niz ima 10.000, 100.000 ili 1.000.000 elemenata.

use ds_sqrt_decomposition::{Below, block_size, blocks::Blocks, scan::Scan, tree::Tree};
use leetcode_types::bench::in_fresh_process;
use std::alloc::{GlobalAlloc, Layout, System};
use std::hint::black_box;
use std::sync::atomic::{AtomicUsize, Ordering::Relaxed};
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [100, 1_000, 10_000, 100_000, 1_000_000];
const BLOCKS: [usize; 9] = [64, 128, 256, 512, 1_024, 2_048, 4_096, 8_192, 16_384];
const ROUNDS: usize = 9;
const ROUND: Duration = Duration::from_millis(10);

/// Broji zauzete bajtove na heap-u. Alokacija ima malo, pa vreme ostaje čisto.
struct Counting;
static BYTES: AtomicUsize = AtomicUsize::new(0);

// SAFETY: svaki poziv se samo prosledi sistemskom alokatoru.
unsafe impl GlobalAlloc for Counting {
    unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
        BYTES.fetch_add(layout.size(), Relaxed);
        unsafe { System.alloc(layout) }
    }
    unsafe fn dealloc(&self, at: *mut u8, layout: Layout) {
        BYTES.fetch_sub(layout.size(), Relaxed);
        unsafe { System.dealloc(at, layout) }
    }
}

#[global_allocator]
static ALLOCATOR: Counting = Counting;

struct Random(u64);

impl Random {
    fn next(&mut self) -> u64 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        self.0 >> 16
    }
    fn below(&mut self, n: usize) -> usize {
        (self.next() % n as u64) as usize
    }
}

/// Medijana po krugu, u nanosekundama. Broj ulaza se udvostručuje dok krug ne
/// traje bar `ROUND`, pa je sat pročitan samo dvaput po krugu.
fn measure<I, O>(mut prepare: impl FnMut() -> I, mut work: impl FnMut(I) -> O) -> f64 {
    let (mut samples, mut times): (Vec<f64>, usize) = (Vec::new(), 1);
    while samples.len() < ROUNDS {
        let inputs: Vec<I> = (0..times).map(|_| prepare()).collect();
        let mut kept = Vec::with_capacity(times);
        let start = Instant::now();
        for input in inputs {
            kept.push(black_box(work(input)));
        }
        let spent = start.elapsed();
        if spent < ROUND {
            times *= 2;
            continue;
        }
        samples.push(spent.as_nanos() as f64 / times as f64);
        if spent > 20 * ROUND && samples.len() >= 3 {
            break;
        }
    }
    samples.sort_by(f64::total_cmp);
    samples[samples.len() / 2]
}

/// Izmena je `(mesto, _, vrednost, true)`, a pitanje `(od, do, x, false)`.
type Step = (usize, usize, i32, bool);

/// `make` pravi strukturu od nasumičnog niza dužine `n`.
fn run<T: Below>(layout: &str, n: usize, make: impl Fn(&[i32]) -> T) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let items: Vec<i32> = (0..n).map(|_| random.next() as i32).collect();
    let before = BYTES.load(Relaxed);
    let mut all = make(&items);
    if layout == "memorija" {
        return (BYTES.load(Relaxed) - before) as f64 / n as f64;
    }
    // Koliko je izmena među sto operacija.
    let changes = match layout {
        "pola" => 50,
        "citanje" => 1,
        _ => 99,
    };
    measure(
        || -> Vec<Step> {
            let mut one = |i: usize| {
                let (a, b, x) = (random.below(n), random.below(n), random.next() as i32);
                if i * changes % 100 < changes {
                    (a, 0, x, true)
                } else {
                    (a.min(b), a.max(b) + 1, x, false)
                }
            };
            (0..100).map(&mut one).collect()
        },
        |steps| {
            let mut total = 0;
            for (from, to, x, change) in steps {
                if change {
                    all.put(from, x);
                } else {
                    total += all.ask(from, to, x);
                }
            }
            total
        },
    ) / 100.0
}

type Runner = fn(&str, usize) -> f64;

fn main() {
    let kinds: [(&str, Runner); 3] = [
        ("scan", |layout, n| run(layout, n, Scan::make)),
        ("blocks", |layout, n| run(layout, n, Blocks::make)),
        ("tree", |layout, n| run(layout, n, Tree::make)),
    ];
    let mut sections = Vec::new();
    for layout in ["pola", "citanje", "izmene", "memorija"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, run) in &kinds {
                let id = format!("{layout}/{n}/{name}");
                let value = in_fresh_process(&id, || run(layout, n));
                fields.push(format!("\"{name}\": {value:.2}"));
            }
            eprintln!("{layout}: {}", fields.join(", "));
            rows.push(format!("    {{ {} }}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    let mut rows = Vec::new();
    for size in BLOCKS {
        let mut fields = vec![format!("\"n\": {size}")];
        for n in [10_000, 100_000, 1_000_000] {
            // Blok duži od niza je isto što i ceo niz, pa se ne meri.
            if size > n {
                fields.push(format!("\"n{n}\": null"));
                continue;
            }
            let id = format!("blok/{size}/{n}");
            let make = |items: &[i32]| Blocks::new(items, size);
            let value = in_fresh_process(&id, || run("pola", n, make));
            fields.push(format!("\"n{n}\": {value:.2}"));
        }
        eprintln!("blok: {}", fields.join(", "));
        rows.push(format!("    {{ {} }}", fields.join(", ")));
    }
    sections.push(format!("  \"blok\": [\n{}\n  ]", rows.join(",\n")));
    eprintln!("izabrana dužina: {:?}", SIZES.map(block_size));
    // Putanja se čita pri pokretanju, da ostane tačna i posle premeštanja.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let json = format!("{{\n{}\n}}\n", sections.join(",\n"));
    std::fs::write(format!("{root}/bench.json"), json).expect("bench.json");
}
