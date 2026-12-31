//! Meri prolaz, mrežu i quadtree, i upisuje `bench.json`.
//! `cargo run --release -p ds_quadtree --example bench`
//!
//! Mapa je 2^20 × 2^20. Kolona `grid` je mreža sa u proseku dva predmeta po
//! ćeliji, `fine` mreža sa ćelijom 512 × 512 (četiri miliona ćelija, za svako
//! n), a `kd` k-d tree sa stranice `kd_tree`, koji se posle svake izmene
//! pravi iznova.
//! - `ravnomerno`: jedno pitanje, oko 20 predmeta u kvadratu;
//! - `grozd`: isto, ali je 99 od 100 predmeta u 256 puta užem kvadratu, i
//!   pita se tamo;
//! - `siroko`: raspored kao `grozd`, a pitanje obuhvata oko trećine svih;
//! - `mesano`: raspored kao `grozd`, jedan predmet se pomeri, pa jedno
//!   pitanje; vreme za oba zajedno;
//! - `pomeranje`: svi se redom pomere za mali korak; vreme po predmetu;
//! - `memorija`: bajtova na heap-u po predmetu, raspored kao `grozd`.

use ds_kd_tree::kd::KdTree;
use ds_quadtree::{Places, Random, grid::Grid, quad::Quadtree, scan::Scan};
use leetcode_types::bench::in_fresh_process;
use std::alloc::{GlobalAlloc, Layout, System};
use std::hint::black_box;
use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering::Relaxed};
use std::time::{Duration, Instant};

type P = [u32; 2];

const BITS: u32 = 20;
const SIDE: u32 = 1 << BITS;
/// Gusti kvadrat i njegov ugao.
const TOWN: u32 = SIDE / 256;
const TOWN_AT: P = [700_000, 300_000];
const SIZES: [usize; 5] = [100, 1_000, 10_000, 100_000, 1_000_000];
const ROUNDS: usize = 9;
/// Najkraće trajanje jednog kruga.
const ROUND: Duration = Duration::from_millis(5);
/// Različitih pitanja; idu ukrug.
const ASKED: usize = 2_048;
/// Predmeta po listu quadtree-ja.
const CAP: usize = 16;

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

fn place(layout: &str, random: &mut Random) -> P {
    if layout == "ravnomerno" || random.below(100) == 0 {
        return [random.below(SIDE), random.below(SIDE)];
    }
    TOWN_AT.map(|x| x + random.below(TOWN))
}

/// Ćelija sa u proseku dva predmeta, kad bi bili ravnomerni.
fn usual_shift(n: usize) -> u32 {
    BITS - (n as f64 / 2.0).sqrt().log2().round().max(0.0) as u32
}

/// Pitanja u krug: kvadrat oko nekog od predmeta.
fn questions(layout: &str, points: &[P], random: &mut Random) -> impl FnMut() -> (P, P) + use<> {
    let share = 20.0 / points.len() as f64;
    let half = match layout {
        "ravnomerno" => f64::from(SIDE) * share.sqrt() / 2.0,
        "siroko" => f64::from(TOWN) * 0.35,
        _ => f64::from(TOWN) * share.sqrt() / 2.0,
    } as u32;
    let mut one = || {
        let middle = points[random.below(points.len() as u32) as usize];
        let low = middle.map(|x| x.saturating_sub(half));
        (low, middle.map(|x| (x + half).min(SIDE - 1)))
    };
    let asked: Vec<(P, P)> = (0..ASKED).map(|_| one()).collect();
    let mut i = 0;
    move || {
        i = (i + 1) % ASKED;
        asked[i]
    }
}

/// Korak do 32 polja na svaku stranu; grad je širok 4.096.
fn step(p: P, random: &mut Random) -> P {
    p.map(|x| (x + random.below(65)).saturating_sub(32).min(SIDE - 1))
}

fn with_kd(layout: &str, mut points: Vec<P>, random: &mut Random) -> f64 {
    let build = |points: &[P]| {
        let real: Vec<[f64; 2]> = points.iter().map(|p| p.map(f64::from)).collect();
        KdTree::new(&real)
    };
    // Vraća tačke umesto brojeva predmeta, što mu ide u prilog.
    let ask = |tree: &KdTree<2>, (low, high): (P, P)| {
        black_box(tree.within(&low.map(f64::from), &high.map(f64::from)));
    };
    let (n, tree) = (points.len(), build(&points));
    let mut next = questions(layout, &points, random);
    match layout {
        // Isti niz kao tačke, pa je memorija poznata: dva `f64` po tački.
        "memorija" => 16.0,
        "pomeranje" => measure(|| _ = black_box(build(&points))) / n as f64,
        "mesano" => measure(|| {
            let id = random.below(n as u32) as usize;
            points[id] = step(points[id], random);
            ask(&build(&points), next());
        }),
        _ => measure(|| ask(&tree, next())),
    }
}

fn with<T: Places>(
    make: impl Fn() -> T,
    layout: &str,
    mut points: Vec<P>,
    random: &mut Random,
) -> f64 {
    let (n, before) = (points.len(), BYTES.load(Relaxed));
    COUNT.store(layout == "memorija", Relaxed);
    let mut mine = make();
    for (id, p) in (0..).zip(&points) {
        mine.put(id, *p);
    }
    COUNT.store(false, Relaxed);
    let held = BYTES.load(Relaxed) - before;
    let mut next = questions(layout, &points, random);
    match layout {
        "memorija" => {
            black_box(&mine);
            held as f64 / n as f64
        }
        "pomeranje" => {
            measure(|| {
                for (id, p) in (0..).zip(&mut points) {
                    *p = step(*p, random);
                    mine.put(id, *p);
                }
            }) / n as f64
        }
        "mesano" => measure(|| {
            let id = random.below(n as u32);
            let p = &mut points[id as usize];
            *p = step(*p, random);
            mine.put(id, *p);
            let (low, high) = next();
            black_box(mine.within(low, high));
        }),
        _ => measure(|| {
            let (low, high) = next();
            black_box(mine.within(low, high));
        }),
    }
}

fn run(layout: &str, n: usize, kind: &str) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let points: Vec<P> = (0..n).map(|_| place(layout, &mut random)).collect();
    match kind {
        "scan" => with(Scan::default, layout, points, &mut random),
        "grid" => with(
            || Grid::new(BITS, usual_shift(n)),
            layout,
            points,
            &mut random,
        ),
        "fine" => with(|| Grid::new(BITS, 9), layout, points, &mut random),
        "kd" => with_kd(layout, points, &mut random),
        _ => with(|| Quadtree::new(BITS, CAP), layout, points, &mut random),
    }
}

fn main() {
    let layouts = [
        "ravnomerno",
        "grozd",
        "siroko",
        "mesano",
        "pomeranje",
        "memorija",
    ];
    let mut sections = Vec::new();
    for layout in layouts {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for kind in ["scan", "grid", "fine", "kd", "quad"] {
                // Spisak po ćeliji raste sa n, pa bi se svi predmeti u jednoj
                // ćeliji pomerali predugo.
                if layout == "pomeranje" && n > 100_000 && matches!(kind, "grid" | "fine") {
                    fields.push(format!("\"{kind}\": null"));
                    continue;
                }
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
