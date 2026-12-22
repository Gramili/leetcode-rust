//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0281_zigzag_iterator --example bench`
//!
//! n je ukupan broj brojeva; sam zadatak dozvoljava dva niza i do 2.000.
//! Uvek se uzmu svi, a pre svakog next se zove has_next. Merenja:
//! - `two`: dva niza, podela na nasumičnom mestu;
//! - `many`: oko √n nizova slične dužine;
//! - `one_long`: pola brojeva je u jednom nizu, a svaki drugi niz ima samo
//!   jedan broj.
//!
//! Dva dodatka nisu rešenja sa stranice: `swap_two` radi samo za dva niza i
//! zato se meri samo u `two`, a `ring_vec` svaki potrošeni niz odmah
//! izbaci iz sredine, pa se svi iza njega pomere.

use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 4] = [10, 100, 1_000, 10_000];
const ROUNDS: usize = 15;

// Rešenja se ovde prevode ponovo, zajedno sa dodacima. Kad se zovu iz
// biblioteke, a dodatak je u ovom fajlu, isti kod se prevede drugačije.
#[path = "../src/all_first.rs"]
#[allow(dead_code)]
mod all_first;
#[path = "../src/cursor.rs"]
#[allow(dead_code)]
mod cursor;
#[path = "../src/queue.rs"]
#[allow(dead_code)]
mod queue;
#[path = "../src/rounds.rs"]
#[allow(dead_code)]
mod rounds;

/// Dva iteratora koji menjaju mesta: na redu je uvek prvi.
mod swap_two {
    use std::vec::IntoIter;

    pub struct ZigzagIterator {
        now: IntoIter<i32>,
        after: IntoIter<i32>,
    }

    impl ZigzagIterator {
        pub fn from_lists(lists: Vec<Vec<i32>>) -> Self {
            let mut lists = lists.into_iter().map(Vec::into_iter);
            let now = lists.next().expect("prvi niz");
            let after = lists.next().expect("drugi niz");
            let mut iterator = ZigzagIterator { now, after };
            if iterator.now.len() == 0 {
                std::mem::swap(&mut iterator.now, &mut iterator.after);
            }
            iterator
        }

        pub fn next(&mut self) -> i32 {
            let value = self.now.next().expect("ima još brojeva");
            if self.after.len() > 0 {
                std::mem::swap(&mut self.now, &mut self.after);
            }
            value
        }

        pub fn has_next(&self) -> bool {
            self.now.len() > 0
        }
    }
}

/// Iteratori ostaju na svom mestu, pomera se samo broj onog ko je na redu.
mod ring_vec {
    use std::vec::IntoIter;

    pub struct ZigzagIterator {
        lists: Vec<IntoIter<i32>>,
        turn: usize,
    }

    impl ZigzagIterator {
        pub fn from_lists(lists: Vec<Vec<i32>>) -> Self {
            let lists = lists.into_iter().map(Vec::into_iter);
            let lists = lists.filter(|list| list.len() > 0).collect();
            ZigzagIterator { lists, turn: 0 }
        }

        pub fn next(&mut self) -> i32 {
            let list = &mut self.lists[self.turn];
            let value = list.next().expect("nema praznih");
            if list.len() > 0 {
                self.turn += 1;
            } else {
                // Ostali se pomere ulevo, pa je na ovom mestu već sledeći.
                self.lists.remove(self.turn);
            }
            if self.turn == self.lists.len() {
                self.turn = 0;
            }
            value
        }

        pub fn has_next(&self) -> bool {
            !self.lists.is_empty()
        }
    }
}

type Runner = fn(Vec<Vec<i32>>, &mut Vec<i32>);

macro_rules! runner {
    ($module:ident) => {{
        fn run(lists: Vec<Vec<i32>>, out: &mut Vec<i32>) {
            let mut iterator = $module::ZigzagIterator::from_lists(lists);
            while iterator.has_next() {
                out.push(iterator.next());
            }
        }
        (stringify!($module), run as Runner)
    }};
}

/// Medijana po jednom iteratoru, u nanosekundama.
fn measure(run: Runner, layout: &str, n: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) as usize % limit
    };
    let size = (50_000 / n).clamp(1, 500);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            let mut tries = 0;
            while spent < Duration::from_millis(4) && tries < 25 {
                tries += 1;
                // Veliki zahtev natera alokator da spoji sitne komade
                // oslobođene u prošlom krugu.
                drop(black_box(Vec::<u8>::with_capacity(100_000)));
                let inputs: Vec<Vec<Vec<i32>>> = (0..size)
                    .map(|_| {
                        let mut lengths = match layout {
                            "two" => {
                                let first = below(n + 1);
                                vec![first, n - first]
                            }
                            "many" => {
                                let (mut lengths, mut left) = (Vec::new(), n);
                                let side = n.isqrt();
                                while left > 0 {
                                    let length = (side / 2 + 1 + below(side)).min(left);
                                    lengths.push(length);
                                    left -= length;
                                }
                                lengths
                            }
                            _ => vec![1; n / 2],
                        };
                        if layout == "one_long" {
                            let at = below(lengths.len() + 1);
                            lengths.insert(at, n - n / 2);
                        }
                        lengths
                            .into_iter()
                            .map(|length| (0..length).map(|_| below(1_000) as i32).collect())
                            .collect()
                    })
                    .collect();
                let mut out = Vec::with_capacity(size * n);
                let start = Instant::now();
                for lists in inputs {
                    run(black_box(lists), &mut out);
                }
                spent += start.elapsed();
                calls += size;
                black_box(out);
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let solutions = [
        runner!(all_first),
        runner!(cursor),
        runner!(queue),
        runner!(rounds),
        runner!(ring_vec),
        runner!(swap_two),
    ];
    let mut sections = Vec::new();
    for layout in ["two", "many", "one_long"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, run) in solutions {
                if name == "swap_two" && layout != "two" {
                    continue;
                }
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(run, layout, n));
                println!("{layout:<8} n={n:>6}  {name:<10} {ns:>13.1} ns");
                fields.push(format!("\"{name}\": {ns:.1}"));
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
