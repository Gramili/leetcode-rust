//! Meri `HashMap` i dva oblika Count-Min Sketch-a: vreme, memoriju i višak.
//! `cargo run --release -p ds_count_min_sketch --example bench`
//!
//! n je broj različitih reči, a skica je uvek ista: 65.536 × 4 brojača.
//! - `dodavanje` i `pitanje`: 1.000 reči, česte se sreću mnogo češće;
//! - `memorija`: ukupno bajtova na heap-u, pošto je svaka reč viđena;
//! - `visak`: milion dodavanja, 100.000 različitih reči, 4 reda; n je broj
//!   brojača u redu, a brojevi su prosečan višak po reči. `over` i
//!   `over_conservative` su procenti reči sa viškom preko granice `bound`.

use ds_count_min_sketch::{Count, conservative, exact, sketch};
use leetcode_types::bench::in_fresh_process;
use std::alloc::{GlobalAlloc, Layout, System};
use std::hint::black_box;
use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering::Relaxed};
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [100, 1_000, 10_000, 100_000, 1_000_000];
const WIDTH: usize = 1 << 16;
const ROWS: usize = 4;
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
    fn next(&mut self) -> u64 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        self.0 >> 11
    }
    /// Redni broj reči: mali su česti, veliki retki (oko Zipfove raspodele).
    fn rank(&mut self, words: usize) -> usize {
        let part = self.next() as f64 / (1u64 << 53) as f64;
        ((words as f64).powf(part) as usize).min(words) - 1
    }
    /// Nasumična reč od 6 do 16 slova.
    fn word(&mut self) -> String {
        let len = 6 + self.next() % 11;
        (0..len)
            .map(|_| char::from(b'a' + (self.next() % 26) as u8))
            .collect()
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

type Make<C> = fn(usize) -> C;

fn run<C: Count>(make: Make<C>, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let words: Vec<String> = (0..n).map(|_| random.word()).collect();
    if layout == "memorija" {
        COUNT.store(true, Relaxed);
        let before = BYTES.load(Relaxed);
        let mut counter = make(WIDTH);
        words.iter().for_each(|word| counter.add(word));
        let held = BYTES.load(Relaxed) - before;
        COUNT.store(false, Relaxed);
        return held as f64;
    }
    let mut counter = make(WIDTH);
    words.iter().for_each(|word| counter.add(word));
    // Kopije, da reči u toku nisu iste one koje je `HashMap` sačuvao.
    let stream: Vec<String> = (0..MANY).map(|_| words[random.rank(n)].clone()).collect();
    let mut turn = 0;
    measure(|| {
        for _ in 0..1_000 {
            let word = black_box(stream[turn].as_str());
            if layout == "dodavanje" {
                counter.add(word);
            } else {
                black_box(counter.count(word));
            }
            turn = (turn + 1) % MANY;
        }
    })
}

/// Prosečan višak po reči i procenat reči čiji je višak preko granice.
fn extra<C: Count>(make: Make<C>, width: usize) -> (f64, f64) {
    const DISTINCT: usize = 100_000;
    const TOTAL: usize = 1_000_000;
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let words: Vec<String> = (0..DISTINCT).map(|_| random.word()).collect();
    let (mut counter, mut real) = (make(width), vec![0u64; DISTINCT]);
    for _ in 0..TOTAL {
        let i = random.rank(DISTINCT);
        real[i] += 1;
        counter.add(&words[i]);
    }
    let bound = std::f64::consts::E * TOTAL as f64 / width as f64;
    let extras = words.iter().zip(&real).map(|(w, r)| counter.count(w) - r);
    let (mut sum, mut over) = (0, 0);
    for extra in extras {
        sum += extra;
        over += usize::from(extra as f64 > bound);
    }
    let all = DISTINCT as f64;
    (sum as f64 / all, over as f64 / all * 100.0)
}

fn plain(width: usize) -> sketch::Sketch {
    sketch::Sketch::new(width, ROWS)
}

fn careful(width: usize) -> conservative::Sketch {
    conservative::Sketch::new(width, ROWS)
}

type Runner = fn(&str, usize) -> f64;

fn main() {
    let kinds: [(&str, Runner); 3] = [
        ("exact", |layout, n| {
            run(|_| exact::Counter::default(), layout, n)
        }),
        ("sketch", |layout, n| run(plain, layout, n)),
        ("conservative", |layout, n| run(careful, layout, n)),
    ];
    let mut sections = Vec::new();
    for layout in ["dodavanje", "pitanje", "memorija"] {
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
    for width in [1 << 10, 1 << 12, 1 << 14, 1 << 16, 1 << 18] {
        let ((one, over), (two, over_two)) = (extra(plain, width), extra(careful, width));
        let bound = std::f64::consts::E * 1e6 / width as f64;
        rows.push(format!(
            "    {{ \"n\": {width}, \"sketch\": {one:.3}, \"conservative\": {two:.3}, \"bound\": {bound:.1}, \"over\": {over:.3}, \"over_conservative\": {over_two:.3} }}"
        ));
    }
    eprintln!("{}", rows.join("\n"));
    sections.push(format!("  \"visak\": [\n{}\n  ]", rows.join(",\n")));
    // Putanja se čita pri pokretanju, da ostane tačna i posle premeštanja.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let json = format!("{{\n{}\n}}\n", sections.join(",\n"));
    std::fs::write(format!("{root}/bench.json"), json).expect("bench.json");
}
