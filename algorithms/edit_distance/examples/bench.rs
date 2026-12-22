//! Meri vreme i memoriju tri rešenja i upisuje `bench.json`.
//! `cargo run --release -p algo_edit_distance --example bench`
//!
//! Polje sa imenom rešenja je vreme u nanosekundama, a isto ime sa `_mem` je
//! najveće zauzeće tokom poziva, u bajtovima: slova, redovi ili tabela, i sam
//! spisak izmena. Ulazni tekstovi se ne broje.

use algo_edit_distance::SOLUTIONS;
use std::alloc::{GlobalAlloc, Layout, System};
use std::hint::black_box;
use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering::Relaxed};
use std::time::{Duration, Instant};

const SIZES: [usize; 7] = [10, 30, 100, 300, 1_000, 3_000, 10_000];
/// Toliko slova ukupno imaju različiti tekstovi jednog kruga.
const POOL: usize = 10_000;
const ROUNDS: usize = 15;
/// Najkraće trajanje jednog kruga.
const ROUND: Duration = Duration::from_millis(8);

/// Alokator koji, kad je uključen, pamti najveće zauzeće. Dok se meri vreme
/// je isključen, da brojanje ne uspori rešenje koje često traži memoriju.
struct Counting;
static ON: AtomicBool = AtomicBool::new(false);
static NOW: AtomicUsize = AtomicUsize::new(0);
static PEAK: AtomicUsize = AtomicUsize::new(0);

// SAFETY: sve prosleđuje sistemskom alokatoru, a uz to samo broji.
unsafe impl GlobalAlloc for Counting {
    unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
        if ON.load(Relaxed) {
            let now = NOW.fetch_add(layout.size(), Relaxed) + layout.size();
            PEAK.fetch_max(now, Relaxed);
        }
        unsafe { System.alloc(layout) }
    }
    unsafe fn alloc_zeroed(&self, layout: Layout) -> *mut u8 {
        if ON.load(Relaxed) {
            let now = NOW.fetch_add(layout.size(), Relaxed) + layout.size();
            PEAK.fetch_max(now, Relaxed);
        }
        unsafe { System.alloc_zeroed(layout) }
    }
    unsafe fn dealloc(&self, at: *mut u8, layout: Layout) {
        if ON.load(Relaxed) {
            NOW.fetch_sub(layout.size(), Relaxed);
        }
        unsafe { System.dealloc(at, layout) }
    }
    unsafe fn realloc(&self, at: *mut u8, layout: Layout, size: usize) -> *mut u8 {
        if ON.load(Relaxed) {
            // Dok se sadržaj prepisuje, postoje i staro i novo mesto.
            let both = NOW.fetch_add(size, Relaxed) + size;
            PEAK.fetch_max(both, Relaxed);
            NOW.fetch_sub(layout.size(), Relaxed);
        }
        unsafe { System.realloc(at, layout, size) }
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
        (self.0 % n as u64) as usize
    }
    fn letter(&mut self) -> char {
        (b'a' + self.below(26) as u8) as char
    }
}

/// Medijana po krugu, u nanosekundama. Sat se čita oko celog kruga, a broj
/// ponavljanja se udvostručuje dok krug ne traje bar `ROUND`. Krug duži od
/// 100 ms meri se tri puta.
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
        if spent.as_millis() >= 100 && samples.len() >= 3 {
            break;
        }
    }
    samples.sort_by(f64::total_cmp);
    samples[samples.len() / 2]
}

fn pair(n: usize, layout: &str, random: &mut Random) -> (String, String) {
    let a: Vec<char> = (0..n).map(|_| random.letter()).collect();
    let mut b = a.clone();
    match layout {
        "razlicite" => b.iter_mut().for_each(|x| *x = random.letter()),
        // Jedna izmena na 50 slova, a kratke reči dobiju bar jednu.
        "slicne" => {
            for _ in 0..n.div_ceil(50) {
                let at = random.below(b.len());
                match random.below(3) {
                    0 => b[at] = random.letter(),
                    1 => drop(b.remove(at)),
                    _ => b.insert(at, random.letter()),
                }
            }
        }
        // Deseti deo teksta prebačen sa početka na kraj.
        _ => b.rotate_left(n / 10),
    }
    (a.into_iter().collect(), b.into_iter().collect())
}

fn main() {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let mut sections = Vec::new();
    for layout in ["razlicite", "slicne", "pomerene"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let count = (POOL / n).max(1);
            let pool: Vec<_> = (0..count).map(|_| pair(n, layout, &mut random)).collect();
            let mut fields = vec![format!("\"n\": {n}")];
            let (a, b) = &pool[0];
            let script = SOLUTIONS[0].1(a, b);
            let edits = script.iter().filter(|(x, y)| x != y).count();
            fields.push(format!("\"edits\": {edits}"));
            for (name, solve) in SOLUTIONS {
                NOW.store(0, Relaxed);
                PEAK.store(0, Relaxed);
                ON.store(true, Relaxed);
                let script = black_box(solve(black_box(a), black_box(b)));
                drop(script);
                ON.store(false, Relaxed);
                let bytes = PEAK.load(Relaxed);
                let ns = measure(|| {
                    for (a, b) in &pool {
                        black_box(solve(black_box(a), black_box(b)));
                    }
                }) / count as f64;
                println!(
                    "{layout:<9} n={n:>6} d={edits:>5}  {name:<10} {ns:>14.1} ns {bytes:>12} B"
                );
                fields.push(format!("\"{name}\": {ns:.1}, \"{name}_mem\": {bytes}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju, da ostane tačna i posle premeštanja projekta.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
