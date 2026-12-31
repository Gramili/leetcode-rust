//! Meri `BinaryHeap`, leftist heap i pairing heap, i upisuje `bench.json`.
//! `cargo run --release -p ds_pairing_heap --example bench`
//!
//! - `spajanje`: dva reda od po n / 2 se spoje, pa se izvadi jedan. Oba su
//!   pre toga već radila, dakle nisu tek napunjena. Vreme za to dvoje;
//! - `skupljanje`: n elemenata u redovima od po 16; redovi se spajaju dva po
//!   dva dok ne ostane jedan, pa se izvadi 16. Vreme po elementu;
//! - `red`: stalno čeka n, izlazi najraniji a ulazi kasniji. Vreme za par;
//! - `sve`: n ulazi nasumičnim redom, pa svi izađu. Vreme po elementu;
//! - `memorija`: bajtova na heap-u po elementu, posle ubacivanja.

use ds_pairing_heap::{MergeQueue, binary::Binary, leftist::LeftistHeap, pairing::PairingHeap};
use leetcode_types::bench::in_fresh_process;
use std::alloc::{GlobalAlloc, Layout, System};
use std::hint::black_box;
use std::sync::atomic::{AtomicUsize, Ordering::Relaxed};
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [100, 1_000, 10_000, 100_000, 1_000_000];
const LAYOUTS: [&str; 5] = ["spajanje", "skupljanje", "red", "sve", "memorija"];
/// Najviše toliko je nov element posle upravo izvađenog.
const SPREAD: u64 = 1 << 30;
const ROUNDS: usize = 9;
/// Najkraće trajanje jednog kruga.
const ROUND: Duration = Duration::from_millis(8);

/// Broji bajtove koji su trenutno zauzeti na heap-u.
struct Counting;
static BYTES: AtomicUsize = AtomicUsize::new(0);

// SAFETY: svaki poziv se prosleđuje sistemskom alokatoru, sa istim `layout`.
unsafe impl GlobalAlloc for Counting {
    unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
        BYTES.fetch_add(layout.size(), Relaxed);
        unsafe { System.alloc(layout) }
    }
    unsafe fn dealloc(&self, at: *mut u8, layout: Layout) {
        BYTES.fetch_sub(layout.size(), Relaxed);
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
}

fn filled<Q: MergeQueue<u64>>(n: usize, random: &mut Random) -> Q {
    let mut queue = Q::default();
    for _ in 0..n {
        queue.push(random.next() % SPREAD);
    }
    queue
}

/// Jedan izlazi, drugi ulazi, uvek posle upravo izvađenog.
fn cycle<Q: MergeQueue<u64>>(queue: &mut Q, random: &mut Random) {
    if let Some(item) = queue.pop() {
        queue.push(black_box(item) + random.next() % SPREAD);
    }
}

/// Medijana po komadu, u nanosekundama. Priprema i oslobađanje se ne mere, a
/// sat se čita samo oko `times` komada odjednom. Priprema sme da traje mnogo
/// duže od samog posla, pa i ona ima granicu.
fn measure<I>(times: usize, mut prepare: impl FnMut() -> I, mut work: impl FnMut(&mut I)) -> f64 {
    let (mut samples, begin) = (Vec::new(), Instant::now());
    while samples.len() < ROUNDS && begin.elapsed() < Duration::from_millis(1_200) {
        let (mut spent, mut done) = (Duration::ZERO, 0);
        while spent < ROUND && begin.elapsed() < Duration::from_millis(1_200) {
            let mut inputs: Vec<I> = (0..times).map(|_| prepare()).collect();
            let start = Instant::now();
            inputs.iter_mut().for_each(&mut work);
            spent += start.elapsed();
            done += times;
        }
        samples.push(spent.as_nanos() as f64 / done as f64);
    }
    samples.sort_by(f64::total_cmp);
    samples[samples.len() / 2]
}

fn run<Q: MergeQueue<u64>>(layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let some = (200_000 / n).max(1);
    match layout {
        "spajanje" => measure(
            (1_000_000 / n).max(5),
            || {
                [0, 1].map(|_| {
                    let mut queue: Q = filled(n / 2, &mut random);
                    // Prvo vađenje plaća sva ubacivanja, a drugo dobar deo
                    // ostatka; u redu koji već radi to je odavno prošlo.
                    (0..n / 8).for_each(|_| cycle(&mut queue, &mut random));
                    queue
                })
            },
            |[a, b]| {
                a.append(b);
                black_box(a.pop());
            },
        ),
        "skupljanje" => {
            measure(
                some,
                || -> Vec<Q> { (0..n / 16).map(|_| filled(16, &mut random)).collect() },
                |queues| {
                    while queues.len() > 1 {
                        let half = queues.len().div_ceil(2);
                        for i in half..queues.len() {
                            let mut other = std::mem::take(&mut queues[i]);
                            queues[i - half].append(&mut other);
                        }
                        queues.truncate(half);
                    }
                    for _ in 0..16 {
                        black_box(queues[0].pop());
                    }
                },
            ) / n as f64
        }
        "red" => {
            let mut queue: Q = filled(n, &mut random);
            (0..2 * n).for_each(|_| cycle(&mut queue, &mut random));
            let pairs = 1_000;
            measure(
                1,
                || (),
                |()| (0..pairs).for_each(|_| cycle(&mut queue, &mut random)),
            ) / pairs as f64
        }
        "sve" => {
            measure(
                some,
                || -> Vec<u64> { (0..n).map(|_| random.next()).collect() },
                |items| {
                    let mut queue = Q::default();
                    items.iter().for_each(|&item| queue.push(item));
                    while let Some(item) = queue.pop() {
                        black_box(item);
                    }
                },
            ) / n as f64
        }
        _ => {
            let before = BYTES.load(Relaxed);
            let queue: Q = filled(n, &mut random);
            let used = BYTES.load(Relaxed) - before;
            black_box(queue.peek());
            used as f64 / n as f64
        }
    }
}

type Run = fn(&str, usize) -> f64;

fn main() {
    let queues: [(&str, Run); 3] = [
        ("binary", run::<Binary<u64>>),
        ("leftist", run::<LeftistHeap<u64>>),
        ("pairing", run::<PairingHeap<u64>>),
    ];
    let mut sections = Vec::new();
    for layout in LAYOUTS {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, run) in &queues {
                // Svako merenje kreće od čiste memorije.
                let id = format!("{layout}/{n}/{name}");
                let value = in_fresh_process(&id, || run(layout, n));
                fields.push(format!("\"{name}\": {value:.1}"));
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
