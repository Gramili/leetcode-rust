//! Meri tri keša i upisuje `bench.json`.
//! `cargo run --release -p ds_lru_cache --example bench`
//!
//! Svaki broj je vreme za 1.000 operacija, izmereno u novom procesu.

use ds_lru_cache::{linked, recency_vec, stamps};
use leetcode_types::bench::in_fresh_process;
use std::alloc::{GlobalAlloc, Layout, System};
use std::hint::black_box;
use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering::Relaxed};
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [8, 32, 100, 1_000, 10_000, 100_000];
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
    unsafe fn dealloc(&self, at: *mut u8, layout: Layout) {
        if COUNT.load(Relaxed) {
            BYTES.fetch_sub(layout.size(), Relaxed);
        }
        unsafe { System.dealloc(at, layout) }
    }
}

#[global_allocator]
static ALLOCATOR: Counting = Counting;

/// Koliko bajtova na heap-u drži ono što `make` napravi.
fn bytes<T>(make: impl FnOnce() -> T) -> f64 {
    COUNT.store(true, Relaxed);
    let before = BYTES.load(Relaxed);
    let made = make();
    let held = BYTES.load(Relaxed) - before;
    COUNT.store(false, Relaxed);
    drop(made);
    held as f64
}

/// Xorshift sa fiksnim semenom: isti ulazi pri svakom pokretanju.
struct Random(u64);

impl Random {
    fn next(&mut self) -> u64 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        self.0
    }
}

/// Medijana po krugu, u nanosekundama. Sat se čita oko celog kruga, a broj
/// ponavljanja se udvostručuje dok krug ne traje bar `ROUND`.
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

trait Lru {
    fn make(capacity: usize) -> Self;
    fn read(&mut self, key: u64) -> Option<u64>;
    fn write(&mut self, key: u64, value: u64) -> Option<(u64, u64)>;
}

macro_rules! ours {
    ($($cache:ty),*) => {$(
        impl Lru for $cache {
            fn make(capacity: usize) -> Self {
                <$cache>::new(capacity)
            }
            fn read(&mut self, key: u64) -> Option<u64> {
                self.get(key)
            }
            fn write(&mut self, key: u64, value: u64) -> Option<(u64, u64)> {
                self.put(key, value)
            }
        }
    )*};
}
ours!(recency_vec::Cache, stamps::Cache, linked::Cache);

/// I-ti ključ: različiti brojevi izgledaju nasumično, a ne ponavljaju se.
fn key(i: u64) -> u64 {
    let mut z = i.wrapping_mul(0xBF58_476D_1CE4_E5B9);
    z = (z ^ (z >> 31)).wrapping_mul(0x94D0_49BB_1331_11EB);
    z ^ (z >> 31)
}

fn fill<T: Lru>(n: usize) -> T {
    let mut cache = T::make(n);
    for i in 0..n as u64 {
        cache.write(key(i), i);
    }
    cache
}

/// Nanosekunde za 1.000 operacija nad punim kešom od `n` mesta.
fn run<T: Lru>(layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let mut cache: T = fill(n);
    if layout == "izbacivanje" {
        let mut fresh = n as u64;
        // Spore izvedbe na velikom kešu: kraći krug, pa preračunato.
        let ops = if n > 1_000 { 50 } else { 1_000 };
        return measure(|| {
            for _ in 0..ops {
                black_box(cache.write(key(fresh), fresh));
                fresh += 1;
            }
        }) * 1_000.0
            / f64::from(ops);
    }
    // Ključevi ispod `n` su u kešu. Kod stvarnog toka ih je osam puta više
    // nego mesta, a kub slučajnog broja čini da se mali traže češće.
    // Tok je dugačak, da ni najveći keš ne stigne da zapamti ceo.
    let length = if layout == "tok" { 1 << 21 } else { 1 << 17 };
    let asked: Vec<u64> = (0..length)
        .map(|_| {
            let r = random.next();
            key(match layout {
                "pogodak" => r % n as u64,
                "promasaj" => r % n as u64 + (1 << 40),
                _ => {
                    let part = (r >> 11) as f64 / (1u64 << 53) as f64;
                    (part.powi(3) * (8 * n) as f64) as u64
                }
            })
        })
        .collect();
    let ops = if n > 1_000 { 100 } else { 1_000 };
    let mut at = 0;
    measure(|| {
        for _ in 0..ops {
            let key = black_box(asked[at]);
            let found = cache.read(key);
            if layout == "tok" && found.is_none() {
                // Promašaj: vrednost se izračuna i upiše.
                black_box(cache.write(key, key));
            }
            black_box(found);
            at = (at + 1) % asked.len();
        }
    }) * 1_000.0
        / f64::from(ops)
}

type Runner = fn(&str, usize) -> f64;
type Held = fn(usize) -> f64;

fn held<T: Lru>(n: usize) -> f64 {
    bytes(|| fill::<T>(n)) / n as f64
}

fn main() {
    type Order = recency_vec::Cache;
    type Stamps = stamps::Cache;
    type Linked = linked::Cache;
    let names: [(&str, Runner, Held); 3] = [
        ("recency_vec", run::<Order>, held::<Order>),
        ("stamps", run::<Stamps>, held::<Stamps>),
        ("linked", run::<Linked>, held::<Linked>),
    ];
    let mut sections = Vec::new();
    for layout in ["tok", "pogodak", "promasaj", "izbacivanje", "memorija"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, run, held) in names {
                let value = in_fresh_process(&format!("{layout}/{n}/{name}"), || {
                    if layout == "memorija" {
                        held(n)
                    } else {
                        run(layout, n)
                    }
                });
                fields.push(format!("\"{name}\": {value:.1}"));
            }
            println!("{layout}: {}", fields.join(", "));
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju, da ostane tačna i posle premeštanja.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
