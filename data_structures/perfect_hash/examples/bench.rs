//! Meri tri heša bez sudara, uređen niz i `HashMap` nad nepromenljivim
//! skupom reči. `cargo run --release -p ds_perfect_hash --example bench`
//!
//! `ima` i `nema` su vreme za 1.000 pitanja, `pravljenje` je vreme po reči, a
//! `memorija` bajtovi po reči bez samih slova. `kljucne` je poseban skup od 38
//! ključnih reči Rusta, u kom učestvuje i `match`.

use ds_perfect_hash::{KEYWORDS, by_match, displace, fks, one_seed, sorted};
use leetcode_types::bench::in_fresh_process;
use std::alloc::{GlobalAlloc, Layout, System};
use std::collections::{HashMap, HashSet};
use std::hash::{BuildHasher, BuildHasherDefault, Hasher, RandomState};
use std::hint::black_box;
use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering::Relaxed};
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [10, 100, 1_000, 10_000, 100_000, 1_000_000];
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
    fn below(&mut self, n: usize) -> usize {
        (self.next() % n as u64) as usize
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

/// Reči žive do kraja procesa, a svako merenje je poseban proces.
type Pairs = [(&'static str, u32)];

trait Fixed: Sized {
    fn build(pairs: &Pairs) -> Self;
    fn find(&self, word: &str) -> Option<u32>;
}

macro_rules! perfect {
    ($($map:ty),*) => {$(
        impl Fixed for $map {
            fn build(pairs: &Pairs) -> Self {
                Self::new(pairs).expect("reči su različite")
            }
            fn find(&self, word: &str) -> Option<u32> {
                self.get(word)
            }
        }
    )*};
}
perfect!(
    one_seed::Map<'static>,
    fks::Map<'static>,
    displace::Map<'static>
);

impl Fixed for sorted::Map<'static> {
    fn build(pairs: &Pairs) -> Self {
        Self::new(pairs)
    }
    fn find(&self, word: &str) -> Option<u32> {
        self.get(word)
    }
}

impl<S: BuildHasher + Default> Fixed for HashMap<&'static str, u32, S> {
    fn build(pairs: &Pairs) -> Self {
        pairs.iter().copied().collect()
    }
    fn find(&self, word: &str) -> Option<u32> {
        self.get(word).copied()
    }
}

struct Match;

impl Fixed for Match {
    fn build(_: &Pairs) -> Self {
        Self
    }
    fn find(&self, word: &str) -> Option<u32> {
        by_match(word)
    }
}

/// Isti heš kao u našim tabelama, za `HashMap`.
struct Fnv(u64);

impl Default for Fnv {
    fn default() -> Self {
        Self(0xCBF2_9CE4_8422_2325)
    }
}

impl Hasher for Fnv {
    fn write(&mut self, bytes: &[u8]) {
        self.0 = bytes.iter().fold(self.0, |h, &byte| {
            (h ^ u64::from(byte)).wrapping_mul(0x0100_0000_01B3)
        });
    }
    // Znak kraja reči: ovde je ključ samo jedna reč, pa ne treba.
    fn write_u8(&mut self, _: u8) {}
    fn finish(&self) -> u64 {
        let h = (self.0 ^ (self.0 >> 32)).wrapping_mul(0xD6E8_FEB8_6659_FD93);
        h ^ (h >> 32)
    }
}

/// Nasumična reč od `least` do `most` slova.
fn word(random: &mut Random, least: u64, most: u64) -> String {
    let len = least + random.next() % (most - least + 1);
    (0..len)
        .map(|_| char::from(b'a' + (random.next() % 26) as u8))
        .collect()
}

/// Na milion nasumičnih reči poneka se ponovi, a ovde ne sme.
fn distinct(n: usize, random: &mut Random) -> Vec<String> {
    let mut seen = HashSet::with_capacity(n);
    let words = std::iter::repeat_with(|| word(random, 6, 16));
    words.filter(|w| seen.insert(w.clone())).take(n).collect()
}

fn run<M: Fixed>(layout: &str, words: &'static [String], random: &mut Random) -> f64 {
    let n = words.len();
    // Redni broj, da se vrednost ne poklopi sa mestom u tabeli.
    let pairs: Vec<(&'static str, u32)> = words.iter().map(String::as_str).zip(0..).collect();
    if layout == "pravljenje" {
        return measure(|| {
            black_box(M::build(black_box(&pairs)));
        }) / n as f64;
    }
    if layout == "memorija" {
        return bytes(|| M::build(&pairs)) / n as f64;
    }
    let map = M::build(&pairs);
    let asked: Vec<String> = (0..1 << 16)
        .map(|i| match layout {
            "ima" => words[random.below(n)].clone(),
            // Pola ključnih reči i pola imena slične dužine.
            "kljucne" if i % 2 == 0 => words[random.below(n)].clone(),
            "kljucne" => word(random, 2, 8),
            _ => word(random, 6, 16),
        })
        .collect();
    let mut at = 0;
    measure(|| {
        for _ in 0..1_000 {
            black_box(map.find(black_box(&asked[at])));
            at = (at + 1) % asked.len();
        }
    })
}

type Runner = fn(&str, &'static [String], &mut Random) -> f64;
type Fast = HashMap<&'static str, u32, BuildHasherDefault<Fnv>>;
type Safe = HashMap<&'static str, u32, RandomState>;

fn main() {
    // Uz ime ide i najveći n: jednom semenu treba n² mesta.
    let names: [(&str, usize, Runner); 7] = [
        ("one_seed", 1_000, run::<one_seed::Map>),
        ("fks", usize::MAX, run::<fks::Map>),
        ("displace", usize::MAX, run::<displace::Map>),
        ("sorted", usize::MAX, run::<sorted::Map>),
        ("std_fast", usize::MAX, run::<Fast>),
        ("std", usize::MAX, run::<Safe>),
        ("by_match", 0, run::<Match>),
    ];
    let mut sections = Vec::new();
    for layout in ["ima", "nema", "pravljenje", "kljucne", "memorija"] {
        let keywords = layout == "kljucne";
        let sizes = if keywords { vec![38] } else { SIZES.to_vec() };
        let mut rows = Vec::new();
        for n in sizes {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, most, run) in names {
                if n > most && !keywords {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let value = in_fresh_process(&format!("{layout}/{n}/{name}"), || {
                    let mut random = Random(0x2545_F491_4F6C_DD1D);
                    let words: Vec<String> = if keywords {
                        KEYWORDS.map(String::from).to_vec()
                    } else {
                        distinct(n, &mut random)
                    };
                    run(layout, words.leak(), &mut random)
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
