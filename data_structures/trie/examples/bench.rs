//! Meri tri spiska reči i `BTreeSet`, i upisuje `bench.json`.
//! `cargo run --release -p ds_trie --example bench`
//!
//! Svaki broj je vreme za 1.000 operacija, izmereno u novom procesu.

use ds_trie::{letters, radix, sorted};
use leetcode_types::bench::in_fresh_process;
use std::alloc::{GlobalAlloc, Layout, System};
use std::collections::{BTreeSet, HashSet};
use std::hint::black_box;
use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering::Relaxed};
use std::time::{Duration, Instant};

const SIZES: [usize; 4] = [100, 1_000, 10_000, 100_000];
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

trait Dictionary {
    fn make() -> Self;
    fn add(&mut self, word: &str) -> bool;
    fn has(&self, word: &str) -> bool;
    fn how_many(&self, prefix: &str) -> usize;
    fn ten(&self, prefix: &str) -> Vec<String>;
}

macro_rules! ours {
    ($($words:ty),*) => {$(
        impl Dictionary for $words {
            fn make() -> Self {
                <$words>::new()
            }
            fn add(&mut self, word: &str) -> bool {
                self.insert(word)
            }
            fn has(&self, word: &str) -> bool {
                self.contains(word)
            }
            fn how_many(&self, prefix: &str) -> usize {
                self.count(prefix)
            }
            fn ten(&self, prefix: &str) -> Vec<String> {
                self.first(prefix, 10)
            }
        }
    )*};
}
ours!(sorted::Words, letters::Words, radix::Words);

/// Reči iz skupa sa zadatim početkom, po abecedi.
fn from<'a>(set: &'a BTreeSet<String>, prefix: &'a str) -> impl Iterator<Item = &'a String> {
    let start = std::ops::Bound::Included(prefix);
    set.range::<str, _>((start, std::ops::Bound::Unbounded))
        .take_while(move |w| w.starts_with(prefix))
}

impl Dictionary for BTreeSet<String> {
    fn make() -> Self {
        BTreeSet::new()
    }
    fn add(&mut self, word: &str) -> bool {
        self.insert(word.to_string())
    }
    fn has(&self, word: &str) -> bool {
        self.contains(word)
    }
    fn how_many(&self, prefix: &str) -> usize {
        from(self, prefix).count()
    }
    fn ten(&self, prefix: &str) -> Vec<String> {
        from(self, prefix).take(10).cloned().collect()
    }
}

/// Različite reči od 2 do 5 slogova, kao izgovorljiva imena. Kod dugačkih
/// svaka počinje jednim od 20 istih početaka od po 40 slova.
fn words(n: usize, long: bool) -> Vec<String> {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let mut syllables = |count: u64| -> String {
        let mut word = String::new();
        for _ in 0..count {
            // Kvadrat slučajnog broja: neki slogovi su mnogo češći.
            let (a, b) = (random.next() >> 8, random.next() >> 8);
            word.push(b"nrstkvmpdljbzgch"[(a % 16 * (a / 16 % 16) / 16) as usize] as char);
            word.push(b"aieou"[(b % 5) as usize] as char);
        }
        word
    };
    let starts: Vec<String> = (0..20).map(|_| syllables(20)).collect();
    let (mut seen, mut list) = (HashSet::new(), Vec::new());
    let mut i = 0;
    while list.len() < n {
        i += 1;
        let start = if long { starts[i % 20].as_str() } else { "" };
        let word = format!("{start}{}", syllables(2 + i as u64 % 4));
        if seen.insert(word.clone()) {
            list.push(word);
        }
    }
    list
}

fn fill<T: Dictionary>(words: &[String]) -> T {
    let mut made = T::make();
    for word in words {
        made.add(word);
    }
    made
}

/// Nanosekunde za 1.000 operacija.
fn run<T: Dictionary>(layout: &str, n: usize) -> f64 {
    let list = words(n, layout == "dugacke");
    if layout == "punjenje" {
        return measure(|| {
            black_box(fill::<T>(&list));
        }) / n as f64
            * 1_000.0;
    }
    let made: T = fill(&list);
    let mut random = Random(0x9E37_79B9_7F4A_7C15);
    let asked: Vec<String> = (0..1 << 14)
        .map(|_| {
            let mut word = list[random.next() as usize % n].clone();
            match layout {
                // Ista reč bez poslednjeg slova, pa sa „x“ na kraju.
                "nema" => {
                    word.pop();
                    word.push('x');
                }
                "broj" | "prvih" => word.truncate(3),
                _ => {}
            }
            word
        })
        .collect();
    let mut at = 0;
    measure(|| {
        for _ in 0..1_000 {
            let text = black_box(asked[at].as_str());
            match layout {
                "broj" => {
                    black_box(made.how_many(text));
                }
                "prvih" => {
                    black_box(made.ten(text));
                }
                _ => {
                    black_box(made.has(text));
                }
            }
            at = (at + 1) % asked.len();
        }
    })
}

type Runner = fn(&str, usize) -> f64;
type Held = fn(usize, bool) -> f64;

fn held<T: Dictionary>(n: usize, long: bool) -> f64 {
    let list = words(n, long);
    bytes(|| fill::<T>(&list)) / n as f64
}

fn main() {
    type Sorted = sorted::Words;
    type Letters = letters::Words;
    type Radix = radix::Words;
    type Std = BTreeSet<String>;
    let names: [(&str, Runner, Held); 4] = [
        ("sorted", run::<Sorted>, held::<Sorted>),
        ("letters", run::<Letters>, held::<Letters>),
        ("radix", run::<Radix>, held::<Radix>),
        ("std", run::<Std>, held::<Std>),
    ];
    let mut sections = Vec::new();
    for layout in [
        "ima",
        "nema",
        "dugacke",
        "broj",
        "prvih",
        "punjenje",
        "memorija",
        "memorija_dugacke",
    ] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, run, held) in names {
                let value = in_fresh_process(&format!("{layout}/{n}/{name}"), || match layout {
                    "memorija" => held(n, false),
                    "memorija_dugacke" => held(n, true),
                    _ => run(layout, n),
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
