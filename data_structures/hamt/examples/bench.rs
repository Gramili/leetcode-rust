//! Meri tri načina da mapa zadrži stare verzije, i upisuje `bench.json`.
//! `cargo run --release -p ds_hamt --example bench`
//!
//! Ključevi i vrednosti su `u64`, a sva tri rešenja imaju isti heš, onaj iz
//! standardne biblioteke:
//! - `verzija`: sačuvaj, pa promeni jedan ključ. Posle svakih 16 verzije se
//!   odbace, osim u istoriji uz ključ, gde odbacivanje prolazi kroz sve;
//! - `zaborav`: isto, ali svi odbace verzije posle svakih 16;
//! - `izmena`: promeni ključ bez čuvanja verzija;
//! - `citanje`: jedan ključ iz sadašnjeg stanja, posle 1.000 verzija;
//! - `staro`: jedan ključ iz neke od tih verzija;
//! - `povratak`: vrati se na verziju od pre 16 izmena, pa promeni ključ;
//! - `prolaz`: zbir svih vrednosti sadašnjeg stanja;
//! - `memorija`: bajtova na heap-u po verziji sa jednom izmenom;
//! - `osnova`: bajtova na heap-u po paru, bez ijedne sačuvane verzije.

use ds_hamt::kept::History;
use ds_hamt::{Versions, clones, records};
use leetcode_types::bench::in_fresh_process;
use std::alloc::{GlobalAlloc, Layout, System};
use std::hint::black_box;
use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering::Relaxed};
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [10, 100, 1_000, 10_000, 100_000, 1_000_000];
const LAYOUTS: [&str; 9] = [
    "verzija", "zaborav", "izmena", "citanje", "staro", "povratak", "prolaz", "memorija", "osnova",
];
const KEPT: usize = 16;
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

fn run<H: Versions>(layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let pairs: Vec<(u64, u64)> = (0..n as u64).map(|key| (key, key)).collect();
    if layout == "osnova" {
        COUNT.store(true, Relaxed);
        let before = BYTES.load(Relaxed);
        let map = H::start(&pairs);
        let held = BYTES.load(Relaxed) - before;
        COUNT.store(false, Relaxed);
        black_box(map.read(0));
        return held as f64 / n as f64;
    }
    let mut map = H::start(&pairs);
    let keys: Vec<u64> = (0..4_096).map(|_| random.below(n) as u64).collect();
    let mut next = 0;
    match layout {
        "verzija" | "zaborav" => {
            let drops = layout == "zaborav" || !H::SCANS;
            let work = || {
                for _ in 0..KEPT {
                    map.save();
                    map.set(keys[next % keys.len()], next as u64);
                    next += 1;
                }
                if drops {
                    map.drop_saved();
                }
            };
            measure(work) / KEPT as f64
        }
        "izmena" => {
            let work = || keys.iter().for_each(|&key| _ = map.set(key, key + 1));
            measure(work) / keys.len() as f64
        }
        "povratak" => measure(|| {
            // Sačuvaj, izmeni 16 ključeva, pa odustani od svih.
            map.save();
            for _ in 0..KEPT {
                map.set(keys[next % keys.len()], next as u64);
                next += 1;
            }
            map.back_to(0);
            map.drop_saved();
        }),
        "memorija" => {
            COUNT.store(true, Relaxed);
            let before = BYTES.load(Relaxed);
            for &key in &keys[..KEPT] {
                map.save();
                map.set(key, 1);
            }
            let held = BYTES.load(Relaxed) - before;
            COUNT.store(false, Relaxed);
            held as f64 / KEPT as f64
        }
        _ => {
            // Verzije se čuvaju samo dok kopije staju u memoriju; čitanje iz
            // jedne tabele od broja ostalih ne zavisi.
            let versions = match (H::COPIES, n) {
                (true, 100_000..) => 4,
                (true, 1_001..) => 100,
                _ => 1_000,
            };
            for &key in &keys[..versions] {
                map.save();
                map.set(key, key + 1);
            }
            if layout == "prolaz" {
                return measure(|| _ = black_box(map.sum()));
            }
            let asked: Vec<(usize, u64)> = keys
                .iter()
                .map(|&key| (random.below(versions), key))
                .collect();
            let old = layout == "staro";
            let work = || {
                for &(version, key) in &asked {
                    black_box(if old {
                        map.read_at(version, key)
                    } else {
                        map.read(key)
                    });
                }
            };
            measure(work) / asked.len() as f64
        }
    }
}

type Runner = fn(&str, usize) -> f64;

fn main() {
    let kinds: [(&str, Runner); 3] = [
        ("clones", run::<clones::History<u64, u64>>),
        ("records", run::<records::History<u64, u64>>),
        ("hamt", run::<History<u64, u64>>),
    ];
    let mut sections = Vec::new();
    for layout in LAYOUTS {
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
    // Putanja se čita pri pokretanju, da ostane tačna i posle premeštanja.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let json = format!("{{\n{}\n}}\n", sections.join(",\n"));
    std::fs::write(format!("{root}/bench.json"), json).expect("bench.json");
}
