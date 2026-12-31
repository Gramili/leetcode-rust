//! Meri uređen niz, prosto dizanje, splay i `BTreeSet`, i upisuje
//! `bench.json`. `cargo run --release -p ds_splay_tree --example bench`
//!
//! Vreme je uvek po jednoj operaciji. Prva četiri rasporeda su samo pretrage
//! ključeva koji postoje, u skupu koji se ne menja:
//! - `cipf`: r-ti najčešći ključ se traži r puta ređe od prvog;
//! - `sesija`: traži se jedan od deset ključeva, a posle svakih 100 pretraga
//!   jedan od njih se zameni drugim;
//! - `ravnomerno`: svaki ključ je podjednako verovatan;
//! - `redom`: od najmanjeg do najvećeg, pa ispočetka;
//! - `smena`: jedan ključ izlazi, drugi ulazi, oba nasumična.

use ds_splay_tree::{SearchSet, move_to_root::MoveToRoot, sorted::Sorted, splay_tree::SplayTree};
use leetcode_types::bench::in_fresh_process;
use std::collections::BTreeSet;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [100, 1_000, 10_000, 100_000, 1_000_000];
const LAYOUTS: [&str; 5] = ["cipf", "sesija", "ravnomerno", "redom", "smena"];
const ROUNDS: usize = 9;
/// Najkraće trajanje jednog kruga.
const ROUND: Duration = Duration::from_millis(8);
/// Posle toliko merenja jedne vrednosti se ne počinje nov krug.
const ENOUGH: Duration = Duration::from_millis(700);
/// Toliko različitih pretraga, da procesor ne nauči put napamet.
const QUERIES: usize = 200_000;

struct Random(u64);

impl Random {
    fn next(&mut self) -> u64 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        self.0 >> 16
    }
    fn below(&mut self, n: usize) -> usize {
        (self.next() % n as u64) as usize
    }
}

fn shuffled(n: usize, random: &mut Random) -> Vec<i32> {
    let mut keys: Vec<i32> = (0..n as i32).collect();
    for i in (1..n).rev() {
        keys.swap(i, random.below(i + 1));
    }
    keys
}

fn queries(layout: &str, n: usize, random: &mut Random) -> Vec<i32> {
    match layout {
        "cipf" => {
            // Koji je ključ čest, ne zavisi od njegove veličine.
            let by_rank = shuffled(n, random);
            let mut sums = Vec::with_capacity(n);
            let mut total = 0.0;
            for rank in 1..=n {
                total += 1.0 / rank as f64;
                sums.push(total);
            }
            let mut pick = || {
                let point = random.next() as f64 / (1_u64 << 48) as f64 * total;
                by_rank[sums.partition_point(|&sum| sum < point).min(n - 1)]
            };
            (0..QUERIES).map(|_| pick()).collect()
        }
        "sesija" => {
            let mut hot: Vec<i32> = (0..10).map(|_| random.below(n) as i32).collect();
            let mut list = Vec::with_capacity(QUERIES);
            for i in 0..QUERIES {
                if i % 100 == 99 {
                    hot[random.below(10)] = random.below(n) as i32;
                }
                list.push(hot[random.below(10)]);
            }
            list
        }
        "redom" => (0..n as i32).collect(),
        _ => (0..QUERIES).map(|_| random.below(n) as i32).collect(),
    }
}

/// Medijana po operaciji; `round` uradi jedan komad i vrati broj operacija.
fn measure(mut round: impl FnMut() -> usize) -> f64 {
    let (mut samples, mut total) = (Vec::new(), Duration::ZERO);
    while samples.len() < ROUNDS && total < ENOUGH {
        let (mut calls, start) = (0, Instant::now());
        while start.elapsed() < ROUND {
            calls += round();
        }
        total += start.elapsed();
        samples.push(start.elapsed().as_nanos() as f64 / calls as f64);
    }
    samples.sort_by(f64::total_cmp);
    samples[samples.len() / 2]
}

/// `in_order`: uređen niz se puni uzlazno, jer je isti kako god se napravi,
/// a nasumično bi na milion ključeva trajalo predugo.
fn run<S: SearchSet>(layout: &str, n: usize, in_order: bool) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    // U `smena` je u skupu svaki drugi ključ iz spiska.
    let ring = shuffled(2 * n, &mut random);
    let mut first = match layout {
        "smena" => ring[..n].to_vec(),
        _ => shuffled(n, &mut random),
    };
    if in_order {
        first.sort_unstable();
    }
    let mut set = S::default();
    for &key in &first {
        set.insert(key);
    }
    if layout == "smena" {
        let mut at = 0;
        return measure(|| {
            for _ in 0..50 {
                black_box(set.remove(ring[at]));
                black_box(set.insert(ring[(at + n) % (2 * n)]));
                at = (at + 1) % (2 * n);
            }
            100
        });
    }
    let list = queries(layout, n, &mut random);
    // Jedan ceo krug pre merenja, da se oblik stabla ustali.
    for &key in &list {
        black_box(set.contains(key));
    }
    // Ceo krug redom: prosto dizanje je na početku kruga najsporije.
    let piece = if layout == "redom" { n } else { 100 };
    let mut from = 0;
    measure(|| {
        let part = &list[from..from + piece];
        let found = part.iter().filter(|&&key| set.contains(key)).count();
        assert_eq!(black_box(found), piece);
        from = (from + piece) % list.len();
        piece
    })
}

type Run = fn(&str, usize, bool) -> f64;

fn main() {
    const ALL: usize = usize::MAX;
    // Ime, merenje, da li se puni uzlazno, i dokle se koji raspored meri.
    let sets: [(&str, Run, bool, [usize; 5]); 4] = [
        ("sorted", run::<Sorted>, true, [ALL; 5]),
        (
            "move_to_root",
            run::<MoveToRoot>,
            false,
            [ALL, ALL, ALL, 10_000, ALL],
        ),
        ("splay_tree", run::<SplayTree>, false, [ALL; 5]),
        ("std", run::<BTreeSet<i32>>, false, [ALL; 5]),
    ];
    let mut sections = Vec::new();
    for (which, layout) in LAYOUTS.iter().enumerate() {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, run, in_order, limits) in &sets {
                if n > limits[which] {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                // Svaki skup kreće od čiste memorije.
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || run(layout, n, *in_order));
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            eprintln!("{layout}: {}", fields.join(", "));
            rows.push(format!("    {{ {} }}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju, da ostane tačna i posle premeštanja.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let json = format!("{{\n{}\n}}\n", sections.join(",\n"));
    std::fs::write(format!("{root}/bench.json"), json).expect("bench.json");
}
