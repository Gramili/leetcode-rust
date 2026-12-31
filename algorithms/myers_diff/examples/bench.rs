//! Meri vreme i memoriju tri rešenja i upisuje `bench.json`.
//! `cargo run --release -p algo_myers_diff --example bench`
//!
//! n je broj redova u svakom tekstu. Polje sa imenom rešenja je vreme u
//! nanosekundama, a isto ime sa `_mem` najveće zauzeće tokom poziva, u
//! bajtovima, zajedno sa spiskom izmena. `edits` je broj izmena.

use algo_myers_diff::{SOLUTIONS, cost};
use std::alloc::{GlobalAlloc, Layout, System};
use std::hint::black_box;
use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering::Relaxed};
use std::time::{Duration, Instant};

const SIZES: [usize; 7] = [10, 30, 100, 300, 1_000, 3_000, 10_000];
/// Preko ovoga se ne meri rešenje čija memorija raste kvadratno.
const TABLE_LIMIT: usize = 3_000;
/// Toliko redova ukupno imaju različiti parovi jednog kruga.
const POOL: usize = 3_000;
const ROUNDS: usize = 15;
/// Najkraće trajanje jednog kruga.
const ROUND: Duration = Duration::from_millis(8);

/// Alokator koji, kad je uključen, pamti najveće zauzeće. Dok se meri vreme
/// je isključen, da brojanje ne uspori rešenje koje često traži memoriju.
struct Counting;
static ON: AtomicBool = AtomicBool::new(false);
static NOW: AtomicUsize = AtomicUsize::new(0);
static PEAK: AtomicUsize = AtomicUsize::new(0);

// SAFETY: sve prosleđuje sistemskom alokatoru, a uz to samo broji.
unsafe impl GlobalAlloc for Counting {
    unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
        if ON.load(Relaxed) {
            let now = NOW.fetch_add(layout.size(), Relaxed) + layout.size();
            PEAK.fetch_max(now, Relaxed);
        }
        unsafe { System.alloc(layout) }
    }
    unsafe fn alloc_zeroed(&self, layout: Layout) -> *mut u8 {
        if ON.load(Relaxed) {
            let now = NOW.fetch_add(layout.size(), Relaxed) + layout.size();
            PEAK.fetch_max(now, Relaxed);
        }
        unsafe { System.alloc_zeroed(layout) }
    }
    unsafe fn dealloc(&self, at: *mut u8, layout: Layout) {
        if ON.load(Relaxed) {
            NOW.fetch_sub(layout.size(), Relaxed);
        }
        unsafe { System.dealloc(at, layout) }
    }
    unsafe fn realloc(&self, at: *mut u8, layout: Layout, size: usize) -> *mut u8 {
        if ON.load(Relaxed) {
            // Dok se sadržaj prepisuje, postoje i staro i novo mesto.
            let both = NOW.fetch_add(size, Relaxed) + size;
            PEAK.fetch_max(both, Relaxed);
            NOW.fetch_sub(layout.size(), Relaxed);
        }
        unsafe { System.realloc(at, layout, size) }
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
        (self.0 % n as u64) as usize
    }
}

/// Najveće zauzeće tokom jednog poziva, u bajtovima.
fn peak(run: impl FnOnce()) -> usize {
    NOW.store(0, Relaxed);
    PEAK.store(0, Relaxed);
    ON.store(true, Relaxed);
    run();
    ON.store(false, Relaxed);
    PEAK.load(Relaxed)
}

/// Medijana po krugu, u nanosekundama; krug duži od 50 ms meri se tri puta.
fn measure(mut round: impl FnMut()) -> f64 {
    let mut samples: Vec<f64> = Vec::new();
    let mut times = 1u32;
    while samples.len() < ROUNDS {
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
        if spent.as_millis() >= 50 && samples.len() >= 3 {
            break;
        }
    }
    samples.sort_by(f64::total_cmp);
    samples[samples.len() / 2]
}

/// Redovi svih objašnjenja pojmova iz ovog projekta, jedno za drugim.
fn corpus(root: &str) -> String {
    let dir = format!("{root}/../../concepts/src");
    let mut files: Vec<_> = std::fs::read_dir(dir)
        .expect("concepts/src")
        .map(|f| f.expect("fajl").path())
        .collect();
    files.sort();
    files
        .iter()
        .map(|f| std::fs::read_to_string(f).expect("tekst"))
        .collect()
}

/// Dva teksta od po n redova.
fn input<'a>(
    layout: &str,
    n: usize,
    lines: &[&'a str],
    random: &mut Random,
) -> (Vec<&'a str>, Vec<&'a str>) {
    let from = random.below(lines.len() / 2 - n);
    let old = lines[from..from + n].to_vec();
    if layout == "razliciti" {
        // Drugi tekst je iz druge polovine: dele prazne redove i slično.
        let from = lines.len() / 2 + random.below(lines.len() / 2 - n);
        return (old, lines[from..from + n].to_vec());
    }
    // Izmenjen red je zamenjen nekim redom iz druge polovine.
    let mut new = old.clone();
    let changes = if layout == "malo" {
        n.div_ceil(100)
    } else {
        n / 5
    };
    for _ in 0..changes {
        new[random.below(n)] = lines[lines.len() / 2 + random.below(lines.len() / 2)];
    }
    (old, new)
}

fn main() {
    // Putanja se čita pri pokretanju, da ostane tačna i posle premeštanja projekta.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let corpus = corpus(&root);
    let lines: Vec<&str> = corpus.lines().collect();
    println!("redova: {}", lines.len());
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let mut sections = Vec::new();
    for layout in ["malo", "petina", "razliciti"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let count = (POOL / n).max(1);
            let pool: Vec<_> = (0..count)
                .map(|_| input(layout, n, &lines, &mut random))
                .collect();
            let edits: usize = pool
                .iter()
                .map(|(old, new)| cost(&SOLUTIONS[2].1(old, new)))
                .sum();
            let edits = edits as f64 / count as f64;
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, diff) in SOLUTIONS {
                let quadratic = name == "lcs_table" || (name == "myers_trace" && layout != "malo");
                if n > TABLE_LIMIT && quadratic {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(|| {
                    for (old, new) in &pool {
                        black_box(diff(black_box(old), black_box(new)));
                    }
                }) / count as f64;
                let mem = peak(|| drop(black_box(diff(&pool[0].0, &pool[0].1))));
                println!(
                    "{layout:<9} n={n:>6}  {name:<12} {ns:>13.0} ns {mem:>11} B  izmena {edits:.0}"
                );
                fields.push(format!("\"{name}\": {ns:.0}"));
                fields.push(format!("\"{name}_mem\": {mem}"));
            }
            fields.push(format!("\"edits\": {edits:.1}"));
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
