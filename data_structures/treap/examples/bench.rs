//! Meri uređen niz, stablo sa veličinama, treap, crveno-crno stablo i
//! `BTreeSet`, i upisuje `bench.json`.
//! `cargo run --release -p ds_treap --example bench`
//!
//! Vreme je uvek po jednoj operaciji:
//! - `rang`: jedan ključ izlazi, drugi ulazi, pa se pita ko je k-ti; veličina
//!   ostaje ista. Operacije su sve tri;
//! - `uzlazno`: pravljenje skupa, ključevi od najmanjeg ka najvećem;
//! - `dodavanje`: isto, nasumičnim redom;
//! - `kti`: samo pitanje ko je k-ti;
//! - `memorija`: bajtova na heap-u po ključu, posle dodavanja jednog po jednog;
//! - `premestanje`: nasumičan komad niza ide na drugo mesto, `Vec` prema
//!   treapu nad nizom.

use ds_red_black_tree::red_black::RedBlackTree;
use ds_treap::{RankedSet, counted::Counted, sequence::Sequence, sorted::Sorted, treap::Treap};
use leetcode_types::bench::in_fresh_process;
use std::alloc::{GlobalAlloc, Layout, System};
use std::collections::BTreeSet;
use std::hint::black_box;
use std::sync::atomic::{AtomicUsize, Ordering::Relaxed};
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [100, 1_000, 10_000, 100_000, 1_000_000];
const ROUNDS: usize = 9;
/// Najkraće trajanje jednog kruga.
const ROUND: Duration = Duration::from_millis(8);
/// Posle toliko merenja jedne vrednosti se ne počinje nov krug.
const ENOUGH: Duration = Duration::from_millis(700);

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
    fn new() -> Self {
        Self(0x2545_F491_4F6C_DD1D)
    }
    fn below(&mut self, n: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 16) % n as u64) as usize
    }
}

/// Crveno-crno stablo sa susedne stranice ne zna ko je k-ti.
#[derive(Default)]
struct Colored(RedBlackTree);

impl RankedSet for Colored {
    fn insert(&mut self, key: i32) -> bool {
        self.0.insert(key)
    }
    fn remove(&mut self, key: i32) -> bool {
        self.0.remove(key)
    }
    fn contains(&self, key: i32) -> bool {
        self.0.contains(key)
    }
    fn kth(&self, _: usize) -> Option<i32> {
        unreachable!("ne meri se")
    }
    fn rank(&self, _: i32) -> usize {
        unreachable!("ne meri se")
    }
    fn keys(&self) -> Vec<i32> {
        self.0.to_vec()
    }
}

fn keys(n: usize, shuffled: bool, random: &mut Random) -> Vec<i32> {
    let mut keys: Vec<i32> = (0..n as i32).collect();
    if shuffled {
        for i in (1..n).rev() {
            keys.swap(i, random.below(i + 1));
        }
    }
    keys
}

fn build<S: RankedSet>(keys: &[i32]) -> S {
    let mut set = S::default();
    for &key in keys {
        set.insert(black_box(key));
    }
    set
}

fn median(mut samples: Vec<f64>) -> f64 {
    samples.sort_by(f64::total_cmp);
    samples[samples.len() / 2]
}

/// Medijana po operaciji. `round` uradi jedan komad posla i vrati broj
/// operacija; sat se čita samo oko komada.
fn measure(mut round: impl FnMut() -> usize) -> f64 {
    let (mut samples, mut total) = (Vec::new(), Duration::ZERO);
    while samples.len() < ROUNDS && total < ENOUGH {
        let (mut calls, start) = (0, Instant::now());
        while start.elapsed() < ROUND {
            calls += round();
        }
        total += start.elapsed();
        samples.push(start.elapsed().as_nanos() as f64 / calls as f64);
    }
    median(samples)
}

/// Pravljenje celog skupa. Priprema ulaza i oslobađanje se ne mere.
fn build_time<S: RankedSet>(n: usize, shuffled: bool) -> f64 {
    let mut random = Random::new();
    let count = (20_000 / n).max(1);
    let (mut samples, mut total) = (Vec::new(), Duration::ZERO);
    while samples.len() < ROUNDS && total < ENOUGH {
        let (mut spent, mut calls) = (Duration::ZERO, 0);
        while spent < ROUND {
            let inputs: Vec<_> = (0..count).map(|_| keys(n, shuffled, &mut random)).collect();
            let mut sets = Vec::with_capacity(count);
            let start = Instant::now();
            for input in &inputs {
                sets.push(build::<S>(input));
            }
            spent += start.elapsed();
            calls += count * n;
            black_box(&mut sets);
        }
        total += spent;
        samples.push(spent.as_nanos() as f64 / calls as f64);
    }
    median(samples)
}

/// Ključevi kruže kroz spisak dvaput duži od skupa: izlazi onaj koji je
/// najduže u skupu, a ulazi sledeći.
fn rank_time<S: RankedSet>(n: usize) -> f64 {
    let mut random = Random::new();
    let ring = keys(2 * n, true, &mut random);
    let mut set: S = build(&ring[..n]);
    let mut at = 0;
    measure(|| {
        for _ in 0..20 {
            black_box(set.remove(ring[at]));
            black_box(set.insert(ring[(at + n) % (2 * n)]));
            black_box(set.kth(random.below(n)));
            at = (at + 1) % (2 * n);
        }
        60
    })
}

fn kth_time<S: RankedSet>(n: usize) -> f64 {
    let mut random = Random::new();
    let set: S = build(&keys(n, true, &mut random));
    measure(|| {
        for _ in 0..50 {
            black_box(set.kth(random.below(n)));
        }
        50
    })
}

fn run<S: RankedSet>(layout: &str, n: usize) -> f64 {
    match layout {
        "rang" => rank_time::<S>(n),
        "kti" => kth_time::<S>(n),
        "memorija" => {
            let input = keys(n, true, &mut Random::new());
            let before = BYTES.load(Relaxed);
            let set: S = build(&input);
            let used = BYTES.load(Relaxed) - before;
            black_box(set.kth(0));
            used as f64 / n as f64
        }
        _ => build_time::<S>(n, layout == "dodavanje"),
    }
}

/// Komad `from..from + len` ide na mesto `to`: `Vec` to radi okretanjem
/// dela niza između starog i novog mesta.
fn move_time(n: usize, tree: bool) -> f64 {
    let mut random = Random::new();
    let mut plain: Vec<i32> = (0..n as i32).collect();
    let mut mine = Sequence::new(0..n as i32);
    measure(|| {
        for _ in 0..20 {
            let from = random.below(n);
            let len = random.below(n - from) + 1;
            let to = random.below(n - len + 1);
            if tree {
                mine.move_range(from, len, to);
            } else if to < from {
                plain[to..from + len].rotate_right(len);
            } else {
                plain[from..to + len].rotate_left(len);
            }
        }
        black_box((&mut plain, mine.len()));
        20
    })
}

type Run = fn(&str, usize) -> f64;

fn main() {
    const ALL: usize = usize::MAX;
    // Raspored, pa dokle se koji oblik meri: stablo bez ispravljanja je na
    // uzlaznom redu lanac, `BTreeSet` do k-tog ide redom, a uređen niz se od
    // milion nasumičnih ključeva predugo pravi.
    let layouts: [(&str, [usize; 5]); 5] = [
        ("rang", [100_000, ALL, ALL, 0, 10_000]),
        ("uzlazno", [ALL, 10_000, ALL, ALL, ALL]),
        ("dodavanje", [100_000, ALL, ALL, ALL, ALL]),
        ("kti", [100_000, ALL, ALL, 0, 10_000]),
        ("memorija", [100_000, ALL, ALL, ALL, ALL]),
    ];
    let sets: [(&str, Run); 5] = [
        ("sorted", run::<Sorted>),
        ("counted", run::<Counted>),
        ("treap", run::<Treap>),
        ("red_black", run::<Colored>),
        ("std", run::<BTreeSet<i32>>),
    ];
    let mut sections = Vec::new();
    let mut section = |name: &str, row: &dyn Fn(usize) -> Vec<String>| {
        let mut rows = Vec::new();
        for n in SIZES {
            let fields = row(n).join(", ");
            eprintln!("{name}: {n}, {fields}");
            rows.push(format!("    {{ \"n\": {n}, {fields} }}"));
        }
        sections.push(format!("  \"{name}\": [\n{}\n  ]", rows.join(",\n")));
    };
    for (layout, limits) in &layouts {
        section(layout, &|n| {
            let each = sets.iter().zip(limits).map(|((name, run), &limit)| {
                if n > limit || (*name == "red_black" && *layout == "memorija") {
                    return format!("\"{name}\": null");
                }
                // Svako merenje kreće od čiste memorije.
                let id = format!("{layout}/{n}/{name}");
                let value = in_fresh_process(&id, || run(layout, n));
                format!("\"{name}\": {value:.1}")
            });
            each.collect()
        });
    }
    section("premestanje", &|n| {
        let each = [("vec", false), ("sequence", true)].map(|(name, tree)| {
            let id = format!("premestanje/{n}/{name}");
            let value = in_fresh_process(&id, || move_time(n, tree));
            format!("\"{name}\": {value:.1}")
        });
        each.to_vec()
    });
    // Putanja se čita pri pokretanju, da ostane tačna i posle premeštanja.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let json = format!("{{\n{}\n}}\n", sections.join(",\n"));
    std::fs::write(format!("{root}/bench.json"), json).expect("bench.json");
}
