//! Meri četiri reda sa promenljivim rokom i lenjo brisanje sa čišćenjem, i
//! upisuje `bench.json`. `cargo run --release -p ds_indexed_heap --example bench`
//!
//! U redu stalno čeka n ključeva. Nov rok je uvek posle poslednjeg izvađenog,
//! za nasumičan iznos, pa izmena ide i ranije i kasnije:
//! - `izmene`: deset izmena nasumičnih ključeva, pa jedno vađenje i povratak.
//!   Vreme po operaciji (izmena, vađenje ili povratak);
//! - `retko`: isto, uz jednu izmenu na deset vađenja i povrataka;
//! - `dijkstra`: ceo Dijkstra na nasumičnom grafu, šest ivica iz čvora. Vreme
//!   po čvoru;
//! - `memorija`: bajtova na heap-u po ključu, posle ustaljenog rada iz `izmene`.

use ds_indexed_heap::{Graph, Queue, dijkstra, dijkstra_std, indexed, lazy, scan, tidy, tree};
use leetcode_types::bench::in_fresh_process;
use std::alloc::{GlobalAlloc, Layout, System};
use std::hint::black_box;
use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering::Relaxed};
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [10, 100, 1_000, 10_000, 100_000];
const LAYOUTS: [&str; 4] = ["izmene", "retko", "dijkstra", "memorija"];
/// Najviše toliko je nov rok posle sadašnjeg trenutka.
const SPREAD: u64 = 1 << 30;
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

/// Jedan krug rada: `(ključ, za koliko posle sadašnjeg)`, a vađenje je `None`.
type Step = Option<(usize, u64)>;

struct Work<Q> {
    queue: Q,
    now: u64,
}

impl<Q: Queue> Work<Q> {
    fn new(n: usize, random: &mut Random) -> Self {
        let mut queue = Q::make(n);
        for key in 0..n {
            queue.put(key, random.next() % SPREAD);
        }
        Self { queue, now: 0 }
    }

    /// Posle vađenja isti ključ se vraća, sa rokom `back` posle sadašnjeg.
    fn step(&mut self, step: Step, back: u64) {
        match step {
            Some((key, after)) => self.queue.put(key, self.now + after),
            None => {
                if let Some((due, key)) = self.queue.take() {
                    self.now = due;
                    self.queue.put(black_box(key), due + back);
                }
            }
        }
    }
}

fn graph(n: usize, random: &mut Random) -> Graph {
    let mut graph = Graph {
        start: vec![0],
        edges: Vec::with_capacity(6 * n),
    };
    for _ in 0..n {
        for _ in 0..6 {
            let edge = (random.below(n), 1 + random.next() % 1_000);
            graph.edges.push(edge);
        }
        graph.start.push(graph.edges.len());
    }
    graph
}

fn run<Q: Queue>(layout: &str, n: usize, settle: bool) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    if layout == "dijkstra" {
        let graph = graph(n, &mut random);
        // Polazi se uvek iz drugog čvora, da se grane ne nauče napamet.
        return measure(
            || (random.below(n), None),
            |(from, kept)| *kept = Some(dijkstra::<Q>(&graph, *from)),
        ) / n as f64;
    }
    // U grupi od 12 (odnosno 21) operacija: izmene, vađenje i povratak.
    let (changes, pops) = if layout == "retko" { (1, 10) } else { (10, 1) };
    let group = |random: &mut Random, out: &mut Vec<(Step, u64)>| {
        for _ in 0..changes {
            let step = Some((random.below(n), random.next() % SPREAD));
            out.push((step, 0));
        }
        for _ in 0..pops {
            out.push((None, random.next() % SPREAD));
        }
    };
    let bytes = layout == "memorija";
    COUNT.store(bytes, Relaxed);
    let mut work = Work::<Q>::new(n, &mut random);
    // Zastareli zapisi izlaze tek kad im prođe rok, pa se gomila ustali posle
    // onoliko vađenja koliko ključeva čeka u jednom rasponu rokova.
    if settle {
        let mut steps = Vec::with_capacity(16);
        for _ in 0..2 * n / pops {
            steps.clear();
            group(&mut random, &mut steps);
            for &(step, back) in &steps {
                work.step(step, back);
            }
        }
    }
    if bytes {
        COUNT.store(false, Relaxed);
        return BYTES.load(Relaxed) as f64 / n as f64;
    }
    let groups = 100;
    measure(
        || {
            let mut steps = Vec::new();
            (0..groups).for_each(|_| group(&mut random, &mut steps));
            steps
        },
        |steps| {
            for &mut (step, back) in steps {
                work.step(step, back);
            }
        },
    ) / (groups * (changes + 2 * pops)) as f64
}

/// Dijkstra kakav se obično piše, samo sa `BinaryHeap` i nizom `dist`.
fn plain_dijkstra(_: &str, n: usize, _: bool) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let graph = graph(n, &mut random);
    measure(
        || (random.below(n), None),
        |(from, kept)| *kept = Some(dijkstra_std(&graph, *from)),
    ) / n as f64
}

type Runner = fn(&str, usize, bool) -> f64;

fn main() {
    const ALL: usize = usize::MAX;
    // Ime, merenje, da li se red ustaljuje pre merenja, i najveći n do kog
    // merenje još ima smisla.
    let kinds: [(&str, Runner, bool, [usize; 4]); 6] = [
        (
            "scan",
            run::<scan::Scan>,
            false,
            [10_000, 10_000, 10_000, ALL],
        ),
        ("lazy", run::<lazy::Lazy>, true, [ALL; 4]),
        ("tidy", run::<tidy::Tidy>, true, [ALL; 4]),
        ("std", plain_dijkstra, false, [0, 0, ALL, 0]),
        ("tree", run::<tree::Tree>, true, [ALL; 4]),
        ("indexed", run::<indexed::IndexedHeap>, true, [ALL; 4]),
    ];
    let mut sections = Vec::new();
    for (which, layout) in LAYOUTS.iter().enumerate() {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, run, settle, limits) in &kinds {
                if n > limits[which] {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                // Svako merenje kreće od čiste memorije.
                let id = format!("{layout}/{n}/{name}");
                let value = in_fresh_process(&id, || run(layout, n, *settle));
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
