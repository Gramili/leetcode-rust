//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0237_delete_node_in_a_linked_list --example bench`
//!
//! n je broj čvorova u listi, a briše se prvi: iza njega je najviše posla.
//! - `in_order`: čvorovi su u memoriji jedan do drugog, redom;
//! - `scattered`: isti čvorovi povezani nasumičnim redom.
//!
//! Treći deo, `value`, nije trka rešenja. Meri koliko košta preseljenje kad
//! je vrednost u čvoru velika (n je broj bajtova): `copy_next` seli sledeći
//! čvor, a `unlink` ima prethodnika i samo preusmeri strelicu.

use leetcode_0237_delete_node_in_a_linked_list::{SOLUTIONS, Solver};
use leetcode_types::ListNode;
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [10, 30, 100, 300, 1_000];
const ROUNDS: usize = 15;
/// Čvorova u jednom krugu, bez obzira na dužinu pojedine liste.
const NODES: usize = 20_000;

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

fn list(layout: &str, n: usize, random: &mut Random) -> Box<ListNode> {
    let mut nodes: Vec<_> = (0..n as i32).map(|i| Box::new(ListNode::new(i))).collect();
    if layout == "scattered" {
        for i in (1..n).rev() {
            nodes.swap(i, random.below(i + 1));
        }
    }
    let mut head = nodes.pop().unwrap();
    while let Some(mut node) = nodes.pop() {
        node.next = Some(head);
        head = node;
    }
    head
}

/// Medijana krugova; krug vraća utrošeno vreme i broj brisanja.
fn median(mut round: impl FnMut() -> (Duration, usize)) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(1) {
                // Veliki zahtev natera alokator da spoji sitne komade.
                drop(black_box(Vec::<u8>::with_capacity(100_000)));
                let (time, count) = round();
                spent += time;
                calls += count;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

/// Iz svake liste se briše desetina čvorova, uvek prvi. Jedno brisanje traje
/// nekoliko nanosekundi, pa ih između dva čitanja sata mora biti mnogo.
/// Pravljenje i oslobađanje listi se ne meri, oslobađanje obrisanog čvora da.
fn deletion(solve: Solver, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    median(|| {
        let mut lists: Vec<_> = (0..NODES / n)
            .map(|_| list(layout, n, &mut random))
            .collect();
        let start = Instant::now();
        for list in &mut lists {
            for _ in 0..n / 10 {
                solve(black_box(list));
            }
        }
        let spent = start.elapsed();
        (spent, black_box(lists).len() * (n / 10))
    })
}

/// Isti čvor, samo sa vrednošću od B bajtova.
struct Big<const B: usize> {
    val: [u8; B],
    next: Option<Box<Big<B>>>,
}

/// Meri jedan oblik brisanja; `true` je onaj sa prethodnikom.
type BigValue = fn(bool) -> f64;

fn big_value<const B: usize>(unlink: bool) -> f64 {
    let count = (4_000_000 / (B + 100)).min(5_000);
    median(|| {
        let mut lists: Vec<_> = (0..count)
            .map(|i| {
                (0..3).fold(None, |next, _| {
                    let val = [i as u8; B];
                    Some(Box::new(Big { val, next }))
                })
            })
            .collect();
        let start = Instant::now();
        for first in lists.iter_mut().flatten() {
            let mut next = first.next.take().unwrap();
            if unlink {
                // Prvi je prethodnik: dovoljna je njegova strelica.
                first.next = next.next.take();
            } else {
                **first = *next;
            }
        }
        let spent = start.elapsed();
        lists.iter().flatten().for_each(|node| {
            black_box(&node.val);
        });
        (spent, count)
    })
}

fn main() {
    let mut sections = Vec::new();
    let mut section = |layout: &str, rows: Vec<String>| {
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    };
    let one = |layout: &str, n: usize, name: &str, measure: &dyn Fn() -> f64| {
        let ns = in_fresh_process(&format!("{layout}/{n}/{name}"), measure);
        println!("{layout:<9} n={n:>5}  {name:<12} {ns:>9.2} ns");
        format!("\"{name}\": {ns:.2}")
    };
    for layout in ["in_order", "scattered"] {
        let row = |n: usize| {
            let fields =
                SOLUTIONS.map(|(name, solve)| one(layout, n, name, &|| deletion(solve, layout, n)));
            format!("    {{\"n\": {n}, {}}}", fields.join(", "))
        };
        section(layout, SIZES.map(row).to_vec());
    }
    let value: [(usize, BigValue); 4] = [
        (4, big_value::<4>),
        (64, big_value::<64>),
        (1_024, big_value::<1_024>),
        (16_384, big_value::<16_384>),
    ];
    let row = |(n, measure): (usize, BigValue)| {
        let copy = one("value", n, "copy_next", &|| measure(false));
        let unlink = one("value", n, "unlink", &|| measure(true));
        format!("    {{\"n\": {n}, {copy}, {unlink}}}")
    };
    section("value", value.map(row).to_vec());

    // Putanja se čita pri pokretanju: ona upisana pri prevođenju bi posle
    // premeštanja projekta vodila na staro mesto.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
