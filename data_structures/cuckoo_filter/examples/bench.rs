//! Meri filtere iz kojih se briše, običan Bloom filter i `HashSet`.
//! `cargo run --release -p ds_cuckoo_filter --example bench`
//!
//! Svi filteri imaju jednako memorije: 16 bitova po mestu cuckoo filtera.
//! `n` je broj tih mesta, a reči ima 15/16 od toga. Vreme je za 1.000 reči.

use ds_cuckoo_filter::{counting, cuckoo, plain};
use leetcode_types::bench::in_fresh_process;
use std::alloc::{GlobalAlloc, Layout, System};
use std::collections::HashSet;
use std::hint::black_box;
use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering::Relaxed};
use std::time::{Duration, Instant};

/// Broj mesta u cuckoo filteru; reči je petnaest šesnaestina od toga.
const SIZES: [usize; 5] = [1 << 10, 1 << 12, 1 << 14, 1 << 17, 1 << 20];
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

trait Set {
    const DELETES: bool = true;
    /// Toliko memorije koliko i cuckoo filter sa `places` mesta.
    fn make(places: usize) -> Self;
    fn add(&mut self, word: &str);
    fn has(&self, word: &str) -> bool;
    fn cut(&mut self, word: &str);
}

impl Set for cuckoo::Filter<4> {
    fn make(places: usize) -> Self {
        Self::new(places, 16)
    }
    fn add(&mut self, word: &str) {
        assert!(self.insert(word), "nema mesta");
    }
    fn has(&self, word: &str) -> bool {
        self.contains(word)
    }
    fn cut(&mut self, word: &str) {
        self.remove(word);
    }
}

impl Set for counting::Filter {
    fn make(places: usize) -> Self {
        // Oko 4,3 brojača po reči: najbolje je 0,69 · 4,3, dakle 3.
        Self::new(places * 4, 3)
    }
    fn add(&mut self, word: &str) {
        self.insert(word);
    }
    fn has(&self, word: &str) -> bool {
        self.contains(word)
    }
    fn cut(&mut self, word: &str) {
        self.remove(word);
    }
}

impl Set for plain::Filter {
    const DELETES: bool = false;
    fn make(places: usize) -> Self {
        // Oko 17 bitova po reči: najbolje je 0,69 · 17, dakle 12.
        Self::new(places * 16, 12)
    }
    fn add(&mut self, word: &str) {
        self.insert(word);
    }
    fn has(&self, word: &str) -> bool {
        self.contains(word)
    }
    fn cut(&mut self, _: &str) {
        unreachable!("običan filter ne ume da briše");
    }
}

impl Set for HashSet<String> {
    fn make(_: usize) -> Self {
        Self::new()
    }
    fn add(&mut self, word: &str) {
        self.insert(word.to_string());
    }
    fn has(&self, word: &str) -> bool {
        self.contains(word)
    }
    fn cut(&mut self, word: &str) {
        self.remove(word);
    }
}

/// Nasumična reč od 6 do 16 slova.
fn word(random: &mut Random) -> String {
    let len = 6 + random.next() % 11;
    (0..len)
        .map(|_| char::from(b'a' + (random.next() % 26) as u8))
        .collect()
}

fn filled<S: Set>(words: &[String], places: usize) -> S {
    let mut set = S::make(places);
    words.iter().for_each(|word| set.add(word));
    set
}

/// Vreme za 1.000 reči; `memorija` su bitovi po reči, `lazni` je udeo u %.
fn run<S: Set>(layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    if layout == "popunjenost" {
        // Ovde je n popunjenost u promilima, a mesta je uvek 131.072.
        let places = 1 << 17;
        let words: Vec<String> = (0..places * n / 1000).map(|_| word(&mut random)).collect();
        let mut set: S = filled(&words, places);
        // Jedna reč uđe i izađe, pa popunjenost ostaje ista.
        let fresh: Vec<String> = (0..1 << 14).map(|_| word(&mut random)).collect();
        let mut at = 0;
        return measure(|| {
            for _ in 0..1_000 {
                set.add(black_box(&fresh[at]));
                set.cut(&fresh[at]);
                at = (at + 1) % fresh.len();
            }
        });
    }
    let words: Vec<String> = (0..n / 16 * 15).map(|_| word(&mut random)).collect();
    if layout == "dodavanje" {
        return measure(|| {
            black_box(filled::<S>(&words, n));
        }) / words.len() as f64
            * 1_000.0;
    }
    if layout == "memorija" {
        return bytes(|| filled::<S>(&words, n)) * 8.0 / words.len() as f64;
    }
    let mut set: S = filled(&words, n);
    if layout == "lazni" {
        // Sa cifrom na kraju reč sigurno nije među dodatima.
        let hits = (0..4_000_000).filter(|_| set.has(&(word(&mut random) + "7")));
        return hits.count() as f64 / 40_000.0;
    }
    if layout == "smena" {
        // Najstarija reč izlazi, pa odmah uđe opet: skup se ne menja.
        let mut at = 0;
        return measure(|| {
            for _ in 0..1_000 {
                set.cut(black_box(&words[at]));
                set.add(&words[at]);
                at = (at + 1) % words.len();
            }
        });
    }
    let asked: Vec<String> = (0..1 << 16)
        .map(|_| match layout {
            "ima" => words[(random.next() % words.len() as u64) as usize].clone(),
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
    let names: [(&str, bool, Runner); 4] = [
        (
            "counting",
            counting::Filter::DELETES,
            run::<counting::Filter>,
        ),
        ("cuckoo", true, run::<cuckoo::Filter<4>>),
        ("plain", plain::Filter::DELETES, run::<plain::Filter>),
        ("exact", true, run::<HashSet<String>>),
    ];
    let mut sections = Vec::new();
    for layout in [
        "nema",
        "ima",
        "dodavanje",
        "smena",
        "popunjenost",
        "memorija",
        "lazni",
    ] {
        let sizes = if layout == "popunjenost" {
            vec![500, 750, 900, 950]
        } else {
            SIZES.to_vec()
        };
        let mut rows = Vec::new();
        for n in sizes {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, deletes, run) in names {
                if !deletes && ["smena", "popunjenost"].contains(&layout) {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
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
