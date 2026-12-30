//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0382_linked_list_random_node --example bench`
//!
//! n je broj čvorova. Pravljenje liste i njeno oslobađanje se ne mere.
//! - `draw`: jedno izvlačenje, čvorovi su u memoriji jedan iza drugog;
//! - `scattered`: jedno izvlačenje, čvorovi su razbacani po memoriji;
//! - `once`: `new` i samo jedno izvlačenje, zajedno.

use leetcode_0382_linked_list_random_node::{copy_to_vec, count_then_walk, reservoir};
use leetcode_types::ListNode;
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::mem::forget;
use std::time::{Duration, Instant};

const SIZES: [usize; 4] = [10, 100, 1_000, 10_000];
const ROUNDS: usize = 11;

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

/// Lista od n čvorova; kad je `scattered`, vezuju se slučajnim redom, pa
/// susedi u listi nisu susedi u memoriji.
fn list(n: usize, scattered: bool, random: &mut Random) -> Option<Box<ListNode>> {
    let mut nodes: Vec<Box<ListNode>> = (0..n).map(|i| Box::new(ListNode::new(i as i32))).collect();
    if scattered {
        for i in (1..n).rev() {
            nodes.swap(i, random.next() % (i + 1));
        }
    }
    let mut head = None;
    for mut node in nodes.into_iter().rev() {
        node.next = head;
        head = Some(node);
    }
    head
}

macro_rules! runner {
    ($module:ident) => {{
        /// Medijana u nanosekundama.
        fn measure(layout: &str, n: usize) -> f64 {
            let mut random = Random(0x2545_F491_4F6C_DD1D);
            let kept = $module::Solution::with_seed(list(n, layout == "scattered", &mut random), 7);
            // Sat se čita tek posle bar 100 µs rada, jer i samo čitanje
            // košta oko mikrosekunde.
            let mut batch = 1;
            loop {
                let start = Instant::now();
                for _ in 0..batch {
                    black_box(kept.get_random());
                }
                if start.elapsed() > Duration::from_micros(100) {
                    break;
                }
                batch *= 2;
            }
            let mut samples: Vec<f64> = (0..ROUNDS)
                .map(|_| {
                    let (mut spent, mut calls) = (Duration::ZERO, 0);
                    while spent < Duration::from_millis(5) {
                        if layout != "once" {
                            let start = Instant::now();
                            for _ in 0..batch {
                                black_box(kept.get_random());
                            }
                            spent += start.elapsed();
                            calls += batch;
                            continue;
                        }
                        // Veliki zahtev spoji komade iz prošlog kruga.
                        drop(black_box(Vec::<u8>::with_capacity(100_000)));
                        let lists: Vec<_> = (0..(100_000 / n).clamp(5, 200))
                            .map(|_| list(n, false, &mut random))
                            .collect();
                        let mut done = Vec::with_capacity(lists.len());
                        let start = Instant::now();
                        for (seed, head) in lists.into_iter().enumerate() {
                            let one = $module::Solution::with_seed(head, seed as u64);
                            black_box(one.get_random());
                            done.push(one);
                        }
                        spent += start.elapsed();
                        calls += done.len();
                    }
                    spent.as_nanos() as f64 / calls as f64
                })
                .collect();
            // Proces se odmah gasi, pa lista ne mora da se oslobodi.
            forget(kept);
            samples.sort_by(f64::total_cmp);
            samples[ROUNDS / 2]
        }
        (stringify!($module), measure as Runner)
    }};
}

fn main() {
    let solutions = [
        runner!(copy_to_vec),
        runner!(count_then_walk),
        runner!(reservoir),
    ];
    let mut sections = Vec::new();
    for layout in ["draw", "scattered", "once"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, measure) in solutions {
                let ns = in_fresh_process(&format!("{layout}/{n}/{name}"), || measure(layout, n));
                println!("{layout:<9} n={n:>6}  {name:<16} {ns:>10.1} ns");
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
