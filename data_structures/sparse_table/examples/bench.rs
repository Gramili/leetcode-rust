//! Meri najmanji u opsegu na četiri načina i upisuje `bench.json`.
//! `cargo run --release -p ds_sparse_table --example bench`
//!
//! Vrednosti su nasumične, a svaki krug dobija nove opsege:
//! - `nasumicno`: obe ivice bilo gde u nizu, vreme po pitanju;
//! - `kratko`: opseg od najviše 16 elemenata, bilo gde, vreme po pitanju;
//! - `pravljenje`: vreme po elementu, bez oslobađanja;
//! - `memorija`: bajtova na heap-u po elementu gotove strukture.

use ds_sparse_table::{RangeMin, blocks::Blocks, scan::Scan, sparse::Sparse, tree::Tree};
use leetcode_types::bench::in_fresh_process;
use std::alloc::{GlobalAlloc, Layout, System};
use std::hint::black_box;
use std::sync::atomic::{AtomicUsize, Ordering::Relaxed};
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [10, 100, 1_000, 10_000, 100_000, 1_000_000];
const ROUNDS: usize = 11;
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

fn run<T: RangeMin>(layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let items: Vec<i32> = (0..n).map(|_| random.next() as i32).collect();
    if layout == "pravljenje" {
        return measure(|| (), |()| T::make(black_box(&items))) / n as f64;
    }
    let before = BYTES.load(Relaxed);
    let table = T::make(&items);
    if layout == "memorija" {
        return (BYTES.load(Relaxed) - before) as f64 / n as f64;
    }
    const GROUP: usize = 1_000;
    let short = layout == "kratko";
    measure(
        || -> Vec<(usize, usize)> {
            let mut one = || {
                let a = random.below(n);
                if short {
                    return (a, (a + 1 + random.below(16)).min(n));
                }
                let b = random.below(n);
                (a.min(b), a.max(b) + 1)
            };
            (0..GROUP).map(|_| one()).collect()
        },
        |ranges| {
            let answers = ranges.iter().filter_map(|&(from, to)| table.ask(from, to));
            answers.fold(0, |all, one| all ^ one)
        },
    ) / GROUP as f64
}

type Runner = fn(&str, usize) -> f64;

fn main() {
    let kinds: [(&str, Runner); 4] = [
        ("scan", run::<Scan>),
        ("tree", run::<Tree>),
        ("sparse", run::<Sparse>),
        ("blocks", run::<Blocks>),
    ];
    let mut sections = Vec::new();
    for layout in ["nasumicno", "kratko", "pravljenje", "memorija"] {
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
    // Putanja se čita pri pokretanju, da ostane tačna i posle premeštanja.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let json = format!("{{\n{}\n}}\n", sections.join(",\n"));
    std::fs::write(format!("{root}/bench.json"), json).expect("bench.json");
}
