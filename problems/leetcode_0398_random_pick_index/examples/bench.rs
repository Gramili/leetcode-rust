//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0398_random_pick_index --example bench`
//!
//! n je dužina niza; zadatak dozvoljava do 20.000. Traženi broj je u
//! svakom pozivu slučajan član niza.
//! - `rare`: jedan `pick`, a svi brojevi su različiti;
//! - `many`: jedan `pick`, a različitih brojeva ima deset, pa se svaki
//!   javlja oko n / 10 puta;
//! - `build_rare`, `build_many`: samo `new`, za te iste nizove;
//! - `session`: `new` i 10.000 poziva `pick` zajedno, različiti brojevi.
//!
//! `flat_map` nije rešenje sa stranice: ista mapa, ali svi spiskovi mesta
//! stoje u jednom nizu, pa nema zauzimanja memorije za svaki broj.

use leetcode_0398_random_pick_index::{count_then_scan, map_of_places, reservoir, sorted_places};
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [10, 100, 1_000, 10_000, 20_000];
const ROUNDS: usize = 11;

type Runner = fn(&str, usize) -> f64;

struct Random(u64);

impl Random {
    fn below(&mut self, n: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        (self.0 >> 20) as usize % n
    }
}

/// Različiti brojevi u slučajnom redosledu, ili deset vrednosti nasumice.
fn numbers(layout: &str, n: usize, random: &mut Random) -> Vec<i32> {
    if layout.ends_with("many") {
        return (0..n)
            .map(|_| random.below(10) as i32 * 1_000_003)
            .collect();
    }
    // Neparan činilac po modulu 2^32: sve vrednosti ostaju različite.
    let mut nums: Vec<i32> = (0..n as u32)
        .map(|i| i.wrapping_mul(0x9E37_79B1) as i32)
        .collect();
    for i in (1..n).rev() {
        nums.swap(i, random.below(i + 1));
    }
    nums
}

mod flat_map {
    use std::cell::Cell;
    use std::collections::HashMap;

    pub struct Solution {
        // Svaki različit broj ima svoj redni broj, po prvom pojavljivanju.
        groups: HashMap<i32, usize>,
        // Spisak grupe g je places[starts[g]..starts[g + 1]].
        starts: Vec<usize>,
        places: Vec<i32>,
        state: Cell<u64>,
    }

    impl Solution {
        pub fn with_seed(nums: Vec<i32>, seed: u64) -> Self {
            let mut groups = HashMap::new();
            // Grupa svakog mesta, i koliko koja grupa ima članova.
            let mut group_of = Vec::with_capacity(nums.len());
            let mut counts: Vec<usize> = Vec::new();
            for value in nums {
                let group = *groups.entry(value).or_insert(counts.len());
                if group == counts.len() {
                    counts.push(0);
                }
                counts[group] += 1;
                group_of.push(group);
            }

            // Spisak počinje tamo gde se prethodni završava.
            let mut starts = Vec::with_capacity(counts.len() + 1);
            let mut total = 0;
            starts.push(0);
            for count in counts {
                total += count;
                starts.push(total);
            }

            // Svako mesto ide na prvo slobodno u spisku svoje grupe.
            let mut free = starts.clone();
            let mut places = vec![0; total];
            for (i, group) in group_of.into_iter().enumerate() {
                places[free[group]] = i as i32;
                free[group] += 1;
            }
            Self {
                groups,
                starts,
                places,
                state: Cell::new(seed),
            }
        }

        pub fn pick(&self, target: i32) -> i32 {
            let group = self.groups[&target];
            let list = &self.places[self.starts[group]..self.starts[group + 1]];
            list[self.below(list.len())]
        }

        /// Slučajan broj od 0 do n - 1, svaki sa istom šansom.
        fn below(&self, n: usize) -> usize {
            let n = n as u64;
            loop {
                // SplitMix64: brojač sa stalnim korakom, pa tri mešanja.
                let mut z = self.state.get().wrapping_add(0x9E37_79B9_7F4A_7C15);
                self.state.set(z);
                z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
                z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
                z ^= z >> 31;
                // Gornja 64 bita proizvoda su već broj manji od n.
                let wide = z as u128 * n as u128;
                let low = wide as u64;
                // Višak koji ne može ravno da se podeli na n baca se ponovo.
                if low >= n || low >= n.wrapping_neg() % n {
                    return (wide >> 64) as usize;
                }
            }
        }
    }
}

macro_rules! runner {
    ($module:ident) => {{
        /// Medijana u nanosekundama.
        fn measure(layout: &str, n: usize) -> f64 {
            let mut random = Random(0x2545_F491_4F6C_DD1D);
            let nums = numbers(layout, n, &mut random);
            let targets: Vec<i32> = (0..4_096).map(|_| nums[random.below(n)]).collect();
            let kept = $module::Solution::with_seed(nums.clone(), 7);
            let picks = layout == "rare" || layout == "many";
            let mut samples: Vec<f64> = (0..ROUNDS)
                .map(|_| {
                    let (mut spent, mut calls, mut turns) = (Duration::ZERO, 0, 0);
                    // Pravljenje bez posla traje nanosekunde, a ulaz za
                    // njega mnogo duže, pa je broj krugova ograničen.
                    while spent < Duration::from_millis(3) && turns < 200 {
                        turns += 1;
                        if picks {
                            // Oko 100 µs po krugu i u najsporijem slučaju,
                            // a delovi spiska se smenjuju.
                            let many = (400_000 / n).clamp(64, 4_096);
                            let from = random.below(4_096 / many) * many;
                            let start = Instant::now();
                            for &target in &targets[from..from + many] {
                                black_box(kept.pick(black_box(target)));
                            }
                            spent += start.elapsed();
                            calls += many;
                            continue;
                        }
                        let whole = layout == "session";
                        let count = if whole { 1 } else { (20_000 / n).clamp(1, 500) };
                        // Isti brojevi svaki put, da traženi budu u nizu.
                        let lists = vec![nums.clone(); count];
                        let mut done = Vec::with_capacity(count);
                        let start = Instant::now();
                        for nums in lists {
                            let one = $module::Solution::with_seed(nums, 7);
                            if layout == "session" {
                                for &target in targets.iter().cycle().take(10_000) {
                                    black_box(one.pick(black_box(target)));
                                }
                            }
                            done.push(one);
                        }
                        spent += start.elapsed();
                        calls += done.len();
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
        runner!(reservoir),
        runner!(count_then_scan),
        runner!(sorted_places),
        runner!(map_of_places),
        runner!(flat_map),
    ];
    let mut sections = Vec::new();
    for layout in ["rare", "many", "build_rare", "build_many", "session"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, measure) in solutions {
                let ns = in_fresh_process(&format!("{layout}/{n}/{name}"), || measure(layout, n));
                println!("{layout:<10} n={n:>6}  {name:<16} {ns:>11.1} ns");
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
