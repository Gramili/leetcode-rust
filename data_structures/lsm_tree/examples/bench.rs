//! Meri dnevnik, delove bez spajanja, LSM tree i `BTreeMap`, i broji koliko
//! se zapisa i strana dodirne. Upisuje `bench.json`.
//! `cargo run --release -p ds_lsm_tree --example bench`
//!
//! Vreme je po jednoj operaciji. Brojanje ne zavisi od računara.

use ds_lsm_tree::{append_log, lsm, runs};
use leetcode_types::bench::in_fresh_process;
use std::collections::{BTreeMap, HashSet};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 4] = [1_000, 10_000, 100_000, 1_000_000];
/// Koliko ključeva stane u tabelu u memoriji.
const LIMIT: usize = 1_000;
/// Zapis od 24 bajta, a strana od 4.096.
const PER_PAGE: usize = 4_096 / 24;
const ROUNDS: usize = 11;
const ROUND: Duration = Duration::from_millis(8);
/// Posle toliko merenja jedne vrednosti se ne počinje nov krug.
const ENOUGH: Duration = Duration::from_secs(1);
const QUERIES: usize = 1 << 16;

trait Store {
    fn make() -> Self;
    fn put(&mut self, key: u64, value: u64);
    /// Vrednost i broj pretraženih delova.
    fn ask(&self, key: u64) -> (Option<u64>, usize);
}

macro_rules! ours {
    ($($store:ty = $make:expr),*) => {$(
        impl Store for $store {
            fn make() -> Self {
                $make
            }
            fn put(&mut self, key: u64, value: u64) {
                self.insert(key, value);
            }
            fn ask(&self, key: u64) -> (Option<u64>, usize) {
                self.find(key)
            }
        }
    )*};
}
ours!(
    append_log::Store = append_log::Store::default(),
    runs::Store = runs::Store::new(LIMIT),
    lsm::Store = lsm::Store::new(LIMIT)
);

impl Store for BTreeMap<u64, u64> {
    fn make() -> Self {
        BTreeMap::new()
    }
    fn put(&mut self, key: u64, value: u64) {
        self.insert(key, value);
    }
    fn ask(&self, key: u64) -> (Option<u64>, usize) {
        (self.get(&key).copied(), 0)
    }
}

struct Random(u64);

impl Random {
    fn below(&mut self, n: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 16) % n as u64) as usize
    }
}

/// Parni brojevi nasumičnim redom. Neparnih nema, pa pitanje za njih uvek
/// promaši, i to na svim mestima podjednako.
fn keys(n: usize) -> Vec<u64> {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let mut keys: Vec<u64> = (0..n as u64).map(|i| 2 * i).collect();
    for i in (1..n).rev() {
        keys.swap(i, random.below(i + 1));
    }
    keys
}

fn fill<S: Store>(keys: &[u64]) -> S {
    let mut store = S::make();
    for (i, &key) in keys.iter().enumerate() {
        store.put(key, i as u64);
    }
    store
}

fn median(mut samples: Vec<f64>) -> f64 {
    samples.sort_by(f64::total_cmp);
    samples[samples.len() / 2]
}

/// Pravljenje od praznog; oslobađanje se ne meri.
fn write_time<S: Store>(n: usize) -> f64 {
    let keys = keys(n);
    let (mut samples, begin) = (Vec::new(), Instant::now());
    while samples.len() < ROUNDS && (samples.is_empty() || begin.elapsed() < ENOUGH) {
        let (mut spent, mut calls) = (Duration::ZERO, 0);
        while spent < ROUND {
            let count = (20_000 / n).max(1);
            let mut made = Vec::with_capacity(count);
            let start = Instant::now();
            for _ in 0..count {
                made.push(fill::<S>(black_box(&keys)));
            }
            spent += start.elapsed();
            calls += count * n;
            black_box(&mut made);
        }
        samples.push(spent.as_nanos() as f64 / calls as f64);
    }
    median(samples)
}

fn questions(n: usize, miss: u64) -> Vec<u64> {
    let mut random = Random(0x9E37_79B9_7F4A_7C15);
    (0..QUERIES)
        .map(|_| 2 * random.below(n) as u64 + miss)
        .collect()
}

fn read_time<S: Store>(n: usize, miss: u64) -> f64 {
    let store: S = fill(&keys(n));
    let asked = questions(n, miss);
    let (mut samples, begin, mut at) = (Vec::new(), Instant::now(), 0);
    while samples.len() < ROUNDS && (samples.is_empty() || begin.elapsed() < ENOUGH) {
        let (mut calls, start) = (0, Instant::now());
        while start.elapsed() < ROUND {
            for _ in 0..64 {
                black_box(store.ask(black_box(asked[at])));
                at = (at + 1) % QUERIES;
            }
            calls += 64;
        }
        samples.push(start.elapsed().as_nanos() as f64 / f64::from(calls));
    }
    median(samples)
}

fn time<S: Store>(layout: &str, n: usize) -> f64 {
    match layout {
        "upis" => write_time::<S>(n),
        "pogodak" => read_time::<S>(n, 0),
        _ => read_time::<S>(n, 1),
    }
}

/// Prosečan broj pretraženih delova po pitanju.
fn looked<S: Store>(store: &S, n: usize, miss: u64) -> f64 {
    let asked = questions(n, miss);
    let all: usize = asked.iter().map(|&key| store.ask(key).1).sum();
    all as f64 / QUERIES as f64
}

/// Brojanje: punjenje do n, pa još n izmena nasumičnih postojećih ključeva.
fn counts(n: usize) -> String {
    let keys = keys(n);
    let mut merged = lsm::Store::new(LIMIT);
    let mut most = 0;
    for &key in &keys {
        let before = merged.written();
        merged.put(key, 0);
        most = most.max(merged.written() - before);
    }
    let plain: runs::Store = fill(&keys);
    let fill = merged.written() as f64 / n as f64;
    let parts = merged.sizes().len();
    let (hit, miss) = (looked(&merged, n, 0), looked(&merged, n, 1));
    let (plain_hit, plain_miss) = (looked(&plain, n, 0), looked(&plain, n, 1));

    // Izmene na mestu: isto toliko ih se skupi, pa se svaka strana na kojoj
    // je bar jedna izmena upiše jednom. Strane su pune do vrha.
    let (mut random, before) = (Random(77), merged.written());
    let mut pages = 0;
    for _ in 0..n / LIMIT {
        let mut touched = HashSet::new();
        for _ in 0..LIMIT {
            let i = random.below(n);
            merged.put(2 * i as u64, 1);
            touched.insert(i / PER_PAGE);
        }
        pages += touched.len();
    }
    let rewritten = (merged.written() - before) as f64;
    let lsm_pages = rewritten / PER_PAGE as f64 / n as f64 * 1_000.0;
    let in_place = pages as f64 / n as f64 * 1_000.0;
    format!(
        "\"n\": {n}, \"prepisano\": {fill:.2}, \"najvise\": {most}, \"delova\": {parts}, \
         \"bez_spajanja\": {}, \"pogodak\": {hit:.3}, \"promasaj\": {miss:.3}, \
         \"pogodak_bez\": {plain_hit:.1}, \"promasaj_bez\": {plain_miss:.1}, \
         \"strana_lsm\": {lsm_pages:.1}, \"strana_na_mestu\": {in_place:.1}",
        plain.sizes().len()
    )
}

type Time = fn(&str, usize) -> f64;

fn main() {
    let stores: [(&str, Time); 4] = [
        ("append_log", time::<append_log::Store>),
        ("runs", time::<runs::Store>),
        ("lsm", time::<lsm::Store>),
        ("std", time::<BTreeMap<u64, u64>>),
    ];
    let mut sections = Vec::new();
    for layout in ["upis", "pogodak", "promasaj"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, time) in stores {
                // Čitanje dnevnika je O(n); milion bi samo trošilo vreme.
                if name == "append_log" && layout != "upis" && n > 100_000 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = in_fresh_process(&format!("{layout} {n} {name}"), || time(layout, n));
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            eprintln!("{layout}: {}", fields.join(", "));
            rows.push(format!("    {{ {} }}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Novi procesi za merenje vremena ovde ne stižu.
    let mut rows = Vec::new();
    for n in SIZES {
        let row = counts(n);
        eprintln!("brojanje: {row}");
        rows.push(format!("    {{ {row} }}"));
    }
    sections.push(format!("  \"brojanje\": [\n{}\n  ]", rows.join(",\n")));
    // Putanja se čita pri pokretanju, da ostane tačna i posle premeštanja.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let json = format!("{{\n{}\n}}\n", sections.join(",\n"));
    std::fs::write(format!("{root}/bench.json"), json).expect("bench.json");
}
