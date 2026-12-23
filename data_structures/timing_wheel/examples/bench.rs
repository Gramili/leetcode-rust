//! Meri četiri skladišta tajmera i upisuje `bench.json`.
//! `cargo run --release -p ds_timing_wheel --example bench`
//!
//! Stalno je postavljeno n tajmera, a trenutak sata je milisekunda:
//! - `server`: n veza, svaka se u proseku javi jednom u sekundi, i tada joj se
//!   istek pomeri na 30 sekundi od sada. Ne istekne skoro nijedan;
//! - `gust`: isto, ali je trenutak sata mikrosekunda, pa ih je 1.000 puta više;
//! - `isticu`: istek je nasumičan, do 30 sekundi, i niko ne otkazuje. Svaki
//!   istekli se odmah postavi ponovo;
//! - `memorija`: bajtova na heap-u po tajmeru, posle rada iz `server`.
//!
//! U prva dva je broj vreme po javljanju (pomeranje sata i nov istek), a u
//! trećem vreme po isteklom tajmeru.

use ds_timing_wheel::{Timers, heap, levels, ordered, wheel};
use leetcode_types::bench::in_fresh_process;
use std::alloc::{GlobalAlloc, Layout, System};
use std::hint::black_box;
use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering::Relaxed};
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [10, 100, 1_000, 10_000, 100_000];
const LAYOUTS: [&str; 4] = ["server", "gust", "isticu", "memorija"];
/// Istek u milisekundama, i na koliko se u proseku veza javi.
const TIMEOUT: u64 = 30_000;
const PAUSE: u64 = 1_000;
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

struct Random(u64);

impl Random {
    fn next(&mut self) -> u64 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        self.0 >> 16
    }
    fn below(&mut self, n: usize) -> usize {
        (self.next() % n as u64) as usize
    }
}

/// Medijana po krugu, u nanosekundama. `prepare` pravi ulaze za ceo krug i ne
/// meri se, a ni oslobađanje. Broj ulaza se udvostručuje dok krug ne traje
/// bar `ROUND`, pa je sat pročitan samo dvaput po krugu.
fn measure<I>(mut prepare: impl FnMut() -> I, mut work: impl FnMut(&mut I)) -> f64 {
    let (mut samples, mut times): (Vec<f64>, usize) = (Vec::new(), 1);
    loop {
        let mut inputs: Vec<I> = (0..times).map(|_| prepare()).collect();
        let start = Instant::now();
        for input in &mut inputs {
            work(input);
        }
        let spent = start.elapsed();
        if spent < ROUND {
            times *= 2;
            continue;
        }
        samples.push(spent.as_nanos() as f64 / times as f64);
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

/// Sat koji se posle svakog javljanja pomeri tako da se svih n veza u proseku
/// javi jednom u `pause` trenutaka.
struct Clock {
    calls: u64,
    n: u64,
    pause: u64,
}

impl Clock {
    fn next(&mut self) -> u64 {
        self.calls += 1;
        self.calls * self.pause / self.n
    }
}

/// Jedno javljanje: sat stigne do `now`, a tajmer `id` kreće iz početka.
fn call<T: Timers>(timers: &mut T, now: u64, id: usize, timeout: u64, out: &mut Vec<usize>) {
    timers.run_to(now, out);
    timers.start(id, now + timeout);
}

fn expiring<T: Timers>(n: usize, random: &mut Random) -> f64 {
    let mut timers = T::make(n);
    (0..n).for_each(|id| timers.start(id, 1 + random.next() % TIMEOUT));
    let delays: Vec<u64> = (0..1 << 16).map(|_| 1 + random.next() % TIMEOUT).collect();
    let (mut now, mut turn, mut out) = (0, 0, Vec::new());
    // Sat ide trenutak po trenutak, kao u petlji koja radi svake milisekunde.
    let mut ticks = |many: u64| {
        let mut fired = 0;
        for _ in 0..many {
            now += 1;
            timers.run_to(now, &mut out);
            fired += out.len();
            for id in out.drain(..) {
                turn = (turn + 1) % delays.len();
                timers.start(id, now + delays[turn]);
            }
        }
        fired as f64
    };
    ticks(2 * TIMEOUT);
    // Broj isteklih po trenutku je n podeljeno prosečnim čekanjem.
    measure(|| (), |()| _ = black_box(ticks(TIMEOUT))) / (n as f64 * 2.0)
}

fn run<T: Timers>(layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    if layout == "isticu" {
        return expiring::<T>(n, &mut random);
    }
    let scale = if layout == "gust" { 1_000 } else { 1 };
    let (timeout, pause) = (TIMEOUT * scale, PAUSE * scale);
    let bytes = layout == "memorija";
    COUNT.store(bytes, Relaxed);
    let mut timers = T::make(n);
    let mut clock = Clock {
        calls: 0,
        n: n as u64,
        pause,
    };
    let mut out = Vec::new();
    (0..n).for_each(|id| timers.start(id, timeout));
    // Zapisi otkazanih izlaze iz gomile tek posle isteka, pa se ustali kad
    // prođe jedan ceo istek; ovde prođu dva.
    for _ in 0..2 * n as u64 * TIMEOUT / PAUSE {
        call(
            &mut timers,
            clock.next(),
            random.below(n),
            timeout,
            &mut out,
        );
        out.clear();
    }
    if bytes {
        COUNT.store(false, Relaxed);
        return BYTES.load(Relaxed) as f64 / n as f64;
    }
    let ids: Vec<usize> = (0..1 << 16).map(|_| random.below(n)).collect();
    let mut turn = 0;
    measure(
        || (),
        |()| {
            for _ in 0..100 {
                turn = (turn + 1) % ids.len();
                call(&mut timers, clock.next(), ids[turn], timeout, &mut out);
                out.clear();
            }
        },
    ) / 100.0
}

type Runner = fn(&str, usize) -> f64;

fn main() {
    let kinds: [(&str, Runner); 4] = [
        ("heap", run::<heap::Heap>),
        ("ordered", run::<ordered::Ordered>),
        ("wheel", run::<wheel::Wheel>),
        ("levels", run::<levels::Levels<64>>),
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
