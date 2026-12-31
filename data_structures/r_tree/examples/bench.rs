//! Meri prolaz, mrežu i dva R-tree-ja, i upisuje `bench.json`.
//! `cargo run --release -p ds_r_tree --example bench`
//!
//! Mapa je 2^20 × 2^20. Mreža ima u proseku dva pravougaonika po ćeliji, kad
//! bi bili sitni i ravnomerni. U čvor oba stabla staje 16 zapisa. Prozor je
//! toliki da ga u rasporedu `sitni` dodirne oko 20 pravougaonika:
//! - `sitni`: ravnomerno, stranice srazmerne razmaku;
//! - `putevi`: isto, ali je svaki stoti do 256 puta duži po jednoj osi;
//! - `oblasti`: isto, ali je svaki stoti do 64 puta veći po obe ose;
//! - `grozd`: 99 od 100 je u 64 puta užem kvadratu, i pita se tamo;
//! - `dodavanje`: raspored `sitni`, jedno dodavanje pa jedno pitanje. Složeno
//!   stablo se tada pravi iznova;
//! - `pravljenje`: raspored `oblasti`, od niza do strukture, po pravougaoniku;
//! - `memorija`: raspored `oblasti`, bajtova na heap-u po pravougaoniku.

use ds_r_tree::{Random, Rect, grid::Grid, grown::GrownTree, packed::PackedTree, scan::Scan};
use leetcode_types::bench::in_fresh_process;
use std::alloc::{GlobalAlloc, Layout, System};
use std::hint::black_box;
use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering::Relaxed};
use std::time::{Duration, Instant};

const BITS: u32 = 20;
const SIDE: u32 = 1 << BITS;
const SIZES: [usize; 5] = [100, 1_000, 10_000, 100_000, 1_000_000];
const ROUNDS: usize = 9;
/// Najkraće trajanje jednog kruga.
const ROUND: Duration = Duration::from_millis(5);
/// Različitih prozora; idu ukrug.
const ASKED: usize = 2_048;
/// Zapisa po čvoru.
const MAX: usize = 16;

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

/// Medijana po krugu, u nanosekundama. `prepare` se ne meri, a dobija broj
/// ponavljanja koji se udvostručuje dok krug ne traje bar `ROUND`.
fn measure<I>(mut prepare: impl FnMut() -> I, most: usize, mut work: impl FnMut(&mut I)) -> f64 {
    let (mut samples, mut times): (Vec<f64>, usize) = (Vec::new(), 1);
    loop {
        let mut input = prepare();
        let start = Instant::now();
        for _ in 0..times {
            work(&mut input);
        }
        let spent = start.elapsed();
        if spent < ROUND && times < most {
            times = (times * 2).min(most);
            continue;
        }
        samples.push(spent.as_nanos() as f64 / times as f64);
        // Krug duži od 100 ms meri se tri puta.
        let enough = if spent.as_millis() < 100 { ROUNDS } else { 3 };
        if samples.len() >= enough {
            break;
        }
    }
    samples.sort_by(f64::total_cmp);
    samples[samples.len() / 2]
}

/// Prosečan razmak: koliko mape dođe na jedan pravougaonik, po strani.
fn gap(n: usize) -> u32 {
    (f64::from(SIDE) / (n as f64).sqrt()) as u32
}

fn place(layout: &str, n: usize, random: &mut Random) -> Rect {
    if layout == "grozd" && random.below(100) > 0 {
        let small = random.rect(SIDE / 64, (gap(n) / 128).max(1));
        return small.map(|corner| corner.map(|x| x + SIDE / 3));
    }
    let mut rect = random.rect(SIDE, gap(n) / 2);
    if random.below(100) == 0 {
        // Svaki stoti je dug (put) ili velik (oblast).
        let (axes, times) = match layout {
            "putevi" => (1, 128),
            "oblasti" | "pravljenje" | "memorija" => (2, 32),
            _ => (0, 0),
        };
        let first = random.below(2) as usize;
        for k in 0..axes {
            let axis = (first + k) % 2;
            let long = random.below(gap(n).saturating_mul(times).min(SIDE));
            rect[1][axis] = (rect[0][axis] + long).min(SIDE - 1);
        }
    }
    rect
}

/// Šta sve može da se pita i dopuni.
trait Shapes: Clone {
    fn put(&mut self, rect: Rect);
    fn ask(&self, window: &Rect) -> Vec<u32>;
}

macro_rules! shapes {
    ($name:ty) => {
        impl Shapes for $name {
            fn put(&mut self, rect: Rect) {
                self.add(rect);
            }
            fn ask(&self, window: &Rect) -> Vec<u32> {
                self.touching(window)
            }
        }
    };
}
shapes!(Scan);
shapes!(Grid);
shapes!(GrownTree);

/// Složeno stablo nema dodavanje, pa se pravi iznova iz spiska.
#[derive(Clone)]
struct Again(std::rc::Rc<PackedTree>, Vec<Rect>);

impl Shapes for Again {
    fn put(&mut self, rect: Rect) {
        self.1.push(rect);
        self.0 = std::rc::Rc::new(PackedTree::new(&self.1, MAX));
    }
    fn ask(&self, window: &Rect) -> Vec<u32> {
        self.0.touching(window)
    }
}

fn work<T: Shapes>(make: impl Fn(&[Rect]) -> T, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let rects: Vec<Rect> = (0..n).map(|_| place(layout, n, &mut random)).collect();
    if layout == "pravljenje" {
        return measure(|| (), usize::MAX, |()| _ = black_box(make(&rects))) / n as f64;
    }
    let before = BYTES.load(Relaxed);
    COUNT.store(layout == "memorija", Relaxed);
    let mine = make(&rects);
    COUNT.store(false, Relaxed);
    if layout == "memorija" {
        black_box(mine.ask(&rects[0]));
        return (BYTES.load(Relaxed) - before) as f64 / n as f64;
    }
    let span = 4 * gap(n) / if layout == "grozd" { 64 } else { 1 };
    let asked: Vec<Rect> = (0..ASKED)
        .map(|_| {
            // Prozor kreće od nekog pravougaonika, da se pita gde ih ima.
            let from = rects[random.below(n as u32) as usize][0];
            [from, from.map(|x| (x + span).min(SIDE - 1))]
        })
        .collect();
    let mut turn = 0;
    if layout != "dodavanje" {
        return measure(
            || (),
            usize::MAX,
            |()| {
                turn = (turn + 1) % ASKED;
                black_box(mine.ask(&asked[turn]));
            },
        );
    }
    // Svaki krug kreće od iste strukture i doda najviše dvadeseti deo.
    measure(
        || mine.clone(),
        n / 20,
        |mine| {
            turn = (turn + 1) % ASKED;
            mine.put(place(layout, n, &mut random));
            black_box(mine.ask(&asked[turn]));
        },
    )
}

fn run(layout: &str, n: usize, kind: &str) -> f64 {
    let across = (n as f64 / 2.0).sqrt().log2().round().max(0.0) as u32;
    match kind {
        "scan" => work(Scan::new, layout, n),
        "grid" => work(|r| Grid::new(r, BITS, BITS - across), layout, n),
        "grown" => work(|r| GrownTree::new(r, MAX), layout, n),
        // Bez spiska: on treba samo kad se pravi iznova.
        _ => work(
            |r| {
                let kept = if layout == "dodavanje" {
                    r.to_vec()
                } else {
                    Vec::new()
                };
                Again(std::rc::Rc::new(PackedTree::new(r, MAX)), kept)
            },
            layout,
            n,
        ),
    }
}

fn main() {
    let layouts = [
        "sitni",
        "putevi",
        "oblasti",
        "grozd",
        "dodavanje",
        "pravljenje",
        "memorija",
    ];
    let mut sections = Vec::new();
    for layout in layouts {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for kind in ["scan", "grid", "grown", "packed"] {
                let id = format!("{layout}/{n}/{kind}");
                let value = in_fresh_process(&id, || run(layout, n, kind));
                fields.push(format!("\"{kind}\": {value:.2}"));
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
