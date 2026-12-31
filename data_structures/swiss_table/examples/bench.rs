//! Meri tri tabele i dva oblika `HashMap`, i upisuje `bench.json`.
//! `cargo run --release -p ds_swiss_table --example bench`
//!
//! `n` je broj mesta u tabeli, isti za sve. „Pun“ znači popunjeno sedam
//! osmina, neposredno pre rasta, a „pola“ sedam šesnaestina, odmah posle.
//! Svaki broj je vreme za 1.000 operacija, izmereno u novom procesu.

use ds_swiss_table::{Table, linear, robin_hood, swiss};
use leetcode_types::bench::in_fresh_process;
use std::alloc::{GlobalAlloc, Layout, System};
use std::collections::HashMap;
use std::hash::{BuildHasher, BuildHasherDefault, Hasher, RandomState};
use std::hint::black_box;
use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering::Relaxed};
use std::time::{Duration, Instant};

/// Broj mesta u tabeli.
const SIZES: [usize; 5] = [128, 1 << 10, 1 << 13, 1 << 16, 1 << 20];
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

/// Isto mešanje kao u našim tabelama, za `HashMap`.
#[derive(Default)]
struct Mix(u64);

impl Hasher for Mix {
    fn write(&mut self, _: &[u8]) {
        unreachable!("ključevi su u64");
    }
    fn write_u64(&mut self, key: u64) {
        let h = key.wrapping_mul(MULTIPLIER);
        self.0 = h ^ (h >> 32);
    }
    fn finish(&self) -> u64 {
        self.0
    }
}

struct Std<S>(HashMap<u64, u64, S>);

impl<S: BuildHasher + Default> Table for Std<S> {
    fn make(keys: usize) -> Self {
        Self(HashMap::with_capacity_and_hasher(keys, S::default()))
    }
    fn put(&mut self, key: u64, value: u64) -> Option<u64> {
        self.0.insert(key, value)
    }
    fn find(&self, key: u64) -> Option<u64> {
        self.0.get(&key).copied()
    }
    fn take(&mut self, key: u64) -> Option<u64> {
        self.0.remove(&key)
    }
    fn count(&self) -> usize {
        self.0.len()
    }
}

/// I-ti ključ: različiti brojevi izgledaju nasumično, a ne ponavljaju se.
fn key(i: u64) -> u64 {
    let mut z = i.wrapping_mul(0xBF58_476D_1CE4_E5B9);
    z = (z ^ (z >> 31)).wrapping_mul(0x94D0_49BB_1331_11EB);
    z ^ (z >> 31)
}

fn fill<T: Table>(table: &mut T, n: usize) {
    for i in 0..n as u64 {
        table.put(key(i), i);
    }
}

/// Zameni `rounds` najstarijih ključeva novim; broj ključeva ostaje n.
fn churn<T: Table>(table: &mut T, n: usize, oldest: &mut u64, rounds: usize) {
    for _ in 0..rounds {
        black_box(table.take(key(*oldest)));
        black_box(table.put(key(*oldest + n as u64), *oldest));
        *oldest += 1;
    }
}

/// Broj ključeva u tabeli od `slots` mesta.
fn keys_for(layout: &str, slots: usize) -> usize {
    match layout {
        "promasaj_pola" | "pogodak_pola" => slots / 16 * 7 + 1,
        "smena" | "memorija_smena" => slots / 4 * 3,
        _ => slots / 8 * 7,
    }
}

/// Nanosekunde za 1.000 operacija, a kod memorije bajtovi po ključu.
fn run<T: Table>(layout: &str, slots: usize) -> f64 {
    let n = keys_for(layout, slots);
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let mut oldest = 0;
    match layout {
        "punjenje" => {
            return measure(|| {
                // Bez zadate veličine: tabela usput raste.
                let mut table = T::make(0);
                fill(&mut table, n);
                black_box(table.count());
            }) / n as f64
                * 1_000.0;
        }
        "memorija" | "memorija_smena" => {
            return bytes(|| {
                let mut table = T::make(n);
                fill(&mut table, n);
                if layout == "memorija_smena" {
                    churn(&mut table, n, &mut oldest, 10 * n);
                }
                table
            }) / n as f64;
        }
        _ => {}
    }
    let mut table = T::make(n);
    fill(&mut table, n);
    if layout == "smena" {
        // Tragovi brisanja se nakupe pre nego što merenje počne.
        churn(&mut table, n, &mut oldest, 10 * n);
        return measure(|| churn(&mut table, n, &mut oldest, 1_000));
    }
    let asked: Vec<u64> = (0..1 << 17)
        .map(|_| {
            let i = random.next() % n as u64;
            key(if layout.starts_with("promasaj") {
                i + (1 << 40)
            } else {
                i
            })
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

type Runner = fn(&str, usize) -> f64;

fn main() {
    let names: [(&str, Runner); 5] = [
        ("linear", run::<linear::Map>),
        ("robin_hood", run::<robin_hood::Map>),
        ("swiss", run::<swiss::Map>),
        ("std_fast", run::<Std<BuildHasherDefault<Mix>>>),
        ("std", run::<Std<RandomState>>),
    ];
    let mut sections = Vec::new();
    for layout in [
        "promasaj_pun",
        "pogodak_pun",
        "promasaj_pola",
        "pogodak_pola",
        "smena",
        "punjenje",
        "memorija",
        "memorija_smena",
    ] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, run) in names {
                let id = format!("{layout}/{n}/{name}");
                let value = in_fresh_process(&id, || run(layout, n));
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
