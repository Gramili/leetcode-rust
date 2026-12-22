//! Meri prolaz kroz sve, mrežu ćelija i k-d tree, i upisuje `bench.json`.
//! `cargo run --release -p ds_kd_tree --example bench`
//!
//! Svaki broj je vreme jednog pitanja, a pitanja su svaki put drugačija:
//! - `ravnomerno`: najbliža, tačke nasumično po kvadratu;
//! - `grozd`: najbliža, 99 od 100 tačaka je u hiljadu puta užem kvadratu,
//!   i pita se za mesta raspoređena isto tako;
//! - `krug`: najbliža centru kruga, a sve tačke su na kružnici;
//! - `pravougaonik`: oko 20 tačaka u pravougaoniku, ravnomerno;
//! - `pravljenje`: od niza do strukture, ukupno;
//! - `memorija`: bajtova na heap-u po tački;
//! - `dimenzije`: 100.000 ravnomernih tačaka, n je broj dimenzija, a
//!   `visited` prosečan broj pogledanih tačaka u stablu.

use ds_kd_tree::{Places, Random, grid::Grid, kd::KdTree, scan::Scan, visited};
use leetcode_types::bench::in_fresh_process;
use std::alloc::{GlobalAlloc, Layout, System};
use std::hint::black_box;
use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering::Relaxed};
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [100, 1_000, 10_000, 100_000, 1_000_000];
const ROUNDS: usize = 15;
/// Najkraće trajanje jednog kruga.
const ROUND: Duration = Duration::from_millis(8);
const SEED: u64 = 0x2545_F491_4F6C_DD1D;
/// Različitih pitanja; idu ukrug.
const ASKED: usize = 4_096;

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

fn place(layout: &str, i: usize, n: usize, random: &mut Random) -> [f64; 2] {
    match layout {
        "grozd" if random.below(100) > 0 => {
            [0.5 + random.unit() / 1_000.0, 0.5 + random.unit() / 1_000.0]
        }
        "krug" => {
            let angle = i as f64 * std::f64::consts::TAU / n as f64;
            [angle.cos(), angle.sin()]
        }
        _ => random.point(),
    }
}

fn run<T: Places>(layout: &str, n: usize) -> f64 {
    let mut random = Random(SEED);
    let points: Vec<[f64; 2]> = (0..n).map(|i| place(layout, i, n, &mut random)).collect();
    if layout == "memorija" {
        COUNT.store(true, Relaxed);
        let before = BYTES.load(Relaxed);
        let mine = T::open(&points);
        let held = BYTES.load(Relaxed) - before;
        COUNT.store(false, Relaxed);
        black_box(mine.closest(&[0.5, 0.5]));
        return held as f64 / n as f64;
    }
    if layout == "pravljenje" {
        return measure(|| _ = black_box(T::open(&points)));
    }
    let mine = T::open(&points);
    // Kod kruga se pita za mesta tik oko centra, da pitanja nisu ista.
    let asked: Vec<[f64; 2]> = (0..ASKED)
        .map(|i| match layout {
            "krug" => random.point().map(|x: f64| (x - 0.5) * 1e-9),
            _ => place(layout, i, n, &mut random),
        })
        .collect();
    let mut next = asked.iter().cycle();
    if layout == "pravougaonik" {
        let side = (20.0 / n as f64).sqrt();
        return measure(|| {
            let [x, y] = next.next().expect("ukrug").map(|a| a * (1.0 - side));
            black_box(mine.between(&[x, y], &[x + side, y + side]));
        });
    }
    measure(|| _ = black_box(mine.closest(next.next().expect("ukrug"))))
}

/// Prolaz, stablo, ili broj pogledanih tačaka, u D dimenzija.
fn many<const D: usize>(what: &str) -> f64 {
    let mut random = Random(SEED);
    let points: Vec<[f64; D]> = (0..100_000).map(|_| random.point()).collect();
    let asked: Vec<[f64; D]> = (0..200).map(|_| random.point()).collect();
    let mut next = asked.iter().cycle();
    if what == "scan" {
        let mine = Scan::new(&points);
        return measure(|| _ = black_box(mine.nearest(next.next().expect("ukrug"))));
    }
    let mine = KdTree::new(&points);
    if what == "visited" {
        let seen: usize = asked.iter().map(|to| visited(&mine, to).0).sum();
        return seen as f64 / asked.len() as f64;
    }
    measure(|| _ = black_box(mine.nearest(next.next().expect("ukrug"))))
}

type Runner = fn(&str, usize) -> f64;
type Count = fn(&str) -> f64;

fn main() {
    let kinds: [(&str, Runner); 3] = [
        ("scan", run::<Scan<2>>),
        ("grid", run::<Grid>),
        ("kd", run::<KdTree<2>>),
    ];
    let layouts = [
        "ravnomerno",
        "grozd",
        "krug",
        "pravougaonik",
        "pravljenje",
        "memorija",
    ];
    let mut sections = Vec::new();
    for layout in layouts {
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
    let dimensions: [(usize, Count); 4] = [
        (2, many::<2>),
        (4, many::<4>),
        (8, many::<8>),
        (16, many::<16>),
    ];
    let mut rows = Vec::new();
    for (d, run) in dimensions {
        let mut fields = vec![format!("\"n\": {d}")];
        for what in ["scan", "kd", "visited"] {
            let id = format!("dimenzije/{d}/{what}");
            let value = in_fresh_process(&id, || run(what));
            fields.push(format!("\"{what}\": {value:.3}"));
        }
        eprintln!("dimenzije: {}", fields.join(", "));
        rows.push(format!("    {{ {} }}", fields.join(", ")));
    }
    sections.push(format!("  \"dimenzije\": [\n{}\n  ]", rows.join(",\n")));
    // Putanja se čita pri pokretanju, da ostane tačna i posle premeštanja.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let json = format!("{{\n{}\n}}\n", sections.join(",\n"));
    std::fs::write(format!("{root}/bench.json"), json).expect("bench.json");
}
