//! Meri tri uređivača sa poništavanjem i upisuje `bench.json`.
//! `cargo run --release -p ds_piece_table --example bench`
//!
//! Krug je 1.000 koraka na nasumičnim mestima (naizmenično pet slova unutra
//! i do deset napolje), pa poništavanje svih 1.000. Sat se čita četiri puta
//! po krugu, a svaki krug ima druga mesta:
//! - `izmene`: vreme po izmeni;
//! - `ponistavanje`: vreme po poništenom koraku;
//! - `kucanje`: 1.000 slova jedno za drugim u sredini teksta, vreme po slovu;
//! - `citanje`: ceo tekst kao `String`, posle 1.000 izmena;
//! - `memorija`: bajtova na heap-u posle 1.000 izmena, preko samog teksta;
//! - `komadi`: jedna izmena u tekstu od milion bajtova posle n ranijih.

use ds_piece_table::{Editor, copies, inverse, pieces};
use leetcode_types::bench::in_fresh_process;
use std::alloc::{GlobalAlloc, Layout, System};
use std::hint::black_box;
use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering::Relaxed};
use std::time::Instant;

const SIZES: [usize; 5] = [1_000, 10_000, 100_000, 1_000_000, 10_000_000];
const LAYOUTS: [&str; 5] = ["izmene", "ponistavanje", "kucanje", "citanje", "memorija"];
const STEPS: usize = 1_000;
const ROUNDS: usize = 25;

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

/// Mesto i kraj izbacivanja; kad su jednaki, kuca se pet slova.
type Step = (usize, usize);

fn steps(count: usize, mut len: usize, random: &mut Random) -> Vec<Step> {
    let mut out = Vec::with_capacity(count);
    for k in 0..count {
        let at = random.below(len);
        if k % 2 == 0 {
            out.push((at, at));
            len += 5;
        } else {
            let to = (at + 1 + random.below(10)).min(len);
            out.push((at, to));
            len -= to - at;
        }
    }
    out
}

fn edit<E: Editor>(editor: &mut E, steps: &[Step]) {
    for &(from, to) in steps {
        if from == to {
            editor.put(from, black_box("abcde"));
        } else {
            editor.cut(from, to);
        }
    }
}

/// Medijana krugova; `round` vraća trajanje jednog. Spori krugovi se
/// ponavljaju manje puta.
fn median(mut round: impl FnMut() -> f64) -> f64 {
    let (start, mut samples) = (Instant::now(), Vec::new());
    while samples.len() < ROUNDS {
        samples.push(round());
        if samples.len() >= 3 && start.elapsed().as_millis() > 600 {
            break;
        }
    }
    samples.sort_by(f64::total_cmp);
    samples[samples.len() / 2]
}

fn run<E: Editor>(layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let text: String = (0..n)
        .map(|_| match random.below(32) {
            0..6 => ' ',
            6 => '\n',
            k => char::from(b'a' + (k - 7) as u8),
        })
        .collect();
    if layout == "memorija" {
        let steps = steps(STEPS, n, &mut random);
        COUNT.store(true, Relaxed);
        let before = BYTES.load(Relaxed);
        let mut editor = E::open(text);
        edit(&mut editor, &steps);
        // Izvorni tekst je zauzet pre brojanja, pa ga oduzimanje ne vidi;
        // ko ga je zamenio većim nizom, vratio je n i zauzeo nov.
        let held = BYTES.load(Relaxed).wrapping_sub(before) as isize;
        COUNT.store(false, Relaxed);
        black_box(editor.whole().len());
        return held as f64;
    }
    let mut editor = E::open(text);
    let nanos = |start: Instant, count: usize| start.elapsed().as_nanos() as f64 / count as f64;
    match layout {
        "kucanje" => median(|| {
            let start = Instant::now();
            for turn in 0..20 {
                for k in 0..STEPS {
                    editor.put(n / 2 + k, black_box("x"));
                }
                editor.back();
                black_box(turn);
            }
            nanos(start, 20 * STEPS)
        }),
        "citanje" => {
            edit(&mut editor, &steps(STEPS, n, &mut random));
            median(|| {
                let times = (10_000_000 / n).clamp(1, 1_000);
                let start = Instant::now();
                for _ in 0..times {
                    black_box(editor.whole());
                }
                nanos(start, times)
            })
        }
        _ => median(|| {
            let steps = steps(STEPS, n, &mut random);
            let start = Instant::now();
            edit(&mut editor, &steps);
            let edits = nanos(start, STEPS);
            let start = Instant::now();
            while editor.back() {}
            let undos = nanos(start, STEPS);
            if layout == "izmene" { edits } else { undos }
        }),
    }
}

/// Jedna izmena kad je pre nje bilo već `past` drugih.
fn after<E: Editor>(past: usize) -> f64 {
    let (mut random, n) = (Random(0x2545_F491_4F6C_DD1D), 1_000_000);
    let mut editor = E::open("x".repeat(n));
    edit(&mut editor, &steps(past, n, &mut random));
    let len = editor.whole().len();
    median(|| {
        let steps = steps(200, len, &mut random);
        let start = Instant::now();
        edit(&mut editor, &steps);
        let spent = start.elapsed().as_nanos() as f64 / 200.0;
        // Vraća se na isto, da broj komada ostane koliki je bio.
        (0..200).for_each(|_| _ = editor.back());
        spent
    })
}

type Runner = fn(&str, usize) -> f64;

fn main() {
    let kinds: [(&str, Runner); 3] = [
        ("copies", run::<copies::Editor>),
        ("inverse", run::<inverse::Editor>),
        ("pieces", run::<pieces::Editor>),
    ];
    let mut sections = Vec::new();
    for layout in LAYOUTS {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, run) in kinds {
                // Hiljadu kopija velikog teksta bi bilo više gigabajta.
                if name == "copies" && n > 100_000 && layout != "kucanje" {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let id = format!("{layout}/{n}/{name}");
                let value = in_fresh_process(&id, || run(layout, n));
                fields.push(format!("\"{name}\": {value:.2}"));
            }
            eprintln!("{layout}: {}", fields.join(", "));
            rows.push(format!("    {{ {} }}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    let mut rows = Vec::new();
    for past in [0, 100, 1_000, 10_000, 100_000] {
        let gap = in_fresh_process(&format!("komadi/{past}/gap"), || {
            after::<inverse::Editor>(past)
        });
        let list = in_fresh_process(&format!("komadi/{past}/list"), || {
            after::<pieces::Editor>(past)
        });
        let row = format!("\"n\": {past}, \"inverse\": {gap:.2}, \"pieces\": {list:.2}");
        eprintln!("komadi: {row}");
        rows.push(format!("    {{ {row} }}"));
    }
    sections.push(format!("  \"komadi\": [\n{}\n  ]", rows.join(",\n")));
    // Putanja se čita pri pokretanju, da ostane tačna i posle premeštanja.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let json = format!("{{\n{}\n}}\n", sections.join(",\n"));
    std::fs::write(format!("{root}/bench.json"), json).expect("bench.json");
}
