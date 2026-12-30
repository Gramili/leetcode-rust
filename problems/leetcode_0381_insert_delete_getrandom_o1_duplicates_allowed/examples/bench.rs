//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0381_insert_delete_getrandom_o1_duplicates_allowed --example bench`
//!
//! n je broj članova, a vreme je po pozivu.
//! - `distinct`: skoro svi članovi su različiti; u krug izbaci slučajnog,
//!   dodaj jednog, izvuci jednog;
//! - `repeated`: isto to, ali ima samo deset različitih brojeva;
//! - `drain`: prvo jedan broj n/2 puta, pa drugi n/2 puta, pa se prvi
//!   izbaci n/2 puta.
//!
//! `quick_hash` nije rešenje sa stranice: to je izabrano rešenje, ali sa
//! kratkom heš funkcijom umesto podrazumevane.

use leetcode_0381_insert_delete_getrandom_o1_duplicates_allowed::{
    back_links, counts, list_only, sets_of_places,
};
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [10, 100, 1_000, 10_000, 100_000];
const ROUNDS: usize = 9;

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

    pub struct RandomizedCollection {
        values: Vec<(i32, usize)>,
        places: HashMap<i32, Vec<usize>, BuildHasherDefault<Mix>>,
        state: u64,
    }

    impl RandomizedCollection {
        pub fn with_seed(seed: u64) -> Self {
            Self {
                values: Vec::new(),
                places: HashMap::default(),
                state: seed,
            }
        }

        pub fn insert(&mut self, val: i32) -> bool {
            let spots = self.places.entry(val).or_default();
            spots.push(self.values.len());
            self.values.push((val, spots.len() - 1));
            spots.len() == 1
        }

        pub fn remove(&mut self, val: i32) -> bool {
            let Entry::Occupied(mut spots) = self.places.entry(val) else {
                return false;
            };
            let hole = spots.get_mut().pop().expect("prazan se ne čuva");
            if spots.get().is_empty() {
                spots.remove();
            }
            self.values.swap_remove(hole);
            if let Some(&(moved, slot)) = self.values.get(hole) {
                self.places.get_mut(&moved).expect("još je u nizu")[slot] = hole;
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
                    return self.values[(wide >> 64) as usize].0;
                }
            }
        }
    }
}

type Runner = fn(&str, usize) -> f64;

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
            let mut samples: Vec<f64> = if layout == "drain" {
                (0..ROUNDS)
                    .map(|_| {
                        let (mut spent, mut calls) = (Duration::ZERO, 0);
                        // Kratki krugovi se mere više njih odjednom, jer i samo
                        // čitanje sata košta oko mikrosekunde.
                        let rounds = 1 + 5_000 / n;
                        while spent < Duration::from_millis(5) {
                            let start = Instant::now();
                            for seed in 0..rounds {
                                let mut all = $module::RandomizedCollection::with_seed(seed as u64);
                                for i in 0..n {
                                    black_box(all.insert(black_box(if i < n / 2 { 5 } else { 8 })));
                                }
                                for _ in 0..n / 2 {
                                    black_box(all.remove(black_box(5)));
                                }
                            }
                            spent += start.elapsed();
                            calls += rounds * (n + n / 2);
                        }
                        spent.as_nanos() as f64 / calls as f64
                    })
                    .collect()
            } else {
                let mut random = Random(0x2545_F491_4F6C_DD1D);
                let mut all = $module::RandomizedCollection::with_seed(7);
                let kinds = if layout == "repeated" { 10 } else { usize::MAX };
                // Koji su članovi unutra, po rednom broju vrednosti.
                let mut inside: Vec<usize> = (0..n).map(|i| i % kinds).collect();
                for &i in &inside {
                    all.insert(value(i));
                }
                let mut fresh = n;
                // Izbor onoga ko se briše i novih vrednosti je van merenja.
                let batch = if n >= 10_000 { 300 } else { 3_000 };
                (0..ROUNDS)
                    .map(|_| {
                        let (mut spent, mut calls) = (Duration::ZERO, 0);
                        while spent < Duration::from_millis(8) {
                            let steps: Vec<(i32, i32)> = (0..batch)
                                .map(|_| {
                                    fresh += 1;
                                    let new = if kinds == 10 {
                                        random.next() % kinds
                                    } else {
                                        fresh
                                    };
                                    let at = random.next() % n;
                                    let gone = std::mem::replace(&mut inside[at], new);
                                    (value(gone), value(new))
                                })
                                .collect();
                            let start = Instant::now();
                            for &(gone, new) in &steps {
                                black_box(all.remove(gone));
                                black_box(all.insert(new));
                                black_box(all.get_random());
                            }
                            spent += start.elapsed();
                            calls += 3 * batch;
                        }
                        spent.as_nanos() as f64 / calls as f64
                    })
                    .collect()
            };
            samples.sort_by(f64::total_cmp);
            samples[ROUNDS / 2]
        }
        (stringify!($module), measure as Runner)
    }};
}

fn main() {
    let solutions = [
        runner!(list_only),
        runner!(counts),
        runner!(sets_of_places),
        runner!(back_links),
        runner!(quick_hash),
    ];
    let mut sections = Vec::new();
    for layout in ["distinct", "repeated", "drain"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, measure) in solutions {
                let ns = in_fresh_process(&format!("{layout}/{n}/{name}"), || measure(layout, n));
                println!("{layout:<8} n={n:>6}  {name:<14} {ns:>10.1} ns po pozivu");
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
