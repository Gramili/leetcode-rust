//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0211_design_add_and_search_words --example bench`
//!
//! n je broj dodatih reči. Vreme je po jednom pozivu:
//! - `add`: n dodavanja u praznu strukturu;
//! - `exact`: struktura već ima n reči, pa pretrage bez tačaka;
//! - `back`: poslednja dva slova su tačke;
//! - `front`: prva dva slova su tačke;
//! - `dense`: prva dva slova su tačke, a sve reči imaju pet nasumičnih
//!   slova, pa stablo pri vrhu ima skoro svih 26 grana;
//! - `many`: sve su tačke osim poslednja dva slova. To je preko granice iz
//!   zadatka, a pokazuje šta biva kad ona ne važi.
//!
//! `memory` nije vreme, nego bajtovi koje struktura drži posle n dodavanja,
//! podeljeni sa n; čita ga samo tekst poređenja.
//!
//! Pola pretraga polazi od dodate reči, a pola od nove. Oslobađanje
//! strukture se ne meri.

use leetcode_0211_design_add_and_search_words::{Op, Runner, SOLUTIONS};
use leetcode_types::bench::in_fresh_process;
use std::alloc::{GlobalAlloc, Layout, System};
use std::hint::black_box;
use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering::Relaxed};
use std::time::Duration;

/// Broji zauzete bajtove samo kad je uključen, da merenje vremena ne plaća
/// više od jednog uslova.
struct Counting;
static ON: AtomicBool = AtomicBool::new(false);
static HELD: AtomicUsize = AtomicUsize::new(0);

// SAFETY: sve prosleđuje sistemskom alokatoru, a uz to samo broji.
unsafe impl GlobalAlloc for Counting {
    unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
        if ON.load(Relaxed) {
            HELD.fetch_add(layout.size(), Relaxed);
        }
        unsafe { System.alloc(layout) }
    }
    unsafe fn dealloc(&self, at: *mut u8, layout: Layout) {
        if ON.load(Relaxed) {
            HELD.fetch_sub(layout.size(), Relaxed);
        }
        unsafe { System.dealloc(at, layout) }
    }
    unsafe fn realloc(&self, at: *mut u8, layout: Layout, size: usize) -> *mut u8 {
        if ON.load(Relaxed) {
            HELD.fetch_add(size, Relaxed);
            HELD.fetch_sub(layout.size(), Relaxed);
        }
        unsafe { System.realloc(at, layout, size) }
    }
}

#[global_allocator]
static ALLOCATOR: Counting = Counting;

const SIZES: [usize; 4] = [10, 100, 1_000, 10_000];
const ROUNDS: usize = 11;

/// Ponovljivi slučajni brojevi i reči od slogova, kakve su i stvarne:
/// mnogo zajedničkih početaka, dužina od 4 do 12 slova.
struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 20) % limit as u64) as usize
    }

    fn word(&mut self) -> String {
        const FIRST: &[u8] = b"bcdfghjklmnprstvz";
        const VOWELS: &[u8] = b"aaaeeiiou";
        (0..2 + self.below(5))
            .flat_map(|_| [FIRST[self.below(17)], VOWELS[self.below(9)]])
            .map(char::from)
            .collect()
    }

    /// Reč za dati raspored.
    fn word_for(&mut self, layout: &str) -> String {
        if layout != "dense" {
            return self.word();
        }
        (0..5)
            .map(|_| char::from(b'a' + self.below(26) as u8))
            .collect()
    }

    /// Dodata ili nova reč, sa tačkama na mestima koja raspored traži.
    fn question(&mut self, words: &[String], layout: &str) -> Op {
        let text = match self.below(2) {
            0 => words[self.below(words.len())].clone(),
            _ => self.word_for(layout),
        };
        let len = text.len();
        let dot = |i: usize| match layout {
            "exact" => false,
            "back" => i + 2 >= len,
            "many" => i + 2 < len,
            _ => i < 2,
        };
        let letters = text.chars().enumerate();
        Op::Search(letters.map(|(i, c)| if dot(i) { '.' } else { c }).collect())
    }
}

/// Priprema i naredbe koje se mere.
fn task(layout: &str, n: usize, random: &mut Random) -> (Vec<Op>, Vec<Op>) {
    let words: Vec<String> = (0..n).map(|_| random.word_for(layout)).collect();
    let adds = words.iter().cloned().map(Op::Add).collect();
    if matches!(layout, "add" | "memory") {
        return (Vec::new(), adds);
    }
    let asks = (0..1_000)
        .map(|_| random.question(&words, layout))
        .collect();
    (adds, asks)
}

/// Medijana po pozivu, u nanosekundama. Svaki krug ima druge reči.
fn measure(run: Runner, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls, mut tries) = (Duration::ZERO, 0, 0);
            while spent < Duration::from_millis(4) && tries < 2_000 {
                tries += 1;
                let (before, ops) = task(layout, n, &mut random);
                calls += ops.len();
                // Struktura se oslobađa na kraju ovog bloka, posle merenja.
                let outcome = black_box(run(before, ops));
                spent += outcome.spent;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

/// Bajtova po reči koje struktura drži posle n ubacivanja.
fn held(run: Runner, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let (_, ops) = task(layout, n, &mut random);
    // Tekst reči koji je stigao zauzet je pre brojanja, pa se dodaje: ko ga
    // zadrži plaća ga, a ko ga oslobodi vraća isto toliko.
    let given: usize = ops.iter().map(|op| text(op).capacity()).sum();
    let spine = ops.capacity() * size_of::<Op>();
    HELD.store(given + spine, Relaxed);
    ON.store(true, Relaxed);
    let outcome = black_box(run(Vec::new(), ops));
    ON.store(false, Relaxed);
    // Spisak odgovora nije deo strukture.
    let bytes = HELD.load(Relaxed) - outcome.answers.capacity();
    drop(outcome);
    bytes as f64 / n as f64
}

fn text(op: &Op) -> &String {
    match op {
        Op::Add(t) | Op::Search(t) => t,
    }
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["add", "exact", "back", "front", "dense", "many", "memory"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, run) in SOLUTIONS {
                let id = format!("{layout}/{n}/{name}");
                let got = in_fresh_process(&id, || {
                    if layout == "memory" {
                        held(run, layout, n)
                    } else {
                        measure(run, layout, n)
                    }
                });
                println!("{layout:<7} n={n:>6}  {name:<18} {got:>11.1}");
                fields.push(format!("\"{name}\": {got:.1}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju: ona upisana pri prevođenju bi posle
    // premeštanja projekta vodila na staro mesto.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
