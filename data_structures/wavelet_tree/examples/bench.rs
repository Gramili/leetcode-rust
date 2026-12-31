//! Meri k-ti najmanji u opsegu i broj manjih od x, i upisuje `bench.json`.
//! `cargo run --release -p ds_wavelet_tree --example bench`
//!
//! Vrednosti su nasumične, od 0 do 2^20, a svaki krug dobija nove opsege:
//! - `medijana`: srednji po veličini u nasumičnom opsegu, vreme po pitanju;
//! - `kratko`: srednji po veličini u opsegu do 64 elementa;
//! - `manji`: koliko ih je manjih od nasumičnog x, u nasumičnom opsegu;
//! - `pravljenje`: vreme po elementu;
//! - `memorija`: bajtova na heap-u po elementu gotove strukture;
//! - `bitovi`: medijana iz wavelet tree-a sa milion elemenata, kad najveća
//!   vrednost ima `n` bitova.

use ds_wavelet_tree::{RangeRank, copy::Copy, tree::Tree, wavelet::Wavelet};
use leetcode_types::bench::in_fresh_process;
use std::alloc::{GlobalAlloc, Layout, System};
use std::hint::black_box;
use std::sync::atomic::{AtomicUsize, Ordering::Relaxed};
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [100, 1_000, 10_000, 100_000, 1_000_000];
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

fn run<T: RangeRank>(layout: &str, n: usize, bits: u32) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let mut value = || (random.next() & ((1_u64 << bits) - 1)) as u32;
    let items: Vec<u32> = (0..n).map(|_| value()).collect();
    if layout == "pravljenje" {
        return measure(|| (), |()| T::make(black_box(&items))) / n as f64;
    }
    let before = BYTES.load(Relaxed);
    let all = T::make(&items);
    if layout == "memorija" {
        return (BYTES.load(Relaxed) - before) as f64 / n as f64;
    }
    const GROUP: usize = 64;
    measure(
        || -> Vec<(usize, usize, u32)> {
            let mut one = || {
                let (a, b) = (random.below(n), random.below(n));
                let x = (random.next() & ((1_u64 << bits) - 1)) as u32;
                if layout == "kratko" {
                    return (a, (a + 1 + b % 64).min(n), x);
                }
                (a.min(b), a.max(b) + 1, x)
            };
            (0..GROUP).map(|_| one()).collect()
        },
        |asks| {
            let mut total = 0;
            for (from, to, x) in asks {
                total ^= if layout == "manji" {
                    all.less(from, to, x)
                } else {
                    let middle = (to - from) / 2;
                    all.pick(from, to, middle).unwrap_or(0) as usize
                };
            }
            total
        },
    ) / GROUP as f64
}

type Runner = fn(&str, usize, u32) -> f64;

fn main() {
    let kinds: [(&str, Runner); 3] = [
        ("copy", run::<Copy>),
        ("tree", run::<Tree>),
        ("wavelet", run::<Wavelet>),
    ];
    let mut sections = Vec::new();
    for layout in ["medijana", "kratko", "manji", "pravljenje", "memorija"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, run) in &kinds {
                let id = format!("{layout}/{n}/{name}");
                let value = in_fresh_process(&id, || run(layout, n, 20));
                fields.push(format!("\"{name}\": {value:.2}"));
            }
            eprintln!("{layout}: {}", fields.join(", "));
            rows.push(format!("    {{ {} }}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    let rows = [4, 8, 16, 24, 32].map(|bits| {
        let time = in_fresh_process(&format!("bitovi/{bits}"), || {
            run::<Wavelet>("medijana", 1_000_000, bits)
        });
        let bytes = in_fresh_process(&format!("bajtovi/{bits}"), || {
            run::<Wavelet>("memorija", 1_000_000, bits)
        });
        eprintln!("bitovi: {bits}, {time:.2} ns, {bytes:.2} B");
        format!("    {{ \"n\": {bits}, \"wavelet\": {time:.2}, \"bytes\": {bytes:.2} }}")
    });
    sections.push(format!("  \"bitovi\": [\n{}\n  ]", rows.join(",\n")));
    // Putanja se čita pri pokretanju, da ostane tačna i posle premeštanja.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let json = format!("{{\n{}\n}}\n", sections.join(",\n"));
    std::fs::write(format!("{root}/bench.json"), json).expect("bench.json");
}
