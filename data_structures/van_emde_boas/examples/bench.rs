//! Meri skup brojeva iz poznatog raspona na pet načina, upisuje `bench.json`.
//! `cargo run --release -p ds_van_emde_boas --example bench`
//!
//! Dva raspona, uvek sa `n` različitih nasumičnih članova:
//! - `usko`: brojevi od 20 bitova;
//! - `siroko`: brojevi od 32 bita.
//!
//! Za svaki se meri sledeći član od nasumičnog broja naviše, zatim `izmena`
//! (izađe nasumičan član i uđe nov broj, po paru) i memorija u bajtovima po
//! članu. `veb` ima dno od 6 bitova, a `veb_knjiga` od jednog bita.

use ds_van_emde_boas::{Successor, levels::Levels, sorted::Sorted, veb::VanEmdeBoas};
use leetcode_types::bench::in_fresh_process;
use std::alloc::{GlobalAlloc, Layout, System};
use std::collections::BTreeSet;
use std::hint::black_box;
use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering::Relaxed};
use std::time::{Duration, Instant};

const SIZES: [usize; 4] = [1_000, 10_000, 100_000, 1_000_000];
const LAYOUTS: [&str; 6] = [
    "usko",
    "siroko",
    "izmena_usko",
    "izmena_siroko",
    "memorija_usko",
    "memorija_siroko",
];
const ROUNDS: usize = 15;
/// Najkraće trajanje jednog kruga.
const ROUND: Duration = Duration::from_millis(8);
/// Koliko nasumičnih brojeva se smenjuje u upitima i izmenama.
const ASKED: usize = 1 << 16;

/// Broji bajtove na heap-u, ali samo kad se to traži, da vreme ostane čisto.
struct Counting;
static COUNT: AtomicBool = AtomicBool::new(false);
static BYTES: AtomicUsize = AtomicUsize::new(0);

// SAFETY: svaki poziv ide pravo sistemskom alokatoru, sa istim argumentima;
// brojač sa strane ne dira memoriju.
unsafe impl GlobalAlloc for Counting {
    unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
        if COUNT.load(Relaxed) {
            BYTES.fetch_add(layout.size(), Relaxed);
        }
        unsafe { System.alloc(layout) }
    }
    // Bez ovoga bi se nule upisivale rukom, i veliki prazni nizovi bi zauzeli
    // stranice koje inače niko ne dirne.
    unsafe fn alloc_zeroed(&self, layout: Layout) -> *mut u8 {
        if COUNT.load(Relaxed) {
            BYTES.fetch_add(layout.size(), Relaxed);
        }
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

struct Random(u64);

impl Random {
    fn next(&mut self) -> u32 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        (self.0 >> 20) as u32
    }
}

/// Različitim brojevima daje različite, a razbacane vrednosti.
fn scatter(i: usize) -> u32 {
    let mut x = i as u32;
    x = (x ^ (x >> 16)).wrapping_mul(0x85EB_CA6B);
    x = (x ^ (x >> 13)).wrapping_mul(0xC2B2_AE35);
    x ^ (x >> 16)
}

/// Medijana po krugu, u nanosekundama. Sat se čita oko celog kruga, a broj
/// ponavljanja se udvostručuje dok krug ne traje bar `ROUND`.
fn measure(mut round: impl FnMut()) -> f64 {
    let (mut samples, mut times): (Vec<f64>, u32) = (Vec::new(), 1);
    loop {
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

/// Članovi skupa, i brojevi koji to nisu; oba nasumičnim redom.
fn values(bits: u32, n: usize) -> (Vec<u32>, Vec<u32>) {
    let mut random = Random(0x9E37_79B9_7F4A_7C15);
    let mut list: Vec<u32> = if bits == 32 {
        (0..n + ASKED).map(scatter).collect()
    } else {
        (0..1 << bits).collect()
    };
    shuffle(&mut list, &mut random);
    let mut others = list.split_off(n);
    others.truncate(ASKED);
    (list, others)
}

fn shuffle(list: &mut [u32], random: &mut Random) {
    for i in (1..list.len()).rev() {
        list.swap(i, random.next() as usize % (i + 1));
    }
}

fn fill<S: Successor>(bits: u32, list: &[u32]) -> S {
    let mut set = S::empty(bits);
    for &value in list {
        set.add(value);
    }
    set
}

fn run<S: Successor>(layout: &str, n: usize) -> f64 {
    let bits = if layout.ends_with("usko") { 20 } else { 32 };
    let (mut list, mut others) = values(bits, n);
    // Uređen niz se puni od najmanjeg, jer punjenje ovde nije merenje. Tako
    // se pune svi; raspored u memoriji posle toga pokvare izmene.
    let mut ascending = list.clone();
    ascending.sort_unstable();
    if layout.starts_with("memorija") {
        drop((list, others));
        COUNT.store(true, Relaxed);
        let set = black_box(fill::<S>(bits, &ascending));
        COUNT.store(false, Relaxed);
        let bytes = BYTES.load(Relaxed) as f64 / n as f64;
        drop(set);
        return bytes;
    }
    let mut set = black_box(fill::<S>(bits, &ascending));
    drop(ascending);
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let asked: Vec<u32> = (0..ASKED).map(|_| random.next()).collect();
    let (mut at, times) = (0, 256);
    if layout.starts_with("izmena") {
        // Uređen niz sa mnogo članova bi u tom prolazu trajao desetine sekundi,
        // a stranice su mu već sve dodirnute.
        let slow = std::any::type_name::<S>().contains("Sorted");
        let warm = if slow { 0 } else { ASKED / times };
        let mut round = || {
            for _ in 0..times {
                let (i, j) = (asked[at] as usize % n, at % others.len());
                assert!(set.drop(black_box(list[i])));
                assert!(set.add(black_box(others[j])));
                std::mem::swap(&mut list[i], &mut others[j]);
                at = (at + 1) % ASKED;
            }
        };
        // Jedan prolaz bez merenja: inače se meri i prvo dodirivanje stranica
        // koje sistem do tada nije ni dodelio.
        (0..warm).for_each(|_| round());
        return measure(round) / times as f64;
    }
    measure(|| {
        for _ in 0..times {
            black_box(set.from(black_box(asked[at] >> (32 - bits))));
            at = (at + 1) % ASKED;
        }
    }) / times as f64
}

type Runner = fn(&str, usize) -> f64;

fn main() {
    let kinds: [(&str, Runner); 5] = [
        ("sorted", run::<Sorted>),
        ("std", run::<BTreeSet<u32>>),
        ("veb_knjiga", run::<VanEmdeBoas<1>>),
        ("veb", run::<VanEmdeBoas<6>>),
        ("levels", run::<Levels<6>>),
    ];
    let mut sections = Vec::new();
    for layout in LAYOUTS {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, run) in &kinds {
                // Svako merenje kreće od čiste memorije.
                let id = format!("{layout}/{n}/{name}");
                let value = in_fresh_process(&id, || run(layout, n));
                fields.push(format!("\"{name}\": {value:.2}"));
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
