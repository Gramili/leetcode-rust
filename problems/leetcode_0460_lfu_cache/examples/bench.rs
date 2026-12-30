//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0460_lfu_cache --example bench`
//!
//! n je kapacitet keša. Svaki krug pravi nov keš i šalje mu 200.000 poziva
//! (najviše što zadatak dozvoljava), a upisuje se vreme po jednom pozivu.
//! - `mixed`: pola get, pola put, ključevi nasumice iz 0..2n;
//! - `skewed`: isto, ali su neki ključevi mnogo češći;
//! - `scan`: get pa put, redom po n + 1 ključeva u krug. Svaki get
//!   promaši, a svaki put u pun keš izbacuje;
//! - `hits`: ključevi iz 0..n, pa posle punjenja niko ne izlazi.
//!
//! `hash_lists` nije rešenje sa stranice: to je `count_lists` u kom su
//! krajevi lista u mapi broj -> lista, pa nema čuvara za prazne liste.

use leetcode_0460_lfu_cache::{Op, Runner, SOLUTIONS, runner};
use leetcode_types::bench::in_fresh_process;
use std::collections::HashMap;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 7] = [1, 3, 10, 30, 100, 1_000, 10_000];
const CALLS: usize = 200_000;
const NONE: usize = usize::MAX;

struct Entry {
    key: i32,
    value: i32,
    count: u32,
    prev: usize,
    next: usize,
}

/// Liste po broju u mapi; prazna lista se briše iz nje.
struct HashLists {
    map: HashMap<i32, usize>,
    entries: Vec<Entry>,
    // Broj korišćenja -> (prvi, poslednji).
    lists: HashMap<u32, (usize, usize)>,
    min: u32,
    capacity: usize,
}

impl HashLists {
    fn new(capacity: i32) -> Self {
        let capacity = capacity as usize;
        HashLists {
            map: HashMap::with_capacity(capacity),
            entries: Vec::with_capacity(capacity),
            lists: HashMap::new(),
            min: 1,
            capacity,
        }
    }

    fn get(&mut self, key: i32) -> i32 {
        let Some(&at) = self.map.get(&key) else {
            return -1;
        };
        self.touch(at);
        self.entries[at].value
    }

    fn put(&mut self, key: i32, value: i32) {
        if self.capacity == 0 {
            return;
        }
        if let Some(&at) = self.map.get(&key) {
            self.entries[at].value = value;
            self.touch(at);
            return;
        }
        let entry = Entry {
            key,
            value,
            count: 1,
            prev: NONE,
            next: NONE,
        };
        let at = if self.entries.len() < self.capacity {
            self.entries.push(entry);
            self.entries.len() - 1
        } else {
            let worst = self.lists[&self.min].0;
            self.unlink(worst);
            self.map.remove(&self.entries[worst].key);
            self.entries[worst] = entry;
            worst
        };
        self.map.insert(key, at);
        self.push_back(at);
        self.min = 1;
    }

    fn touch(&mut self, at: usize) {
        let count = self.entries[at].count;
        if self.unlink(at) && count == self.min {
            self.min += 1;
        }
        self.entries[at].count += 1;
        self.push_back(at);
    }

    /// Vraća da li je lista ostala prazna.
    fn unlink(&mut self, at: usize) -> bool {
        let Entry {
            count, prev, next, ..
        } = self.entries[at];
        if prev == NONE && next == NONE {
            self.lists.remove(&count);
            return true;
        }
        if prev != NONE && next != NONE {
            self.entries[prev].next = next;
            self.entries[next].prev = prev;
            return false;
        }
        let ends = self.lists.get_mut(&count).expect("lista postoji");
        if prev == NONE {
            ends.0 = next;
            self.entries[next].prev = NONE;
        } else {
            ends.1 = prev;
            self.entries[prev].next = NONE;
        }
        false
    }

    fn push_back(&mut self, at: usize) {
        let count = self.entries[at].count;
        let ends = self.lists.entry(count).or_insert((at, NONE));
        let last = std::mem::replace(&mut ends.1, at);
        self.entries[at].prev = last;
        self.entries[at].next = NONE;
        if last != NONE {
            self.entries[last].next = at;
        }
    }
}

const EXTRA: (&str, Runner) = ("hash_lists", runner!(HashLists));

/// Dodatni oblik mora da daje isto što i rešenja sa stranice.
fn check_extra() {
    for layout in ["mixed", "skewed", "scan", "hits"] {
        for n in [0, 1, 2, 5, 40] {
            let list = &calls(layout, n.max(1), n as u64 + 7)[..5_000];
            assert_eq!(EXTRA.1(n as i32, list), SOLUTIONS[0].1(n as i32, list));
        }
    }
}

fn calls(layout: &str, n: usize, seed: u64) -> Vec<Op> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64 ^ seed.wrapping_mul(0x9E37_79B9_7F4A_7C15);
    let mut below = move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) as usize % limit
    };
    if layout == "scan" {
        // Od slučajnog mesta u krugu, da ni ovaj ulaz ne bude uvek isti.
        let first = below(n + 1);
        return (0..CALLS / 2)
            .flat_map(|i| {
                let key = ((first + i) % (n + 1)) as i32;
                [Op::Get(key), Op::Put(key, i as i32)]
            })
            .collect();
    }
    (0..CALLS)
        .map(|_| {
            let key = match layout {
                "mixed" => below(2 * n),
                // Dvaput slučajno skraćen spisak: početni su mnogo češći.
                "skewed" => {
                    let limit = 1 + below(4 * n);
                    let limit = 1 + below(limit);
                    below(limit)
                }
                _ => below(n),
            } as i32;
            if below(2) == 0 {
                Op::Get(key)
            } else {
                Op::Put(key, below(1_000_000) as i32)
            }
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Svaki krug ima drugačije pozive.
/// Najsporije merenje traje sekundama po krugu, pa se staje posle dve.
fn measure(run: Runner, layout: &str, n: usize) -> f64 {
    let mut samples = Vec::new();
    let mut total = Duration::ZERO;
    let enough = Duration::from_millis(120);
    let limit = Duration::from_secs(2);
    while total < limit && (samples.len() < 5 || (samples.len() < 15 && total < enough)) {
        let list = calls(layout, n, samples.len() as u64 + 1);
        let start = Instant::now();
        let answers = run(black_box(n as i32), black_box(&list));
        let spent = start.elapsed();
        drop(black_box(answers));
        total += spent;
        samples.push(spent.as_nanos() as f64 / CALLS as f64);
    }
    samples.sort_by(f64::total_cmp);
    samples[samples.len() / 2]
}

fn main() {
    check_extra();
    let mut sections = Vec::new();
    for layout in ["mixed", "skewed", "scan", "hits"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, run) in SOLUTIONS.into_iter().chain([EXTRA]) {
                let id = format!("{layout}-{n}-{name}");
                let ns = in_fresh_process(&id, || measure(run, layout, n));
                println!("{layout:<7} n={n:>6}  {name:<12} {ns:>9.1} ns/pozivu");
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju, ne pri prevođenju.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
