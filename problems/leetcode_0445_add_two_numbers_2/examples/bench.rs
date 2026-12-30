//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0445_add_two_numbers_2 --example bench`
//!
//! n je broj cifara dužeg broja. Zadatak dozvoljava do 100; 1.000 pokazuje
//! kuda raste. Rasporedi ulaza:
//! - `random`: dva broja od n nasumičnih cifara, čvorovi redom u memoriji;
//! - `scattered`: isto, a čvorovi su povezani nasumičnim redom;
//! - `short`: drugi broj ima samo jednu cifru;
//! - `nines`: svi zbirovi su 9, a poslednji 10, pa prenos prođe kroz ceo
//!   broj. Najgore za `look_ahead`, jer sve prelazi dvaput.

use leetcode_0445_add_two_numbers_2::{List, SOLUTIONS, Solver};
use leetcode_types::ListNode;
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 4] = [10, 30, 100, 1_000];
const ROUNDS: usize = 15;

/// Niz nasumičnih brojeva; isto seme daje iste ulaze svim rešenjima.
struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 20) % limit as u64) as usize
    }
}

fn list(digits: &[i32], scatter: bool, random: &mut Random) -> List {
    let mut nodes: Vec<Box<ListNode>> = digits
        .iter()
        .map(|&digit| Box::new(ListNode::new(digit)))
        .collect();
    if scatter {
        // Čvorovi menjaju mesta, a cifre ostaju redom.
        for i in (1..nodes.len()).rev() {
            nodes.swap(i, random.below(i + 1));
        }
        for (node, &digit) in nodes.iter_mut().zip(digits) {
            node.val = digit;
        }
    }
    let mut head = None;
    while let Some(mut node) = nodes.pop() {
        node.next = head;
        head = Some(node);
    }
    head
}

fn pair(layout: &str, n: usize, random: &mut Random) -> (List, List) {
    let mut number = |n: usize| -> Vec<i32> {
        let mut digits: Vec<i32> = (0..n).map(|_| random.below(10) as i32).collect();
        // Vodećih nula nema.
        digits[0] = digits[0].max(1);
        digits
    };
    let (mut a, mut b) = (number(n), number(n));
    match layout {
        "short" => b.truncate(1),
        "nines" => {
            for (x, y) in a.iter_mut().zip(&mut b) {
                *x = 1 + *x % 8;
                *y = 9 - *x;
            }
            // Poslednji par je 10, pa prenos prođe kroz ceo broj.
            b[n - 1] += 1;
        }
        _ => {}
    }
    let scatter = layout == "scattered";
    (list(&a, scatter, random), list(&b, scatter, random))
}

/// Medijana po pozivu, u nanosekundama. Pravljenje ulaza i oslobađanje
/// rezultata se ne mere; oslobađanje ulaza je deo rešenja.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let size = 256.min(1 + 20_000 / n);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(5) {
                // Veliki zahtev natera alokator da spoji komade oslobođene u
                // prošlom krugu, pa novi čvorovi opet budu jedan do drugog.
                drop(black_box(Vec::<u8>::with_capacity(100_000)));
                let batch: Vec<_> = (0..size).map(|_| pair(layout, n, &mut random)).collect();
                let mut results = Vec::with_capacity(size);
                let start = Instant::now();
                for (a, b) in batch {
                    results.push(solve(black_box(a), black_box(b)));
                }
                spent += start.elapsed();
                calls += size as u32;
                black_box(results);
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["random", "scattered", "short", "nines"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(solve, layout, n));
                println!("{layout:<9} n={n:>6}  {name:<15} {ns:>11.1} ns");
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
