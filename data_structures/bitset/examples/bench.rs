//! Meri četiri oblika skupa malih brojeva.
//! `cargo run --release -p ds_bitset --example bench`
//!
//! Brojevi su nasumični, od 0 do 2^20 - 1, a n je broj elemenata u svakom od
//! dva skupa.
//! - `presek`, `unija`: ceo nov skup;
//! - `pitanje`: 1.000 pitanja, otprilike pola sa odgovorom „da“;
//! - `prolaz`: svi elementi redom, u nov `Vec`;
//! - `memorija`: bajtova na heap-u za jedan skup;
//! - `retko`, `retko_memorija`: uvek 1.000 elemenata, a n je raspon.

use ds_bitset::{NumberSet, bitset, chunked, hashed, sorted};
use leetcode_types::bench::in_fresh_process;
use std::alloc::{GlobalAlloc, Layout, System};
use std::hint::black_box;
use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering::Relaxed};
use std::time::{Duration, Instant};

const RANGE: usize = 1 << 20;
const SIZES: [usize; 5] = [100, 1_000, 10_000, 100_000, 500_000];
const RANGES: [usize; 5] = [10_000, 100_000, 1_000_000, 10_000_000, 100_000_000];
const ROUNDS: usize = 15;
/// Najkraće trajanje jednog kruga.
const ROUND: Duration = Duration::from_millis(8);

/// Broji bajtove na heap-u, ali samo kad se to traži, da vreme ostane čisto.
struct Counting;
static COUNT: AtomicBool = AtomicBool::new(false);
static BYTES: AtomicUsize = AtomicUsize::new(0);

unsafe impl GlobalAlloc for Counting {
    unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
        if COUNT.load(Relaxed) {
            BYTES.fetch_add(layout.size(), Relaxed);
        }
        unsafe { System.alloc(layout) }
    }
    unsafe fn alloc_zeroed(&self, layout: Layout) -> *mut u8 {
        if COUNT.load(Relaxed) {
            BYTES.fetch_add(layout.size(), Relaxed);
        }
        // Kao i bez brojača: velik prazan niz sistem daje već u nulama.
        unsafe { System.alloc_zeroed(layout) }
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

/// Xorshift sa fiksnim semenom: isti ulazi pri svakom pokretanju.
struct Random(u64);

impl Random {
    fn below(&mut self, n: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        (self.0 >> 11) as usize % n
    }
    /// Tačno `n` različitih brojeva manjih od `range`, izmešanih.
    fn distinct(&mut self, n: usize, range: usize) -> Vec<u32> {
        let mut seen = std::collections::HashSet::new();
        let mut out = Vec::with_capacity(n);
        while out.len() < n {
            let value = self.below(range) as u32;
            if seen.insert(value) {
                out.push(value);
            }
        }
        out
    }
}

/// Medijana po krugu, u nanosekundama. Sat se čita oko celog kruga, a broj
/// ponavljanja se udvostručuje dok krug ne traje bar `ROUND`.
fn measure(mut work: impl FnMut()) -> f64 {
    let (mut samples, mut times): (Vec<f64>, u32) = (Vec::new(), 1);
    loop {
        let start = Instant::now();
        for _ in 0..times {
            work();
        }
        let spent = start.elapsed();
        if spent < ROUND {
            times *= 2;
            continue;
        }
        samples.push(spent.as_nanos() as f64 / f64::from(times));
        // Krug duži od 100 ms meri se tri puta.
        let enough = if spent.as_millis() < 100 { ROUNDS } else { 3 };
        if samples.len() >= enough {
            break;
        }
    }
    samples.sort_by(f64::total_cmp);
    samples[samples.len() / 2]
}

fn run<S: NumberSet>(layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let (count, range) = if layout.starts_with("retko") {
        (1_000, n)
    } else {
        (n, RANGE)
    };
    let left = random.distinct(count, range);
    let right = random.distinct(count, range);
    if layout.ends_with("memorija") {
        COUNT.store(true, Relaxed);
        let before = BYTES.load(Relaxed);
        let set = S::build(&left);
        let held = BYTES.load(Relaxed) - before;
        COUNT.store(false, Relaxed);
        black_box(&set);
        return held as f64;
    }
    let (a, b) = (S::build(&left), S::build(&right));
    match layout {
        "presek" | "retko" => measure(|| {
            black_box(black_box(&a).intersect(black_box(&b)));
        }),
        "unija" => measure(|| {
            black_box(black_box(&a).union(black_box(&b)));
        }),
        "prolaz" => measure(|| {
            black_box(black_box(&a).values());
        }),
        _ => {
            // Mnogo različitih pitanja, da procesor ne nauči odgovore.
            let ask: Vec<u32> = (0..1 << 16)
                .map(|_| match random.below(2) {
                    0 => left[random.below(count)],
                    _ => random.below(range) as u32,
                })
                .collect();
            let mut turn = 0;
            measure(|| {
                let mut yes = 0;
                for _ in 0..1_000 {
                    yes += usize::from(a.contains(black_box(ask[turn])));
                    turn = (turn + 1) % ask.len();
                }
                black_box(yes);
            })
        }
    }
}

type Runner = fn(&str, usize) -> f64;

fn main() {
    let kinds: [(&str, Runner); 4] = [
        ("hashed", run::<hashed::Set>),
        ("sorted", run::<sorted::Set>),
        ("bitset", run::<bitset::Set>),
        ("chunked", run::<chunked::Set>),
    ];
    let mut sections = Vec::new();
    for (layout, sizes) in [
        ("presek", SIZES),
        ("unija", SIZES),
        ("pitanje", SIZES),
        ("prolaz", SIZES),
        ("memorija", SIZES),
        ("retko", RANGES),
        ("retko_memorija", RANGES),
    ] {
        let mut rows = Vec::new();
        for n in sizes {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, run) in kinds {
                let id = format!("{layout}/{n}/{name}");
                let value = in_fresh_process(&id, || run(layout, n));
                fields.push(format!("\"{name}\": {value:.3}"));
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
