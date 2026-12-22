//! Meri `HashSet` i dva filtera: vreme, memoriju i lažne odgovore.
//! `cargo run --release -p ds_bloom_filter --example bench`

use ds_bloom_filter::{blocked, bloom, exact};
use leetcode_types::bench::in_fresh_process;
use std::alloc::{GlobalAlloc, Layout, System};
use std::hint::black_box;
use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering::Relaxed};
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [100, 1_000, 10_000, 100_000, 1_000_000];
const ROUNDS: usize = 15;
/// Najkraće trajanje jednog kruga.
const ROUND: Duration = Duration::from_millis(8);
/// Toliko bitova po reči dobijaju oba filtera kad se meri vreme.
const BITS: usize = 10;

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

trait Set {
    /// Za n reči, sa `bits` bitova po reči.
    fn make(n: usize, bits: usize) -> Self;
    fn add(&mut self, word: &str);
    fn has(&self, word: &str) -> bool;
}

/// Najbolje k je oko 0,7 · bitova po reči.
fn places(bits: usize) -> u64 {
    (bits as f64 * std::f64::consts::LN_2).round() as u64
}

impl Set for exact::Seen {
    fn make(_: usize, _: usize) -> Self {
        Self::default()
    }
    fn add(&mut self, word: &str) {
        self.insert(word);
    }
    fn has(&self, word: &str) -> bool {
        self.contains(word)
    }
}

impl Set for bloom::Filter {
    fn make(n: usize, bits: usize) -> Self {
        Self::new(n * bits, places(bits))
    }
    fn add(&mut self, word: &str) {
        self.insert(word);
    }
    fn has(&self, word: &str) -> bool {
        self.contains(word)
    }
}

impl Set for blocked::Filter {
    fn make(n: usize, bits: usize) -> Self {
        // Blok ima samo 32 bita, pa više od pet mesta po reči ne pomaže.
        Self::new(n * bits, (places(bits) as u32).min(5))
    }
    fn add(&mut self, word: &str) {
        self.insert(word);
    }
    fn has(&self, word: &str) -> bool {
        self.contains(word)
    }
}

/// Nasumična reč od 6 do 16 slova.
fn word(random: &mut Random) -> String {
    let len = 6 + random.next() % 11;
    (0..len)
        .map(|_| char::from(b'a' + (random.next() % 26) as u8))
        .collect()
}

fn filled<S: Set>(words: &[String], bits: usize) -> S {
    let mut set = S::make(words.len(), bits);
    words.iter().for_each(|word| set.add(word));
    set
}

/// Vreme za 1.000 reči; `memorija` su bajtovi po reči, `lazni` je udeo u %.
fn run<S: Set>(layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    // Kod lažnih odgovora n je broj bitova po reči, a reči je uvek 100.000.
    let (n, bits) = if layout == "lazni" {
        (100_000, n)
    } else {
        (n, BITS)
    };
    let words: Vec<String> = (0..n).map(|_| word(&mut random)).collect();
    if layout == "dodavanje" {
        return measure(|| {
            black_box(filled::<S>(&words, bits));
        }) / n as f64
            * 1_000.0;
    }
    if layout == "memorija" {
        return bytes(|| filled::<S>(&words, bits)) / n as f64;
    }
    let set: S = filled(&words, bits);
    if layout == "lazni" {
        // Sa cifrom na kraju reč sigurno nije među dodatima.
        let hits = (0..1_000_000).filter(|_| set.has(&(word(&mut random) + "7")));
        return hits.count() as f64 / 10_000.0;
    }
    let asked: Vec<String> = (0..1 << 16)
        .map(|_| match layout {
            "ima" => words[(random.next() % n as u64) as usize].clone(),
            _ => word(&mut random),
        })
        .collect();
    let mut at = 0;
    measure(|| {
        for _ in 0..1_000 {
            black_box(set.has(black_box(&asked[at])));
            at = (at + 1) % asked.len();
        }
    })
}

type Runner = fn(&str, usize) -> f64;

fn main() {
    let names: [(&str, Runner); 3] = [
        ("exact", run::<exact::Seen>),
        ("bloom", run::<bloom::Filter>),
        ("blocked", run::<blocked::Filter>),
    ];
    let mut sections = Vec::new();
    for layout in ["nema", "ima", "dodavanje", "memorija", "lazni"] {
        let sizes = if layout == "lazni" {
            vec![4, 6, 8, 10, 12, 16]
        } else {
            SIZES.to_vec()
        };
        let mut rows = Vec::new();
        for n in sizes {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, run) in names {
                let value = in_fresh_process(&format!("{layout}/{n}/{name}"), || run(layout, n));
                fields.push(format!("\"{name}\": {value:.4}"));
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
