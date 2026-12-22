//! Meri tačan skup, linearno brojanje i HyperLogLog: vreme, memoriju, grešku.
//! `cargo run --release -p ds_hyperloglog --example bench`
//!
//! n je broj različitih reči. HyperLogLog ima 16.384 registra po bajt, a
//! linearno brojanje 131.072 bita: oba zauzimaju po 16 KB.
//! - `dodavanje`: 1.000 reči koje su već viđene, slučajnim redom;
//! - `procena`: jedan poziv `count`;
//! - `memorija`: bajtova na heap-u pošto je svaka reč viđena;
//! - `greska`: srednja (kvadratna) greška u procentima, iz `trials` proba sa
//!   različitim rečima, i `mean`, prosečno odstupanje HyperLogLog-a.

use ds_hyperloglog::{Distinct, exact, hyperloglog, linear};
use leetcode_types::bench::in_fresh_process;
use std::alloc::{GlobalAlloc, Layout, System};
use std::fmt::Write;
use std::hint::black_box;
use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering::Relaxed};
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [100, 1_000, 10_000, 100_000, 1_000_000];
const ROUNDS: usize = 15;
/// Najkraće trajanje jednog kruga.
const ROUND: Duration = Duration::from_millis(8);
/// Toliko pripremljenih reči ide ukrug.
const MANY: usize = 1 << 16;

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
        (self.0 >> 11) as usize % n
    }
}

fn name(id: usize) -> String {
    format!("posetilac {id}")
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

fn run<C: Distinct>(make: fn() -> C, layout: &str, n: usize) -> f64 {
    let words: Vec<String> = (0..n).map(name).collect();
    COUNT.store(layout == "memorija", Relaxed);
    let before = BYTES.load(Relaxed);
    let mut counter = make();
    words.iter().for_each(|word| counter.add(word));
    let held = BYTES.load(Relaxed) - before;
    COUNT.store(false, Relaxed);
    match layout {
        "memorija" => held as f64,
        "procena" => {
            measure(|| {
                // Hiljadu poziva, jer kod skupa jedan traje oko nanosekunde.
                for _ in 0..1_000 {
                    black_box(black_box(&counter).count());
                }
            }) / 1_000.0
        }
        _ => {
            // Kopije, da reči u toku nisu iste one koje je skup sačuvao.
            let mut random = Random(0x2545_F491_4F6C_DD1D);
            let stream: Vec<String> = (0..MANY).map(|_| words[random.below(n)].clone()).collect();
            let mut turn = 0;
            measure(|| {
                for _ in 0..1_000 {
                    counter.add(black_box(stream[turn].as_str()));
                    turn = (turn + 1) % MANY;
                }
            })
        }
    }
}

/// Srednja kvadratna greška i prosečno odstupanje, u procentima.
fn error<C: Distinct>(make: fn() -> C, n: usize, trials: usize) -> (f64, f64) {
    let (mut square, mut sum, mut word) = (0.0, 0.0, String::new());
    for trial in 0..trials {
        let mut counter = make();
        for id in trial * n..(trial + 1) * n {
            word.clear();
            write!(word, "posetilac {id}").expect("upis u String");
            counter.add(&word);
        }
        let off = (counter.count() / n as f64 - 1.0) * 100.0;
        square += off * off;
        sum += off;
    }
    ((square / trials as f64).sqrt(), sum / trials as f64)
}

fn bitmap() -> linear::Counter {
    linear::Counter::new(1 << 17)
}

fn registers() -> hyperloglog::Counter {
    hyperloglog::Counter::new(14)
}

type Runner = fn(&str, usize) -> f64;

fn main() {
    let kinds: [(&str, Runner); 3] = [
        ("exact", |layout, n| run(exact::Counter::default, layout, n)),
        ("linear", |layout, n| run(bitmap, layout, n)),
        ("hyperloglog", |layout, n| run(registers, layout, n)),
    ];
    let mut sections = Vec::new();
    for layout in ["dodavanje", "procena", "memorija"] {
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
    let mut rows = Vec::new();
    // Merenja iznad idu u nove procese; ovaj deo pušta samo glavni.
    for (n, trials) in [
        (100, 1_000),
        (1_000, 1_000),
        (10_000, 400),
        (45_000, 200),
        (100_000, 100),
        (1_000_000, 40),
        (3_000_000, 20),
    ] {
        let ((flat, _), (log, mean)) = (error(bitmap, n, trials), error(registers, n, trials));
        rows.push(format!(
            "    {{ \"n\": {n}, \"linear\": {flat:.3}, \"hyperloglog\": {log:.3}, \"mean\": {mean:.3}, \"trials\": {trials} }}"
        ));
    }
    eprintln!("{}", rows.join("\n"));
    sections.push(format!("  \"greska\": [\n{}\n  ]", rows.join(",\n")));
    // Putanja se čita pri pokretanju, da ostane tačna i posle premeštanja.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let json = format!("{{\n{}\n}}\n", sections.join(",\n"));
    std::fs::write(format!("{root}/bench.json"), json).expect("bench.json");
}
