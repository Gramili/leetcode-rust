//! Meri skupove brojeva i upisuje `bench.json`.
//! `cargo run --release -p ds_roaring_bitmap --example bench`
//!
//! `n` je raspon, a četiri vrste podataka se razlikuju po tome kako su
//! članovi raspoređeni u njemu:
//! - `retko`: nasumično, jedan od 1.000;
//! - `gusto`: nasumično, tri od deset;
//! - `uzastopno`: opsezi od oko 2.000 članova, sa istim tolikim prazninama;
//! - `mesovito`: svaki komad od 65.536 je nasumično jedno od ta tri, ili
//!   prazan.
//!
//! Prva četiri dela su presek dva skupa iste vrste, `pitanje` i `dodavanje`
//! su jedan `contains` i jedan `insert` nad mešovitim podacima. `sve` i
//! `bajtovi` porede i uređen `Vec` i `HashSet`, na rasponu od 10.000.000.

use ds_roaring_bitmap::plain::{Hashed, Sorted};
use ds_roaring_bitmap::{NumberSet, bitset, ranges, roaring};
use leetcode_types::bench::in_fresh_process;
use std::alloc::{GlobalAlloc, Layout, System};
use std::hint::black_box;
use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering::Relaxed};
use std::time::Instant;

const RANGES: [u32; 4] = [100_000, 1_000_000, 10_000_000, 100_000_000];
const KINDS: [&str; 4] = ["mesovito", "retko", "gusto", "uzastopno"];
const BIG: u32 = 10_000_000;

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
    fn below(&mut self, n: u32) -> u32 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 20) % u64::from(n)) as u32
    }
}

/// Uređeni članovi jedne vrste, od 0 do `range`.
fn values(kind: &str, range: u32, random: &mut Random) -> Vec<u32> {
    let mut out = Vec::new();
    for first in (0..range).step_by(65_536) {
        let end = (first + 65_536).min(range);
        let shape = match kind {
            "mesovito" => ["retko", "gusto", "uzastopno", "prazno"][random.below(4) as usize],
            other => other,
        };
        match shape {
            "retko" => out.extend((first..end).filter(|_| random.below(1_000) == 0)),
            "gusto" => out.extend((first..end).filter(|_| random.below(10) < 3)),
            "uzastopno" => {
                let mut at = first + random.below(4_000);
                while at < end {
                    let to = (at + 1 + random.below(4_000)).min(end);
                    out.extend(at..to);
                    at = to + 1 + random.below(4_000);
                }
            }
            _ => {}
        }
    }
    out
}

/// Medijana krugova po bar 5 ms; vraća nanosekunde po pozivu.
fn median(mut call: impl FnMut()) -> f64 {
    let start = Instant::now();
    call();
    let once = start.elapsed().as_nanos().max(1);
    let times = (5_000_000 / once).clamp(1, 200_000) as usize;
    let (start, mut samples) = (Instant::now(), Vec::new());
    while samples.len() < 15 {
        let round = Instant::now();
        (0..times).for_each(|_| call());
        samples.push(round.elapsed().as_nanos() as f64 / times as f64);
        if samples.len() >= 3 && start.elapsed().as_millis() > 400 {
            break;
        }
    }
    samples.sort_by(f64::total_cmp);
    samples[samples.len() / 2]
}

fn run<S: NumberSet>(what: &str, range: u32) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let kind = if KINDS.contains(&what) {
        what
    } else {
        "mesovito"
    };
    let first = values(kind, range, &mut random);
    let mut set = S::build(&first);
    match what {
        "pitanje" => {
            // Druga mesta u svakom krugu, da procesor ne nauči odgovore.
            median(|| {
                for _ in 0..1_000 {
                    black_box(set.has(random.below(range)));
                }
            }) / 1_000.0
        }
        "dodavanje" => {
            // Samo hiljadu novih, da oblik podataka ostane isti.
            let fresh: Vec<u32> = (0..1_000).map(|_| random.below(range)).collect();
            let start = Instant::now();
            for &value in &fresh {
                black_box(set.add(value));
            }
            start.elapsed().as_nanos() as f64 / 1_000.0
        }
        _ => {
            let other = S::build(&values(kind, range, &mut random));
            median(|| _ = black_box(set.both(&other)))
        }
    }
}

/// Bajtova na heap-u posle pravljenja od uređenih brojeva.
fn weigh<S: NumberSet>(kind: &str, range: u32) -> f64 {
    let values = values(kind, range, &mut Random(0x2545_F491_4F6C_DD1D));
    COUNT.store(true, Relaxed);
    let before = BYTES.load(Relaxed);
    let set = S::build(&values);
    let held = BYTES.load(Relaxed) - before;
    COUNT.store(false, Relaxed);
    black_box(set.has(1));
    held as f64
}

type Runner = fn(&str, u32) -> f64;

fn main() {
    let three: [(&str, Runner, Runner); 3] = [
        ("bitset", run::<bitset::Set>, weigh::<bitset::Set>),
        ("ranges", run::<ranges::Set>, weigh::<ranges::Set>),
        ("roaring", run::<roaring::Set>, weigh::<roaring::Set>),
    ];
    let plain: [(&str, Runner, Runner); 2] = [
        ("sorted", run::<Sorted>, weigh::<Sorted>),
        ("hashed", run::<Hashed>, weigh::<Hashed>),
    ];
    let mut sections = Vec::new();
    for what in KINDS.into_iter().chain(["pitanje", "dodavanje"]) {
        let mut rows = Vec::new();
        for n in RANGES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, run, _) in three {
                let id = format!("{what}/{n}/{name}");
                let value = in_fresh_process(&id, || run(what, n));
                fields.push(format!("\"{name}\": {value:.2}"));
            }
            eprintln!("{what}: {}", fields.join(", "));
            rows.push(format!("    {{ {} }}", fields.join(", ")));
        }
        sections.push(format!("  \"{what}\": [\n{}\n  ]", rows.join(",\n")));
    }
    for table in ["sve", "bajtovi"] {
        let mut rows = Vec::new();
        for kind in KINDS {
            let count = values(kind, BIG, &mut Random(0x2545_F491_4F6C_DD1D)).len();
            let mut fields = vec![format!(
                "\"n\": {BIG}, \"vrsta\": \"{kind}\", \"clanova\": {count}"
            )];
            for (name, run, weigh) in three.into_iter().chain(plain) {
                let id = format!("{table}/{kind}/{name}");
                let call = if table == "sve" { run } else { weigh };
                let value = in_fresh_process(&id, || call(kind, BIG));
                fields.push(format!("\"{name}\": {value:.2}"));
            }
            eprintln!("{table}: {}", fields.join(", "));
            rows.push(format!("    {{ {} }}", fields.join(", ")));
        }
        sections.push(format!("  \"{table}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju, da ostane tačna i posle premeštanja.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let json = format!("{{\n{}\n}}\n", sections.join(",\n"));
    std::fs::write(format!("{root}/bench.json"), json).expect("bench.json");
}
