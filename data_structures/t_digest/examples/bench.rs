//! Meri pet načina da se iz toka dobiju p50, p95 i p99, i upisuje
//! `bench.json`. `cargo run --release -p ds_t_digest --example bench`
//!
//! Vrednosti su vremena odgovora u ms: 97 % oko 30, a 3 % preko 200, sa dugim
//! repom. Četiri približna načina imaju oko 11 do 13 KB svaki.
//! - `dodavanje`: n vrednosti u prazan, vreme po vrednosti;
//! - `citanje`: posle n vrednosti stigne još jedna, pa se čitaju tri percentila;
//! - `memorija`: bajtova na heap-u posle n vrednosti;
//! - `greska`: za koliko odsto se odgovor razlikuje od tačne vrednosti;
//! - `mesta`: za koliko odsto svih mesta je odgovor daleko od traženog.
//!
//! Poslednja dva su proseci iz `TRIALS` tokova od po 100.000 vrednosti.

use ds_t_digest::{growing, histogram, sample, sorted, t_digest};
use leetcode_types::bench::in_fresh_process;
use std::alloc::{GlobalAlloc, Layout, System};
use std::hint::black_box;
use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering::Relaxed};
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [100, 1_000, 10_000, 100_000, 1_000_000];
const ROUNDS: usize = 15;
/// Najkraće trajanje jednog kruga.
const ROUND: Duration = Duration::from_millis(8);
const TRIALS: u64 = 40;
/// Toliko korpi i vrednosti u uzorku, da memorija bude ista.
const CELLS: usize = 1_382;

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

struct Random(u64);

impl Random {
    /// Ravnomerno između 0 i 1, bez krajeva.
    fn unit(&mut self) -> f64 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 12) as f64 + 0.5) / (1u64 << 52) as f64
    }
    fn normal(&mut self) -> f64 {
        let angle = 2.0 * std::f64::consts::PI * self.unit();
        (-2.0 * self.unit().ln()).sqrt() * angle.cos()
    }
}

/// Vreme odgovora u ms.
fn response(random: &mut Random) -> f64 {
    match random.unit() {
        x if x < 0.97 => (3.4 + 0.5 * random.normal()).exp(),
        _ => 200.0 / random.unit().sqrt(),
    }
}

/// Stanje brojila: veliki brojevi, a međusobno bliski.
fn meter(random: &mut Random) -> f64 {
    1_000_000.0 + 100.0 * random.unit()
}

fn data(shape: Shape, n: usize, seed: u64) -> Vec<f64> {
    let mut random = Random(seed.wrapping_mul(0x9E37_79B9_7F4A_7C15));
    (0..n).map(|_| shape(&mut random)).collect()
}

trait Percentiles {
    fn add(&mut self, value: f64);
    fn read(&mut self, permille: u32) -> f64;
}

macro_rules! percentiles {
    ($($name:ty),*) => {$(
        impl Percentiles for $name {
            fn add(&mut self, value: f64) {
                <$name>::add(self, value);
            }
            fn read(&mut self, permille: u32) -> f64 {
                self.percentile(permille as _).expect("ima vrednosti")
            }
        }
    )*};
}
percentiles!(
    sorted::Sorted,
    sample::Sample,
    histogram::Histogram,
    growing::Growing,
    t_digest::TDigest
);

type Shape = fn(&mut Random) -> f64;
type Make = fn(u64) -> Box<dyn Percentiles>;

const KINDS: [(&str, Make); 5] = [
    ("sorted", |_| Box::new(sorted::Sorted::default())),
    ("sample", |seed| Box::new(sample::Sample::new(CELLS, seed))),
    ("histogram", |_| {
        Box::new(histogram::Histogram::new(1.0, CELLS))
    }),
    ("growing", |_| {
        Box::new(growing::Growing::new(0.01, 0.001, 1e9))
    }),
    ("t_digest", |_| Box::new(t_digest::TDigest::new(200, 400))),
];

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

fn run(make: Make, layout: &str, n: usize) -> f64 {
    let values = data(response, n, 1);
    if layout == "dodavanje" {
        return measure(|| {
            let mut mine = make(1);
            for &value in &values {
                mine.add(value);
            }
            black_box(&mine);
        }) / n as f64;
    }
    COUNT.store(layout == "memorija", Relaxed);
    let mut mine = make(1);
    values.iter().for_each(|&value| mine.add(value));
    COUNT.store(false, Relaxed);
    if layout == "memorija" {
        // Bez kutije u kojoj stoji sama struktura.
        return (BYTES.load(Relaxed) - size_of_val(&*mine)) as f64;
    }
    let mut turn = 0;
    measure(|| {
        mine.add(values[turn]);
        turn = (turn + 1) % n;
        for permille in [500, 950, 990] {
            black_box(mine.read(permille));
        }
    })
}

/// Prosečna greška za svaki percentil: u odsto vrednosti i u odsto mesta.
fn errors(shape: Shape, make: Make) -> [(f64, f64); 4] {
    let mut out = [(0.0, 0.0); 4];
    for trial in 1..=TRIALS {
        let mut all = data(shape, 100_000, trial);
        let mut mine = make(trial);
        all.iter().for_each(|&value| mine.add(value));
        all.sort_by(f64::total_cmp);
        for (sum, permille) in out.iter_mut().zip([500u32, 950, 990, 999]) {
            let got = mine.read(permille);
            let exact = all[(all.len() * permille as usize).div_ceil(1000) - 1];
            let share = |count: usize| count as f64 * 100.0 / all.len() as f64;
            let (low, high) = (
                share(all.partition_point(|x| *x < got)),
                share(all.partition_point(|x| *x <= got)),
            );
            let want = f64::from(permille) / 10.0;
            sum.0 += (got / exact - 1.0).abs() * 100.0 / TRIALS as f64;
            sum.1 += (low - want).max(want - high).max(0.0) / TRIALS as f64;
        }
    }
    out
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["dodavanje", "citanje", "memorija"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, make) in KINDS {
                let id = format!("{layout}/{n}/{name}");
                let value = in_fresh_process(&id, || run(make, layout, n));
                fields.push(format!("\"{name}\": {value:.2}"));
            }
            eprintln!("{layout}: {}", fields.join(", "));
            rows.push(format!("    {{ {} }}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Merenja iznad idu u nove procese; ovaj deo pušta samo glavni.
    let shapes: [(&str, Shape); 2] = [("odgovori", response), ("brojilo", meter)];
    let (mut value, mut place) = (Vec::new(), Vec::new());
    for (shape, make_value) in shapes {
        let all = KINDS.map(|(name, make)| (name, errors(make_value, make)));
        for (i, permille) in [500, 950, 990, 999].into_iter().enumerate() {
            let row = |pick: fn((f64, f64)) -> f64| {
                let cells = all.map(|(name, errors)| format!("\"{name}\": {:.4}", pick(errors[i])));
                let start = format!("\"oblik\": \"{shape}\", \"p\": {permille}");
                format!("    {{ {start}, {} }}", cells.join(", "))
            };
            value.push(row(|error| error.0));
            place.push(row(|error| error.1));
        }
    }
    for (name, rows) in [("greska", value), ("mesta", place)] {
        eprintln!("{name}\n{}", rows.join("\n"));
        sections.push(format!("  \"{name}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju, da ostane tačna i posle premeštanja.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let json = format!("{{\n{}\n}}\n", sections.join(",\n"));
    std::fs::write(format!("{root}/bench.json"), json).expect("bench.json");
}
