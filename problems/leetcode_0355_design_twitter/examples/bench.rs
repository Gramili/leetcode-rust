//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0355_design_twitter --example bench`
//!
//! n je broj praćenih po korisniku; mreža ima 500 korisnika, i svako prati
//! n narednih u krug, pa svako ima i n pratilaca. Pre merenja je već
//! napisano 5.000 objava. Upisuje se vreme po pozivu, u mešavini:
//! - `read`: devet pregleda na jednu objavu;
//! - `write`: jedan pregled na devet objava;
//! - `mixed`: objava, pregled, praćenje i otkazivanje podjednako često;
//! - `quiet`: samo pregledi, a praćeni su davno prestali da pišu, pa su
//!   poslednjih 4.000 objava napisali drugi.
//!
//! Prolaz je mali deo od 30.000 poziva, da se odnos objava ne promeni.

use leetcode_0355_design_twitter::{Op, collect_sort, global_log, heap_merge, ready_feeds};
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [i32; 6] = [1, 3, 10, 30, 100, 300];
const USERS: i32 = 500;
const CALLS: usize = 2_000;
const ROUNDS: usize = 5;

type Measure = fn(&str, i32) -> f64;

struct Random(u64);

impl Random {
    fn below(&mut self, limit: i32) -> i32 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 20) % limit as u64) as i32
    }
}

/// Medijana po jednom pozivu, u nanosekundama.
macro_rules! measure {
    ($module:ident) => {{
        fn measure(layout: &str, followed: i32) -> f64 {
            let mut random = Random(0x2545_F491_4F6C_DD1D);
            let mut samples: Vec<f64> = (0..ROUNDS)
                .map(|_| {
                    let (mut spent, mut total) = (Duration::ZERO, 0);
                    while spent < Duration::from_millis(4) {
                        let mut twitter = $module::Twitter::new();
                        for user in 0..USERS {
                            for step in 1..=followed {
                                twitter.follow(1 + user, 1 + (user + step) % USERS);
                            }
                        }
                        for tweet in 0..5_000 {
                            // U `quiet` posle prvih 1.000 pišu samo korisnici
                            // 401-500, a pregled traže oni koji ih ne prate.
                            let late = layout == "quiet" && tweet >= 1_000;
                            let author = if late {
                                401 + random.below(100)
                            } else {
                                1 + random.below(USERS)
                            };
                            twitter.post_tweet(author, tweet);
                        }
                        let calls: Vec<Op> = (0..CALLS as i32)
                            .map(|i| {
                                let limit = if layout == "quiet" { 100 } else { USERS };
                                let user = 1 + random.below(limit);
                                let other = 1 + (user + random.below(followed)) % USERS;
                                let post = Op::Post(user, 5_000 + i);
                                match (layout, random.below(20)) {
                                    ("read", 0..=1) | ("write", 2..=19) | ("mixed", 0..=4) => post,
                                    ("mixed", 5..=9) => Op::Follow(user, other),
                                    ("mixed", 10..=14) => Op::Unfollow(user, other),
                                    _ => Op::Feed(user),
                                }
                            })
                            .collect();
                        let start = Instant::now();
                        for &call in &calls {
                            match call {
                                Op::Post(user, tweet) => twitter.post_tweet(user, tweet),
                                Op::Follow(a, b) => twitter.follow(a, b),
                                Op::Unfollow(a, b) => twitter.unfollow(a, b),
                                Op::Feed(user) => {
                                    black_box(twitter.get_news_feed(user));
                                }
                            }
                        }
                        spent += start.elapsed();
                        total += CALLS;
                    }
                    spent.as_nanos() as f64 / total as f64
                })
                .collect();
            samples.sort_by(f64::total_cmp);
            samples[ROUNDS / 2]
        }
        (stringify!($module), measure as Measure)
    }};
}

fn main() {
    let solutions = [
        measure!(collect_sort),
        measure!(global_log),
        measure!(heap_merge),
        measure!(ready_feeds),
    ];
    let mut sections = Vec::new();
    for layout in ["read", "write", "mixed", "quiet"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, measure) in solutions {
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(layout, n));
                println!("{layout:<5} n={n:>4}  {name:<12} {ns:>10.1} ns po pozivu");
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
