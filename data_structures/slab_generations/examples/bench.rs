//! Meri četiri skladišta sa ključevima i `HashMap` sa prostijim hešom, i
//! upisuje `bench.json`.
//! `cargo run --release -p ds_slab_generations --example bench`
//!
//! Zapis ima 32 bajta, a n je broj zapisa koji su u skladištu odjednom:
//! - `citanje`: nasumičan važeći ključ;
//! - `smena`: obriši nasumičan zapis, pa upiši nov;
//! - `obilazak`: prolaz kroz sve zapise, kad ih je nekad bilo osam puta više;
//! - `memorija`: bajtova na heap-u po zapisu, posle 10 · n smena.

use ds_slab_generations::{Storage, append, map, reused, slab};
use leetcode_types::bench::in_fresh_process;
use std::alloc::{GlobalAlloc, Layout, System};
use std::collections::HashMap;
use std::hash::{BuildHasherDefault, Hasher};
use std::hint::black_box;
use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering::Relaxed};
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [100, 1_000, 10_000, 100_000, 1_000_000];
const ROUNDS: usize = 15;
/// Toliko različitih pitanja ide ukrug, da ih procesor ne nauči napamet.
const MANY: usize = 1 << 16;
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

/// Xorshift sa fiksnim semenom: isti ulazi pri svakom pokretanju.
struct Random(u64);

impl Random {
    fn below(&mut self, n: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 16) % n as u64) as usize
    }
}

type Record = [u64; 4];

/// `HashMap` kome je heš jedno množenje, umesto podrazumevanog SipHash-a.
#[derive(Default)]
struct Multiply(u64);

impl Hasher for Multiply {
    fn write(&mut self, _: &[u8]) {
        unreachable!("ključ je uvek u64");
    }
    fn write_u64(&mut self, key: u64) {
        let wide = key.wrapping_mul(0x9E37_79B9_7F4A_7C15);
        self.0 = wide ^ (wide >> 32);
    }
    fn finish(&self) -> u64 {
        self.0
    }
}

#[derive(Default)]
struct Quick {
    items: HashMap<u64, Record, BuildHasherDefault<Multiply>>,
    next: u64,
}

impl Storage<Record> for Quick {
    type Key = u64;
    fn put(&mut self, value: Record) -> u64 {
        self.next += 1;
        self.items.insert(self.next, value);
        self.next
    }
    fn read(&self, key: u64) -> Option<&Record> {
        self.items.get(&key)
    }
    fn drop_at(&mut self, key: u64) -> Option<Record> {
        self.items.remove(&key)
    }
    fn each<'a>(&'a self) -> impl Iterator<Item = &'a Record>
    where
        Record: 'a,
    {
        self.items.values()
    }
}

/// Medijana po krugu, u nanosekundama. `prepare` pravi stanje za krug i ne
/// meri se. Broj ponavljanja se udvostručuje dok krug ne traje bar `ROUND`,
/// pa je sat pročitan samo dvaput po krugu.
fn measure<I>(mut prepare: impl FnMut() -> I, mut work: impl FnMut(&mut I)) -> f64 {
    let (mut samples, mut times): (Vec<f64>, u32) = (Vec::new(), 1);
    while samples.len() < ROUNDS {
        let mut state = prepare();
        let start = Instant::now();
        for _ in 0..times {
            work(&mut state);
        }
        let spent = start.elapsed();
        if spent < ROUND {
            times *= 2;
            continue;
        }
        samples.push(spent.as_nanos() as f64 / f64::from(times));
    }
    samples.sort_by(f64::total_cmp);
    samples[samples.len() / 2]
}

/// Skladište sa n zapisa i ključevi svih koji su u njemu.
fn filled<S: Storage<Record>>(n: usize) -> (S, Vec<S::Key>) {
    let mut store = S::default();
    let keys = (0..n as u64).map(|i| store.put([i; 4])).collect();
    (store, keys)
}

fn swap<S: Storage<Record>>(store: &mut S, keys: &mut [S::Key], at: usize) {
    let old = store.drop_at(keys[at]).expect("ključ važi");
    keys[at] = store.put(old);
}

/// Vreme za 1.000 operacija, odnosno 1.000 obiđenih zapisa.
fn run<S: Storage<Record>>(layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    match layout {
        "citanje" => {
            let (mut store, mut keys) = filled::<S>(n);
            (0..n).for_each(|_| swap(&mut store, &mut keys, random.below(n)));
            // Pitanja su spremna unapred, da se ne meri pravljenje brojeva.
            let asked: Vec<_> = (0..MANY).map(|_| keys[random.below(n)]).collect();
            let mut turn = 0;
            measure(
                || (),
                |()| {
                    for _ in 0..1_000 {
                        black_box(store.read(asked[turn]).map(|record| record[1]));
                        turn = (turn + 1) % MANY;
                    }
                },
            )
        }
        // Svaki krug kreće od novog skladišta, inače bi niz koji samo raste
        // potrošio svu memoriju.
        "smena" => {
            let places: Vec<_> = (0..MANY).map(|_| random.below(n)).collect();
            let mut turn = 0;
            measure(
                || filled::<S>(n),
                |(store, keys)| {
                    for _ in 0..1_000 {
                        swap(store, keys, places[turn]);
                        turn = (turn + 1) % MANY;
                    }
                },
            )
        }
        "obilazak" => {
            let (mut store, mut keys) = filled::<S>(8 * n);
            for _ in 0..7 * n {
                let key = keys.swap_remove(random.below(keys.len()));
                store.drop_at(key);
            }
            let sum = |()| store.each().map(|record| record[1]).sum::<u64>();
            measure(|| (), |()| _ = black_box(sum(()))) / n as f64 * 1_000.0
        }
        _ => {
            COUNT.store(true, Relaxed);
            let before = BYTES.load(Relaxed);
            let mut store = S::default();
            let mut keys = Vec::with_capacity(n);
            let list = BYTES.load(Relaxed) - before;
            keys.extend((0..n as u64).map(|i| store.put([i; 4])));
            for _ in 0..10 * n {
                swap(&mut store, &mut keys, random.below(n));
            }
            let held = BYTES.load(Relaxed) - before - list;
            COUNT.store(false, Relaxed);
            held as f64 / n as f64
        }
    }
}

type Runner = fn(&str, usize) -> f64;

fn main() {
    let kinds: [(&str, Runner); 5] = [
        ("append", run::<append::Store<Record>>),
        ("reused", run::<reused::Store<Record>>),
        ("map", run::<map::Store<Record>>),
        ("quick", run::<Quick>),
        ("slab", run::<slab::Slab<Record>>),
    ];
    let mut sections = Vec::new();
    for layout in ["citanje", "smena", "obilazak", "memorija"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, run) in kinds {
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
