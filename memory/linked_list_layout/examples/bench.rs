//! Obilazak iste količine brojeva u četiri rasporeda, i kao dodatne kolone:
//! - `middle_list`, `middle_vec`: jedan broj u sredinu, pa isti napolje;
//! - `append_list`, `append_vec`: jedno od 100 spajanja u n brojeva;
//!
//! `cargo run --release -p mem_linked_list_layout --example bench`

use leetcode_types::bench::in_fresh_process;
use std::collections::LinkedList;
use std::hint::black_box;
use std::time::{Duration, Instant};

const ROUNDS: usize = 15;
/// Najkraće trajanje jednog kruga; sat se čita oko celog kruga.
const ROUND: Duration = Duration::from_millis(20);
/// Na koliko delova je podeljeno n brojeva koji se spajaju.
const PARTS: usize = 100;

fn median(mut samples: Vec<f64>) -> f64 {
    samples.sort_by(f64::total_cmp);
    samples[samples.len() / 2]
}

/// Medijana po pozivu, u nanosekundama.
fn measure(mut call: impl FnMut()) -> f64 {
    // Prvi prolaz se ne računa: podaci tada tek ulaze u keš.
    call();
    let mut calls = 1u32;
    let round = |_| {
        loop {
            let start = Instant::now();
            for _ in 0..calls {
                call();
            }
            let spent = start.elapsed();
            if spent >= ROUND {
                break spent.as_nanos() as f64 / f64::from(calls);
            }
            calls *= 2;
        }
    };
    median((0..ROUNDS).map(round).collect())
}

fn numbers(n: usize) -> impl Iterator<Item = i32> {
    (0..n as i32).map(|i| i % 100)
}

/// Isti obilazak kao u programu `in_order`.
fn walk_list(list: &LinkedList<i32>) -> i32 {
    let mut sum = 0;
    for x in list {
        sum += x;
    }
    sum
}

/// Isti obilazak kao u programu `contiguous`.
fn walk_vec(v: &[i32]) -> i32 {
    let mut sum = 0;
    for x in v {
        sum += x;
    }
    sum
}

/// Čvorovi traženi redom, a povezani nasumično: kao posle mnogo umetanja.
fn scattered(n: usize) -> LinkedList<i32> {
    let mut nodes: Vec<_> = numbers(n).map(|x| LinkedList::from([x])).collect();
    let mut seed = 0x2545_F491_4F6C_DD1D_u64;
    for i in (1..n).rev() {
        seed ^= seed << 13;
        seed ^= seed >> 7;
        seed ^= seed << 17;
        nodes.swap(i, (seed >> 20) as usize % (i + 1));
    }
    let mut list = LinkedList::new();
    // `append` ne pomera čvor, pa raspored u memoriji ostaje.
    nodes.iter_mut().for_each(|node| list.append(node));
    list
}

/// Dve liste punjene naizmenično, pa spojene, kao u programu `joined`.
fn joined(n: usize) -> LinkedList<i32> {
    let (mut even, mut odd) = (LinkedList::new(), LinkedList::new());
    for x in numbers(n) {
        let list = if x % 2 == 0 { &mut even } else { &mut odd };
        list.push_back(x);
    }
    even.append(&mut odd);
    even
}

/// Jedno spajanje, u nanosekundama. Delovi se prave van merenja.
fn joining<T: FromIterator<i32> + Default>(n: usize, append: fn(&mut T, &mut T)) -> f64 {
    // Toliko grupa da krug ima bar pola miliona brojeva.
    let groups = (500_000 / n).max(1);
    let round = |_| {
        let part = || numbers(n / PARTS).collect::<T>();
        let mut all: Vec<Vec<T>> = (0..groups)
            .map(|_| (0..PARTS).map(|_| part()).collect())
            .collect();
        let mut done: Vec<T> = (0..groups).map(|_| T::default()).collect();
        let start = Instant::now();
        for (whole, parts) in done.iter_mut().zip(&mut all) {
            for part in parts {
                append(whole, black_box(part));
            }
        }
        let spent = start.elapsed();
        black_box(done);
        spent.as_nanos() as f64 / (groups * PARTS) as f64
    };
    median((0..ROUNDS).map(round).collect())
}

fn walking(list: LinkedList<i32>) -> f64 {
    measure(|| {
        black_box(walk_list(black_box(&list)));
    })
}

/// Broj u sredinu, pa isti napolje, da dužina ostane n.
fn middle_list(n: usize) -> f64 {
    let mut list: LinkedList<i32> = numbers(n).collect();
    measure(|| {
        let mut rest = list.split_off(n / 2);
        list.push_back(black_box(0));
        list.append(&mut rest);
        let mut rest = list.split_off(n / 2 + 1);
        black_box(list.pop_back());
        list.append(&mut rest);
    })
}

fn middle_vec(n: usize) -> f64 {
    let mut v: Vec<i32> = numbers(n).collect();
    v.reserve(1);
    measure(|| {
        black_box(&mut v).insert(n / 2, black_box(0));
        black_box(black_box(&mut v).remove(n / 2));
    })
}

fn main() {
    let mut rows = Vec::new();
    for n in [100, 1_000, 10_000, 100_000, 1_000_000] {
        type Way = (&'static str, fn(usize) -> f64);
        let ways: [Way; 8] = [
            ("in_order", |n| walking(numbers(n).collect())),
            ("contiguous", |n| {
                let v: Vec<i32> = numbers(n).collect();
                measure(|| {
                    black_box(walk_vec(black_box(&v)));
                })
            }),
            ("middle", |n| walking(scattered(n))),
            ("joined", |n| walking(joined(n))),
            ("middle_list", middle_list),
            ("middle_vec", middle_vec),
            ("append_list", |n| joining(n, LinkedList::append)),
            ("append_vec", |n| joining(n, Vec::append)),
        ];
        let mut fields = vec![format!("\"n\": {n}")];
        for (name, way) in ways {
            // Svako merenje kreće od čiste memorije, u novom procesu.
            let ns = in_fresh_process(&format!("{name}-{n}"), || way(n));
            println!("n={n:>8}  {name:<12} {ns:>14.1}");
            fields.push(format!("\"{name}\": {ns:.1}"));
        }
        rows.push(format!("    {{{}}}", fields.join(", ")));
    }
    // Putanja se čita pri pokretanju, da ostane tačna i posle premeštanja.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let text = format!("{{\n  \"obilazak\": [\n{}\n  ]\n}}\n", rows.join(",\n"));
    std::fs::write(format!("{root}/bench.json"), text).expect("upis bench.json");
}
