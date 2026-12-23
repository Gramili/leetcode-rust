//! Meri kopiju po verziji, spisak izmena i persistent vector, i upisuje
//! `bench.json`. `cargo run --release -p ds_persistent_vector --example bench`
//!
//! Niz ima n brojeva `u32`, a mesta su nasumična. Svaki broj je vreme jedne
//! operacije:
//! - `verzija`: sačuvaj verziju, pa promeni jedan element; posle svakih 16
//!   verzija sve se zaborave, i to je uračunato;
//! - `izmena`: jedna izmena kad se nijedna verzija ne čuva;
//! - `citanje`: jedan element, posle 1.000 sačuvanih izmena;
//! - `prolaz`: zbir celog niza, posle istih 1.000 izmena;
//! - `memorija`: bajtova na heap-u po sačuvanoj verziji, prosek od 16;
//! - `grananje`: isto za stablo sa raznim brojem dece, na milion brojeva.

use ds_persistent_vector::{Versions, changes, clones, kept::History};
use leetcode_types::bench::in_fresh_process;
use std::alloc::{GlobalAlloc, Layout, System};
use std::hint::black_box;
use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering::Relaxed};
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [10, 100, 1_000, 10_000, 100_000, 1_000_000];
const ROUNDS: usize = 15;
/// Najkraće trajanje jednog kruga.
const ROUND: Duration = Duration::from_millis(8);
/// Toliko verzija postoji u isto vreme.
const KEPT: usize = 16;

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

/// Xorshift sa fiksnim semenom: isti ulazi pri svakom pokretanju.
struct Random(u64);

impl Random {
    fn below(&mut self, n: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 16) % n as u64) as usize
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

fn run<H: Versions>(layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let items: Vec<u32> = (0..n as u32).collect();
    let mut history = H::start(&items);
    let places: Vec<usize> = (0..4_096).map(|_| random.below(n)).collect();
    match layout {
        "verzija" => {
            let mut next = 0;
            let work = || {
                for _ in 0..KEPT {
                    history.save();
                    history.set(places[next % places.len()], next as u32);
                    next += 1;
                }
                history.forget();
            };
            measure(work) / KEPT as f64
        }
        "izmena" => {
            let work = || {
                for part in places.chunks(KEPT) {
                    for &at in part {
                        history.set(at, at as u32);
                    }
                    // Spisak izmena ovde sređuje dug; ostali nemaju šta.
                    history.forget();
                }
            };
            measure(work) / places.len() as f64
        }
        "memorija" => {
            let before = BYTES.load(Relaxed);
            COUNT.store(true, Relaxed);
            for &at in &places[..KEPT] {
                history.save();
                history.set(at, 1);
            }
            COUNT.store(false, Relaxed);
            (BYTES.load(Relaxed) - before) as f64 / KEPT as f64
        }
        _ => {
            // Verzije se čuvaju do kraja samo dok kopije staju u memoriju;
            // čitanje sadašnjeg stanja kopije od toga ne zavisi.
            let keep = n <= 10_000 || !H::COPIES;
            for &at in &places[..1_000] {
                if keep {
                    history.save();
                }
                history.set(at, at as u32);
            }
            if layout == "prolaz" {
                return measure(|| {
                    black_box(history.sum());
                });
            }
            let work = || {
                for &at in &places {
                    black_box(history.read(None, at));
                }
            };
            measure(work) / places.len() as f64
        }
    }
}

type Runner = fn(&str, usize) -> f64;

fn main() {
    let kinds: [(&str, Runner); 3] = [
        ("clones", run::<clones::History<u32>>),
        ("changes", run::<changes::History<u32>>),
        ("vector", run::<History>),
    ];
    let mut sections = Vec::new();
    for layout in ["verzija", "izmena", "citanje", "prolaz", "memorija"] {
        let mut rows = Vec::new();
        for n in SIZES {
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
    // Koliko dece: ista struktura, a menja se samo B. Ovde je n baš B.
    let sizes: [(usize, Runner); 5] = [
        (2, run::<History<2>>),
        (8, run::<History<8>>),
        (32, run::<History<32>>),
        (128, run::<History<128>>),
        (1_024, run::<History<1_024>>),
    ];
    let mut rows = Vec::new();
    for (branch, run) in sizes {
        let mut fields = vec![format!("\"n\": {branch}")];
        for layout in ["verzija", "citanje", "prolaz", "memorija"] {
            let id = format!("grananje/{layout}/{branch}");
            let value = in_fresh_process(&id, || run(layout, 1_000_000));
            fields.push(format!("\"{layout}\": {value:.3}"));
        }
        eprintln!("grananje: {}", fields.join(", "));
        rows.push(format!("    {{ {} }}", fields.join(", ")));
    }
    sections.push(format!("  \"grananje\": [\n{}\n  ]", rows.join(",\n")));
    // Putanja se čita pri pokretanju, da ostane tačna i posle premeštanja.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let json = format!("{{\n{}\n}}\n", sections.join(",\n"));
    std::fs::write(format!("{root}/bench.json"), json).expect("bench.json");
}
