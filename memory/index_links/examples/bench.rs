//! Jedno traženje nasumičnog ključa u stablu od n čvorova, u ns.
//! Isto stablo i isti ključevi u šest rasporeda. Dodatne kolone:
//! - `scattered`: `Box` čvorovi, a posle svakog je tražen i blok koji ostaje
//!   zauzet, pa su čvorovi na razmaku od 80 bajtova;
//! - `small_spread`: čvor od 12 bajtova, ali na istom tom razmaku.
//!
//! `cargo run --release -p mem_index_links --example bench`

use leetcode_types::bench::in_fresh_process;
use mem_index_links::{boxed, nonzero, small_index, wide_index};
use std::hint::black_box;
use std::time::{Duration, Instant};

const ROUNDS: usize = 15;
/// Najkraće trajanje jednog kruga; sat se čita oko celog kruga.
const ROUND: Duration = Duration::from_millis(20);

struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        (((self.0 >> 32) * limit as u64) >> 32) as usize
    }
}

/// Izmešani ključevi 0..n: red kojim se čvorovi dodaju.
fn shuffled(n: usize) -> Vec<u32> {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let mut keys: Vec<u32> = (0..n as u32).collect();
    for i in (1..n).rev() {
        keys.swap(i, random.below(i + 1));
    }
    keys
}

/// Medijana po traženju. Svako traženje dobija nov ključ, jer isti red
/// procesor nauči napamet.
///
/// `find` stiže kao adresa funkcije, da se svaki oblik prevede sam za sebe,
/// a ne svaki drugačije ugrađen u ovu petlju.
fn measure<T: ?Sized>(n: usize, tree: &T, find: fn(&T, u32) -> usize) -> f64 {
    let find = black_box(find);
    let find = |key| find(black_box(tree), key);
    let mut random = Random(0x9E37_79B9_7F4A_7C15);
    // Prva traženja se ne računaju: stablo tada tek ulazi u keš.
    for _ in 0..n {
        black_box(find(random.below(n) as u32));
    }
    let mut calls = 1024u32;
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            loop {
                let start = Instant::now();
                for _ in 0..calls {
                    black_box(find(random.below(n) as u32));
                }
                let spent = start.elapsed();
                if spent >= ROUND {
                    break spent.as_nanos() as f64 / f64::from(calls);
                }
                calls *= 2;
            }
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn vec_of<T>(n: usize, insert: fn(&mut Vec<T>, u32)) -> Vec<T> {
    let keys = shuffled(n);
    let mut tree = Vec::with_capacity(n);
    keys.iter().for_each(|&key| insert(&mut tree, key));
    tree
}

fn boxed(n: usize) -> f64 {
    let mut tree = None;
    let keys = shuffled(n);
    keys.iter().for_each(|&key| boxed::insert(&mut tree, key));
    drop(keys);
    measure(n, &tree, boxed::find)
}

fn scattered(n: usize) -> f64 {
    let (mut tree, mut others) = (None, Vec::with_capacity(n));
    let keys = shuffled(n);
    for &key in &keys {
        boxed::insert(&mut tree, key);
        others.push(Box::new([key; 10]));
    }
    drop(keys);
    let ns = measure(n, &tree, boxed::find);
    black_box(others);
    ns
}

fn wide_index(n: usize) -> f64 {
    let tree = vec_of(n, wide_index::insert);
    measure(n, &tree[..], wide_index::find)
}

fn small_index(n: usize) -> f64 {
    let tree = vec_of(n, small_index::insert);
    measure(n, &tree[..], small_index::find)
}

fn nonzero(n: usize) -> f64 {
    let tree = vec_of(n, nonzero::insert);
    measure(n, &tree[..], nonzero::find)
}

/// Mali čvor, pa 68 bajtova koje niko ne čita.
struct Spread {
    node: small_index::Node,
    _rest: [u32; 17],
}

/// Isti kod kao `small_index::find`, samo nad razmaknutim čvorovima.
fn find_spread(tree: &[Spread], key: u32) -> usize {
    let (mut at, mut steps) = (0, 0);
    while let Some(Spread { node, .. }) = tree.get(at as usize) {
        steps += 1;
        if node.key == key {
            break;
        }
        at = if key < node.key {
            node.left
        } else {
            node.right
        };
    }
    steps
}

fn small_spread(n: usize) -> f64 {
    let tree: Vec<Spread> = vec_of(n, small_index::insert)
        .into_iter()
        .map(|node| Spread {
            node,
            _rest: [0; 17],
        })
        .collect();
    measure(n, &tree[..], find_spread)
}

fn main() {
    let mut rows = Vec::new();
    for n in [256, 2_048, 16_384, 131_072, 524_288] {
        type Way = (&'static str, fn(usize) -> f64);
        let ways: [Way; 6] = [
            ("boxed", boxed),
            ("wide_index", wide_index),
            ("small_index", small_index),
            ("nonzero", nonzero),
            ("scattered", scattered),
            ("small_spread", small_spread),
        ];
        let mut fields = vec![format!("\"n\": {n}")];
        for (name, way) in ways {
            // Nov proces, da raspored čvorova ne zavisi od prethodnog.
            let ns = in_fresh_process(&format!("{name}-{n}"), || way(n));
            println!("n={n:>8}  {name:<13} {ns:>8.1}");
            fields.push(format!("\"{name}\": {ns:.1}"));
        }
        rows.push(format!("    {{{}}}", fields.join(", ")));
    }
    // Putanja se čita pri pokretanju, da ostane tačna i posle premeštanja.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let text = format!("{{\n  \"stablo\": [\n{}\n  ]\n}}\n", rows.join(",\n"));
    std::fs::write(format!("{root}/bench.json"), text).expect("upis bench.json");
}
