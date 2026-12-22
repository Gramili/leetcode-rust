//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0251_flatten_2d_vector --example bench`
//!
//! n je ukupan broj brojeva (zadatak dozvoljava do 100.000). Merenja:
//! - `all`: redovi dužine 1 do 500, uzmi sve;
//! - `short`: redovi dužine 0 do 4, uzmi sve (preko 10.000 brojeva je to
//!   više redova nego što zadatak dozvoljava);
//! - `first`: redovi kao u `all`, uzmi samo prvih pet, pa odbaci.
//!
//! Pre svakog next se zove has_next. Odbacivanje iteratora je u merenju,
//! jer je kod nekih rešenja oslobađanje redova raspoređeno po pozivima.
//!
//! `by_hand` nije rešenje sa stranice: to je `flatten` ispisan ručno, sa
//! iteratorom kroz otvoreni red i iteratorom kroz preostale redove.

use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [10, 100, 1_000, 10_000, 100_000];
const ROUNDS: usize = 15;

// Rešenja se ovde prevode ponovo, zajedno sa `by_hand`. Kad se zovu iz
// biblioteke, a dodatak je u ovom fajlu, isti kod se prevede drugačije.
#[path = "../src/flat_copy.rs"]
mod flat_copy;
#[path = "../src/flatten.rs"]
mod flatten;
#[path = "../src/two_indexes.rs"]
mod two_indexes;

/// Isto što radi `Flatten`, ispisano ručno: dva iteratora i petlja koja
/// preskače prazne redove.
mod by_hand {
    use std::vec::IntoIter;

    pub struct Vector2D {
        // Brojevi otvorenog reda koji još nisu vraćeni.
        row: IntoIter<i32>,
        // Redovi koji još nisu otvoreni.
        rows: IntoIter<Vec<i32>>,
    }

    impl Vector2D {
        pub fn new(vec: Vec<Vec<i32>>) -> Self {
            // Počinje se od praznog reda, kao da je neki upravo potrošen.
            let mut vector = Vector2D {
                row: Vec::new().into_iter(),
                rows: vec.into_iter(),
            };
            vector.open_row();
            vector
        }

        /// Dok u otvorenom redu nema ničega, otvori sledeći.
        fn open_row(&mut self) {
            while self.row.len() == 0 {
                match self.rows.next() {
                    // Stari red se ovde oslobađa: na njegovo mesto dolazi nov.
                    Some(row) => self.row = row.into_iter(),
                    // Nema više ni redova; row ostaje prazan, i to je kraj.
                    None => return,
                }
            }
        }

        #[allow(clippy::should_implement_trait)]
        pub fn next(&mut self) -> i32 {
            let value = self.row.next().expect("next samo kad ima još");
            // Ako je ovo bio poslednji u redu, sledeći se nalazi odmah.
            self.open_row();
            value
        }

        pub fn has_next(&self) -> bool {
            self.row.len() > 0
        }
    }
}

type Runner = fn(Vec<Vec<i32>>, usize, &mut Vec<i32>);

macro_rules! runner {
    ($module:ident) => {{
        fn run(rows: Vec<Vec<i32>>, limit: usize, out: &mut Vec<i32>) {
            let mut vector = $module::Vector2D::new(rows);
            for _ in 0..limit {
                if !vector.has_next() {
                    break;
                }
                out.push(vector.next());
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
    let limit = if layout == "first" { 5 } else { n };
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
                        let (mut rows, mut left) = (Vec::new(), n);
                        while left > 0 {
                            let length = match layout {
                                "short" => below(5),
                                _ => 1 + below(500),
                            };
                            let length = length.min(left);
                            left -= length;
                            rows.push((0..length).map(|_| below(1_001) as i32 - 500).collect());
                        }
                        rows
                    })
                    .collect();
                let mut out = Vec::with_capacity(size * limit);
                let start = Instant::now();
                for rows in inputs {
                    run(black_box(rows), limit, &mut out);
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
        runner!(flat_copy),
        runner!(two_indexes),
        runner!(flatten),
        runner!(by_hand),
    ];
    let mut sections = Vec::new();
    for layout in ["all", "short", "first"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, run) in solutions {
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(run, layout, n));
                println!("{layout:<6} n={n:>7}  {name:<14} {ns:>13.1} ns");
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
