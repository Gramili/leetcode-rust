//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0208_implement_trie --example bench`
//!
//! n je broj ubačenih reči. Vreme je po jednom pozivu:
//! - `insert`: n ubacivanja u praznu strukturu;
//! - `query`: struktura već ima n reči, pa samo pitanja;
//! - `mixed`: naizmenično ubacivanje i pitanje, od prazne strukture;
//! - `long_insert`, `long_query`: isto, ali reči imaju 200 slova.
//!
//! `memory` i `long_memory` nisu vreme, nego bajtovi koje struktura drži
//! posle n ubacivanja, podeljeni sa n; čita ih samo tekst poređenja.
//!
//! Pitanja su pola-pola `search` i `starts_with`, i oko pola odgovora je
//! `true`. Oslobađanje strukture se ne meri.

use leetcode_0208_implement_trie::{Op, Runner, SOLUTIONS};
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

const SHORT: [usize; 5] = [10, 100, 1_000, 10_000, 30_000];
const LONG: [usize; 3] = [10, 100, 1_000];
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

    /// Reč od 200 slova: kratak običan početak, pa nasumičan ostatak.
    fn long(&mut self) -> String {
        let mut word = self.word();
        while word.len() < 200 {
            word.push(char::from(b'a' + self.below(26) as u8));
        }
        word
    }

    /// Pola pitanja je o ubačenoj reči, a pola o novoj; pola njih traži
    /// celu reč, a pola samo njen početak.
    fn question(&mut self, words: &[String], long: bool) -> Op {
        let mut text = match (self.below(2), long) {
            (0, _) => words[self.below(words.len())].clone(),
            (_, false) => self.word(),
            (_, true) => self.long(),
        };
        if self.below(2) == 0 {
            return Op::Search(text);
        }
        text.truncate(text.len() / 2 + 1);
        Op::StartsWith(text)
    }
}

/// Priprema i naredbe koje se mere.
fn task(layout: &str, n: usize, random: &mut Random) -> (Vec<Op>, Vec<Op>) {
    let long = layout.starts_with("long");
    let words: Vec<String> = (0..n)
        .map(|_| if long { random.long() } else { random.word() })
        .collect();
    let inserts = words.iter().cloned().map(Op::Insert);
    match layout {
        "query" | "long_query" => {
            let asks = (0..n.max(1_000))
                .map(|_| random.question(&words, long))
                .collect();
            (inserts.collect(), asks)
        }
        "mixed" => {
            let ops = (0..n)
                .flat_map(|i| {
                    let ask = random.question(&words[..=i], long);
                    [Op::Insert(words[i].clone()), ask]
                })
                .collect();
            (Vec::new(), ops)
        }
        _ => (Vec::new(), inserts.collect()),
    }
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
        Op::Insert(t) | Op::Search(t) | Op::StartsWith(t) => t,
    }
}

fn main() {
    let mut sections = Vec::new();
    let layouts = [
        "insert",
        "query",
        "mixed",
        "long_insert",
        "long_query",
        "memory",
        "long_memory",
    ];
    for layout in layouts {
        let long = layout.starts_with("long");
        let sizes: &[usize] = if long { &LONG } else { &SHORT };
        let mut rows = Vec::new();
        for &n in sizes {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, run) in SOLUTIONS {
                let id = format!("{layout}/{n}/{name}");
                let got = in_fresh_process(&id, || {
                    if layout.ends_with("memory") {
                        held(run, layout, n)
                    } else {
                        measure(run, layout, n)
                    }
                });
                println!("{layout:<11} n={n:>6}  {name:<14} {got:>11.1}");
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
