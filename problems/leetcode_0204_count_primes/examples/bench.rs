//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0204_count_primes --example bench`
//!
//! `time` je vreme po pozivu za granicu n. `memory` nije vreme, nego najviše
//! bajtova koje rešenje u jednom trenutku drži na heap-u.

use leetcode_0204_count_primes::{SOLUTIONS, Solver};
use std::alloc::{GlobalAlloc, Layout, System};
use std::hint::black_box;
use std::sync::atomic::{AtomicUsize, Ordering::Relaxed};
use std::time::{Duration, Instant};

const SIZES: [i32; 8] = [
    100, 1_000, 10_000, 65_536, 100_000, 1_000_000, 2_000_000, 5_000_000,
];

/// Sistemska memorija, uz brojanje trenutno i najviše zauzetog.
struct Counting;
static NOW: AtomicUsize = AtomicUsize::new(0);
static PEAK: AtomicUsize = AtomicUsize::new(0);

// SAFETY: sve radi System, a ovde se samo broji.
unsafe impl GlobalAlloc for Counting {
    unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
        let now = NOW.fetch_add(layout.size(), Relaxed) + layout.size();
        PEAK.fetch_max(now, Relaxed);
        unsafe { System.alloc(layout) }
    }
    unsafe fn alloc_zeroed(&self, layout: Layout) -> *mut u8 {
        let now = NOW.fetch_add(layout.size(), Relaxed) + layout.size();
        PEAK.fetch_max(now, Relaxed);
        unsafe { System.alloc_zeroed(layout) }
    }
    unsafe fn dealloc(&self, at: *mut u8, layout: Layout) {
        NOW.fetch_sub(layout.size(), Relaxed);
        unsafe { System.dealloc(at, layout) }
    }
}

#[global_allocator]
static MEMORY: Counting = Counting;

/// Najviše bajtova na heap-u tokom jednog poziva.
fn peak(solve: Solver, n: i32) -> usize {
    let before = NOW.load(Relaxed);
    PEAK.store(before, Relaxed);
    black_box(solve(black_box(n)));
    PEAK.load(Relaxed) - before
}

/// Medijana po pozivu, u nanosekundama.
fn measure(solve: Solver, n: i32) -> f64 {
    // jedan poziv za procenu: spora rešenja dobijaju manje krugova
    let start = Instant::now();
    black_box(solve(black_box(n)));
    let rounds = if start.elapsed() > Duration::from_millis(200) {
        3
    } else {
        15
    };
    let mut samples: Vec<f64> = (0..rounds)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(8) {
                let start = Instant::now();
                for _ in 0..1 + 1_000_000 / n {
                    black_box(black_box(solve)(black_box(n)));
                }
                spent += start.elapsed();
                calls += 1 + 1_000_000 / n.unsigned_abs();
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[rounds / 2]
}

fn main() {
    let (mut times, mut bytes) = (Vec::new(), Vec::new());
    for n in SIZES {
        let mut time = vec![format!("\"n\": {n}")];
        let mut memory = time.clone();
        for (name, solve) in SOLUTIONS {
            let held = peak(solve, n);
            let ns = measure(solve, n);
            println!("n={n:>8}  {name:<16} {ns:>14.1} ns {held:>9} B");
            time.push(format!("\"{name}\": {ns:.1}"));
            memory.push(format!("\"{name}\": {held}"));
        }
        times.push(format!("    {{{}}}", time.join(", ")));
        bytes.push(format!("    {{{}}}", memory.join(", ")));
    }
    let text = format!(
        "{{\n  \"time\": [\n{}\n  ],\n  \"memory\": [\n{}\n  ]\n}}\n",
        times.join(",\n"),
        bytes.join(",\n")
    );
    // Putanja se čita pri pokretanju: ona upisana pri prevođenju bi posle
    // premeštanja projekta vodila na staro mesto.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, text).expect("upis bench.json");
    println!("-> {path}");
}
