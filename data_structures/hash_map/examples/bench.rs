//! Meri tri tabele i dva oblika `HashMap`, i upisuje `bench.json`.
//! `cargo run --release -p ds_hash_map --example bench`
//!
//! Svaki broj je vreme za 1.000 operacija, izmereno u novom procesu.

use ds_hash_map::{backshift, chaining, tombstones};
use leetcode_types::bench::in_fresh_process;
use std::alloc::{GlobalAlloc, Layout, System};
use std::collections::HashMap;
use std::hash::{BuildHasher, BuildHasherDefault, Hasher, RandomState};
use std::hint::black_box;
use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering::Relaxed};
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [100, 1_000, 10_000, 100_000, 1_000_000];
const ROUNDS: usize = 15;
/// Najkraće trajanje jednog kruga.
const ROUND: Duration = Duration::from_millis(8);
const MULTIPLIER: u64 = 0x9E37_79B9_7F4A_7C15;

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

/// Isto množenje kao u našim tabelama, za `HashMap`.
#[derive(Default)]
struct Multiply(u64);

impl Hasher for Multiply {
    fn write(&mut self, _: &[u8]) {
        unreachable!("ključevi su u64");
    }
    fn write_u64(&mut self, key: u64) {
        self.0 = key.wrapping_mul(MULTIPLIER);
    }
    fn finish(&self) -> u64 {
        // `HashMap` mesto bira po donjim bitovima, a izmešani su gornji.
        self.0.rotate_left(26)
    }
}

trait Table {
    fn make() -> Self;
    fn put(&mut self, key: u64, value: u64) -> Option<u64>;
    fn find(&self, key: u64) -> Option<u64>;
    fn take(&mut self, key: u64) -> Option<u64>;
}

macro_rules! ours {
    ($($map:ty),*) => {$(
        impl Table for $map {
            fn make() -> Self {
                <$map>::new()
            }
            fn put(&mut self, key: u64, value: u64) -> Option<u64> {
                self.insert(key, value)
            }
            fn find(&self, key: u64) -> Option<u64> {
                self.get(key)
            }
            fn take(&mut self, key: u64) -> Option<u64> {
                self.remove(key)
            }
        }
    )*};
}
ours!(chaining::Map, tombstones::Map, backshift::Map);

impl<S: BuildHasher + Default> Table for HashMap<u64, u64, S> {
    fn make() -> Self {
        HashMap::default()
    }
    fn put(&mut self, key: u64, value: u64) -> Option<u64> {
        self.insert(key, value)
    }
    fn find(&self, key: u64) -> Option<u64> {
        self.get(&key).copied()
    }
    fn take(&mut self, key: u64) -> Option<u64> {
        self.remove(&key)
    }
}

/// I-ti ključ: različiti brojevi izgledaju nasumično, a ne ponavljaju se.
fn key(i: u64) -> u64 {
    let mut z = i.wrapping_mul(0xBF58_476D_1CE4_E5B9);
    z = (z ^ (z >> 31)).wrapping_mul(0x94D0_49BB_1331_11EB);
    z ^ (z >> 31)
}

/// Broj kojim se množenje poništava: `MULTIPLIER * inverse() == 1`.
fn inverse() -> u64 {
    (0..6).fold(1u64, |x, _| {
        x.wrapping_mul(2u64.wrapping_sub(MULTIPLIER.wrapping_mul(x)))
    })
}

fn fill<T: Table>(n: usize, key: impl Fn(u64) -> u64) -> T {
    let mut table = T::make();
    for i in 0..n as u64 {
        table.put(key(i), i);
    }
    table
}

/// Nanosekunde za 1.000 operacija.
fn run<T: Table>(layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    if layout == "punjenje" {
        return measure(|| {
            black_box(fill::<T>(n, key));
        }) / n as f64
            * 1_000.0;
    }
    let undo = inverse();
    // Svi ključevi napada imaju isto početno mesto: proizvod im je mali broj.
    let attack = |i: u64| i.wrapping_mul(undo);
    let mut table = match layout {
        "napad" => fill::<T>(n, attack),
        _ => fill::<T>(n, key),
    };
    if layout == "smena" {
        // Najstariji ključ izlazi, nov ulazi; broj ključeva ostaje n.
        let mut oldest = 0;
        return measure(|| {
            for _ in 0..1_000 {
                black_box(table.take(key(oldest)));
                black_box(table.put(key(oldest + n as u64), oldest));
                oldest += 1;
            }
        });
    }
    let asked: Vec<u64> = (0..1 << 17)
        .map(|_| {
            let i = random.next() % n as u64;
            match layout {
                "napad" => attack(i),
                "promasaj" => key(i + (1 << 40)),
                _ => key(i),
            }
        })
        .collect();
    let mut at = 0;
    measure(|| {
        for _ in 0..1_000 {
            black_box(table.find(black_box(asked[at])));
            at = (at + 1) % asked.len();
        }
    })
}

type Fast = HashMap<u64, u64, BuildHasherDefault<Multiply>>;
type Safe = HashMap<u64, u64, RandomState>;
type Runner = fn(&str, usize) -> f64;
type Held = fn(usize) -> f64;

fn held<T: Table>(n: usize) -> f64 {
    bytes(|| fill::<T>(n, key)) / n as f64
}

fn main() {
    let names: [(&str, Runner, Held); 5] = [
        ("chaining", run::<chaining::Map>, held::<chaining::Map>),
        (
            "tombstones",
            run::<tombstones::Map>,
            held::<tombstones::Map>,
        ),
        ("backshift", run::<backshift::Map>, held::<backshift::Map>),
        ("std", run::<Safe>, held::<Safe>),
        ("std_fast", run::<Fast>, held::<Fast>),
    ];
    let mut sections = Vec::new();
    for layout in [
        "pogodak", "promasaj", "smena", "punjenje", "napad", "memorija",
    ] {
        let mut rows = Vec::new();
        for n in SIZES {
            // Napad je O(n) po operaciji, pa veće tabele nemaju smisla.
            if layout == "napad" && n > 10_000 {
                continue;
            }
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
