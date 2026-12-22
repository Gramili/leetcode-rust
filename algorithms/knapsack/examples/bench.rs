//! Meri sva četiri rešenja i upisuje `bench.json`: vreme po pozivu i najveću zauzetu memoriju.
//! `cargo run --release -p algo_knapsack --example bench`
//!
//! „mala“ i „velika“ se razlikuju samo po nosivosti, a „ista“ ima vrednost jednaku težini, pa
//! nijedan izbor nije očigledno lošiji od drugog. „nosivost“ drži 30 predmeta i povećava samo W:
//! tu se vidi da O(n · W) raste sa vrednošću broja, a ne sa brojem njegovih cifara.
//! „ogromna“ je nosivost od 10¹², za koju tabela ne može ni da se napravi.

use algo_knapsack::{Item, SOLUTIONS, Solver, halves, one_row, subsets, value_only};
use std::alloc::{GlobalAlloc, Layout, System};
use std::hint::black_box;
use std::sync::atomic::{AtomicUsize, Ordering::Relaxed};
use std::time::{Duration, Instant};

const ROUNDS: usize = 11;
/// Najkraće trajanje jednog kruga.
const ROUND: Duration = Duration::from_millis(8);
/// Svaki poziv dobija sledeći ulaz, da procesor ne nauči grananje napamet.
const INPUTS: usize = 8;
/// Iznad ovoga se svi podskupovi ne mere: 2³⁰ traje sekundama.
const SUBSETS_LIMIT: usize = 25;
/// Podela na pola pamti izbor u dva broja od po 64 bita.
const HALVES_LIMIT: usize = 128;
/// Tabela veća od ovoga se ne pravi.
const TABLE_LIMIT: usize = 200_000_000;

/// Broji zauzete bajtove i pamti najveći broj, da bi memorija bila izmerena, a ne procenjena.
struct Counting;
static NOW: AtomicUsize = AtomicUsize::new(0);
static PEAK: AtomicUsize = AtomicUsize::new(0);

unsafe impl GlobalAlloc for Counting {
    unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
        grow(layout.size());
        unsafe { System.alloc(layout) }
    }
    unsafe fn alloc_zeroed(&self, layout: Layout) -> *mut u8 {
        grow(layout.size());
        unsafe { System.alloc_zeroed(layout) }
    }
    unsafe fn dealloc(&self, p: *mut u8, layout: Layout) {
        NOW.fetch_sub(layout.size(), Relaxed);
        unsafe { System.dealloc(p, layout) }
    }
}

fn grow(size: usize) {
    PEAK.fetch_max(NOW.fetch_add(size, Relaxed) + size, Relaxed);
}

#[global_allocator]
static ALLOCATOR: Counting = Counting;

/// Najviše bajtova zauzetih odjednom tokom jednog poziva.
fn peak(call: impl FnOnce()) -> usize {
    let before = NOW.load(Relaxed);
    PEAK.store(before, Relaxed);
    call();
    PEAK.load(Relaxed) - before
}

/// Xorshift sa fiksnim semenom: isti ulazi pri svakom pokretanju.
struct Random(u64);

impl Random {
    fn below(&mut self, n: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        (self.0 % n as u64) as usize
    }
}

/// Medijana po krugu, u nanosekundama. Sat se čita oko celog kruga, a ne oko poziva, pa se broj
/// ponavljanja udvostručuje dok krug ne traje bar `ROUND`. Dug krug se meri manje puta.
fn measure(mut round: impl FnMut()) -> f64 {
    let mut samples: Vec<f64> = Vec::new();
    let mut times = 1u32;
    loop {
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
        let enough = if spent.as_millis() < 100 { ROUNDS } else { 3 };
        if samples.len() >= enough {
            break;
        }
    }
    samples.sort_by(f64::total_cmp);
    samples[samples.len() / 2]
}

/// Zbir težina je u proseku dva puta veći od nosivosti, pa staje otprilike polovina.
fn items(n: usize, capacity: usize, same: bool, random: &mut Random) -> Vec<Item> {
    (0..n)
        .map(|_| {
            let weight = 1 + random.below(4 * capacity / n);
            let value = if same {
                weight
            } else {
                1 + random.below(1_000_000)
            };
            (weight, value as u64)
        })
        .collect()
}

/// Vreme po pozivu i memorija, kao dva polja u redu.
fn fields(name: &str, solve: Solver, pool: &[Vec<Item>], capacity: usize) -> String {
    let bytes = peak(|| drop(black_box(solve(&pool[0], capacity))));
    let ns = measure(|| {
        for items in pool {
            black_box(solve(black_box(items), black_box(capacity)));
        }
    }) / pool.len() as f64;
    println!("  {name:<9} {ns:>16.1} ns  {bytes:>12} B");
    format!("\"{name}\": {ns:.1}, \"{name}_bytes\": {bytes}")
}

fn pool(n: usize, capacity: usize, same: bool, random: &mut Random) -> Vec<Vec<Item>> {
    (0..INPUTS)
        .map(|_| items(n, capacity, same, random))
        .collect()
}

fn main() {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let mut sections = Vec::new();
    let layouts: [(&str, usize, bool, &[usize]); 3] = [
        (
            "mala",
            1_000,
            false,
            &[5, 10, 15, 20, 25, 30, 40, 100, 300, 1_000],
        ),
        (
            "velika",
            1_000_000,
            false,
            &[5, 10, 15, 20, 25, 30, 40, 100],
        ),
        ("ista", 100_000, true, &[5, 10, 15, 20, 25, 30, 40, 100]),
    ];
    for (layout, capacity, same, sizes) in layouts {
        let mut rows = Vec::new();
        for &n in sizes {
            println!("{layout}, n = {n}");
            let pool = pool(n, capacity, same, &mut random);
            let mut row = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let skip = match name {
                    "subsets" => n > SUBSETS_LIMIT,
                    "table" => (n + 1) * capacity * 8 > TABLE_LIMIT,
                    "halves" => n > HALVES_LIMIT,
                    _ => false,
                };
                row.push(if skip {
                    format!("\"{name}\": null")
                } else {
                    fields(name, solve, &pool, capacity)
                });
            }
            rows.push(format!("    {{{}}}", row.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }

    // Samo nosivost raste; broj predmeta je uvek 30.
    let mut rows = Vec::new();
    for capacity in [1_000, 10_000, 100_000, 1_000_000, 10_000_000] {
        println!("nosivost {capacity}, n = 30");
        let pool = pool(30, capacity, false, &mut random);
        let value: Solver = |items, capacity| (value_only(items, capacity), Vec::new());
        rows.push(format!(
            "    {{\"n\": {capacity}, {}, {}, {}}}",
            fields("one_row", one_row::pack, &pool, capacity),
            fields("value", value, &pool, capacity),
            fields("halves", halves::pack, &pool, capacity),
        ));
    }
    sections.push(format!("  \"nosivost\": [\n{}\n  ]", rows.join(",\n")));

    let mut rows = Vec::new();
    for n in [10, 20, 30, 40] {
        println!("nosivost 10^12, n = {n}");
        let capacity = 1_000_000_000_000;
        let usual = pool(n, capacity, false, &mut random);
        let same = pool(n, capacity, true, &mut random);
        let mut row = vec![format!("\"n\": {n}")];
        if n <= SUBSETS_LIMIT {
            row.push(fields("subsets", subsets::pack, &usual, capacity));
        }
        row.push(fields("halves", halves::pack, &usual, capacity));
        row.push(fields("same", halves::pack, &same, capacity));
        rows.push(format!("    {{{}}}", row.join(", ")));
    }
    sections.push(format!("  \"ogromna\": [\n{}\n  ]", rows.join(",\n")));

    // Putanja se čita pri pokretanju, da ostane tačna i posle premeštanja projekta.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
