//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0380_insert_delete_getrandom_o1 --example bench`
//!
//! n je broj članova skupa, a vreme je po pozivu.
//! - `mixed`: obriši slučajnog, dodaj novog, izvuci jednog, u krug;
//! - `draw`: samo izvlačenje;
//! - `shrunk`: samo izvlačenje, ali je skup pre toga imao 10.000 članova.
//!
//! `quick_hash` nije rešenje sa stranice: to je niz i mapa, ali sa kratkom
//! heš funkcijom umesto podrazumevane.

use leetcode_0380_insert_delete_getrandom_o1::{hash_set_only, list_and_places, list_only};
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [10, 100, 1_000, 10_000, 100_000];
const ROUNDS: usize = 11;

type Runner = fn(&str, usize) -> f64;

mod quick_hash {
    use std::collections::HashMap;
    use std::collections::hash_map::Entry;
    use std::hash::{BuildHasherDefault, Hasher};

    /// Jedno množenje, i gornja polovina pomešana sa donjom.
    #[derive(Default)]
    pub struct Mix(u64);

    impl Hasher for Mix {
        fn write(&mut self, _: &[u8]) {
            unreachable!("ključ je i32")
        }
        fn write_i32(&mut self, val: i32) {
            let wide = (val as u32 as u64).wrapping_mul(0x9E37_79B9_7F4A_7C15);
            self.0 = wide ^ (wide >> 32);
        }
        fn finish(&self) -> u64 {
            self.0
        }
    }

    pub struct RandomizedSet {
        values: Vec<i32>,
        place: HashMap<i32, usize, BuildHasherDefault<Mix>>,
        state: u64,
    }

    impl RandomizedSet {
        pub fn with_seed(seed: u64) -> Self {
            Self {
                values: Vec::new(),
                place: HashMap::default(),
                state: seed,
            }
        }

        pub fn insert(&mut self, val: i32) -> bool {
            let Entry::Vacant(spot) = self.place.entry(val) else {
                return false;
            };
            spot.insert(self.values.len());
            self.values.push(val);
            true
        }

        pub fn remove(&mut self, val: i32) -> bool {
            let Some(hole) = self.place.remove(&val) else {
                return false;
            };
            self.values.swap_remove(hole);
            if let Some(&moved) = self.values.get(hole) {
                self.place.insert(moved, hole);
            }
            true
        }

        pub fn get_random(&mut self) -> i32 {
            let n = self.values.len() as u64;
            loop {
                self.state = self.state.wrapping_add(0x9E37_79B9_7F4A_7C15);
                let mut z = self.state;
                z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
                z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
                z ^= z >> 31;
                let wide = z as u128 * n as u128;
                let low = wide as u64;
                if low >= n || low >= n.wrapping_neg() % n {
                    return self.values[(wide >> 64) as usize];
                }
            }
        }
    }
}

struct Random(u64);

impl Random {
    fn next(&mut self) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        (self.0 >> 20) as usize
    }
}

/// i-ta vrednost: sve su različite, a izgledaju slučajno (neparan množilac).
fn value(i: usize) -> i32 {
    (i as u32).wrapping_mul(0x9E37_79B1) as i32
}

macro_rules! runner {
    ($module:ident) => {{
        /// Medijana po jednom pozivu, u nanosekundama.
        fn measure(layout: &str, n: usize) -> f64 {
            let mut random = Random(0x2545_F491_4F6C_DD1D);
            let mut set = $module::RandomizedSet::with_seed(7);
            let start = if layout == "shrunk" { 10_000.max(n) } else { n };
            // Koji su članovi unutra, po rednom broju vrednosti.
            let mut inside: Vec<usize> = (0..start).collect();
            for &i in &inside {
                set.insert(value(i));
            }
            while inside.len() > n {
                let at = random.next() % inside.len();
                set.remove(value(inside.swap_remove(at)));
            }
            let mut fresh = start;
            // Izbor onoga ko se briše i novih vrednosti je van merenja.
            let batch = if n >= 10_000 { 300 } else { 3_000 };
            let mut samples: Vec<f64> = (0..ROUNDS)
                .map(|_| {
                    let (mut spent, mut calls) = (Duration::ZERO, 0);
                    while spent < Duration::from_millis(8) {
                        if layout != "mixed" {
                            let start = Instant::now();
                            for _ in 0..batch {
                                black_box(set.get_random());
                            }
                            spent += start.elapsed();
                            calls += batch;
                            continue;
                        }
                        let steps: Vec<(i32, i32)> = (0..batch)
                            .map(|_| {
                                let at = random.next() % n;
                                let gone = std::mem::replace(&mut inside[at], fresh);
                                fresh += 1;
                                (value(gone), value(fresh - 1))
                            })
                            .collect();
                        let start = Instant::now();
                        for &(gone, new) in &steps {
                            black_box(set.remove(gone));
                            black_box(set.insert(new));
                            black_box(set.get_random());
                        }
                        spent += start.elapsed();
                        calls += 3 * batch;
                    }
                    spent.as_nanos() as f64 / calls as f64
                })
                .collect();
            samples.sort_by(f64::total_cmp);
            samples[ROUNDS / 2]
        }
        (stringify!($module), measure as Runner)
    }};
}

fn main() {
    let solutions = [
        runner!(hash_set_only),
        runner!(list_only),
        runner!(list_and_places),
        runner!(quick_hash),
    ];
    let mut sections = Vec::new();
    for layout in ["mixed", "draw", "shrunk"] {
        let mut rows = Vec::new();
        for n in SIZES {
            if layout == "shrunk" && n > 10_000 {
                continue;
            }
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, measure) in solutions {
                let ns = in_fresh_process(&format!("{layout}/{n}/{name}"), || measure(layout, n));
                println!("{layout:<6} n={n:>6}  {name:<16} {ns:>10.1} ns po pozivu");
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
