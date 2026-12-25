//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0332_reconstruct_itinerary --example bench`
//!
//! n je broj karata, najviše 300. Karte su izmešane. Oblici:
//! - `hub`: svaki let sa JFK se odmah vraća, pa najmanja karta nikad ne greši;
//! - `random`: slučajan put preko n / 5 aerodroma (najmanje tri);
//! - `trap`: najmanja karta sa JFK vodi u deo odakle nema povratka, a u tom
//!   delu su sve same povratne karte.
//!
//! Još tri načina nisu rešenja sa stranice: `hash_map` je Hirholcerov
//! postupak sa mapom od aerodroma ka uređenom spisku odredišta, `recursive`
//! isto to sa rekurzijom, a `coded_backtracking` je isprobavanje koje, kao
//! izabrano, pre svega pretvori oznake u brojeve.

use leetcode_0332_reconstruct_itinerary::{SOLUTIONS, Solution};
use std::collections::HashMap;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [10, 20, 30, 100, 300];
const ROUNDS: usize = 15;

fn recursive(tickets: Vec<Vec<String>>) -> Vec<String> {
    fn visit<'a>(at: &'a str, to: &mut HashMap<&'a str, Vec<&'a str>>, route: &mut Vec<String>) {
        while let Some(next) = to.get_mut(at).and_then(Vec::pop) {
            visit(next, to, route);
        }
        route.push(at.to_string());
    }
    let mut to: HashMap<&str, Vec<&str>> = HashMap::new();
    for t in &tickets {
        to.entry(&t[0]).or_default().push(&t[1]);
    }
    for list in to.values_mut() {
        list.sort_unstable_by(|a, b| b.cmp(a));
    }
    let mut route = Vec::with_capacity(tickets.len() + 1);
    visit("JFK", &mut to, &mut route);
    route.reverse();
    route
}

fn hash_map(tickets: Vec<Vec<String>>) -> Vec<String> {
    let mut flights: HashMap<&str, Vec<&str>> = HashMap::new();
    for t in &tickets {
        flights.entry(&t[0]).or_default().push(&t[1]);
    }
    for list in flights.values_mut() {
        list.sort_unstable_by(|a, b| b.cmp(a));
    }
    let mut path = vec!["JFK"];
    let mut route = Vec::with_capacity(tickets.len() + 1);
    while let Some(&at) = path.last() {
        match flights.get_mut(at).and_then(Vec::pop) {
            Some(to) => path.push(to),
            None => {
                path.pop();
                route.push(at.to_string());
            }
        }
    }
    route.reverse();
    route
}

fn coded_backtracking(tickets: Vec<Vec<String>>) -> Vec<String> {
    fn fly(tickets: &[(u32, u32)], used: &mut [bool], route: &mut Vec<u32>) -> bool {
        if route.len() > tickets.len() {
            return true;
        }
        let at = route[route.len() - 1];
        let start = tickets.partition_point(|t| t.0 < at);
        let mut failed = 0;
        for (i, &(from, to)) in tickets.iter().enumerate().skip(start) {
            if from != at {
                break;
            }
            if used[i] || to == failed {
                continue;
            }
            used[i] = true;
            route.push(to);
            if fly(tickets, used, route) {
                return true;
            }
            route.pop();
            used[i] = false;
            failed = to;
        }
        false
    }
    let number = |s: &str| s.bytes().fold(0, |n, b| n << 8 | u32::from(b));
    let mut sorted: Vec<(u32, u32)> = tickets
        .iter()
        .map(|t| (number(&t[0]), number(&t[1])))
        .collect();
    sorted.sort_unstable();
    let mut used = vec![false; sorted.len()];
    let mut route = Vec::with_capacity(sorted.len() + 1);
    route.push(number("JFK"));
    fly(&sorted, &mut used, &mut route);
    let name = |n: u32| {
        let [_, a, b, c] = n.to_be_bytes();
        String::from_iter([a, b, c].map(char::from))
    };
    route.into_iter().map(name).collect()
}

struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 20) % limit as u64) as usize
    }
}

/// Oznaka od tri slova; 677 je uzajamno prosto sa 26^3, pa su različite.
fn code(i: usize) -> String {
    let letter = |k: usize| char::from(b'A' + (k % 26) as u8);
    let k = i * 677;
    [letter(k / 676), letter(k / 26), letter(k)]
        .iter()
        .collect()
}

fn make(layout: &str, n: usize, random: &mut Random) -> Vec<Vec<String>> {
    let offset = random.below(5_000);
    let jfk = || "JFK".to_string();
    // JFK je 9 * 676 + 5 * 26 + 10; nijedna oznaka ispod ne sme da bude on
    let name = |i: usize| {
        let c = code(offset + i);
        if c == "JFK" { code(offset + 9_000) } else { c }
    };
    let mut pairs = Vec::new();
    match layout {
        "hub" => {
            for i in 0..n {
                let other = name(i / 2);
                pairs.push(if i % 2 == 0 {
                    (jfk(), other)
                } else {
                    (other, jfk())
                });
            }
        }
        "trap" => {
            pairs.push((jfk(), "AAA".to_string()));
            pairs.push((jfk(), "ZZZ".to_string()));
            pairs.push(("ZZZ".to_string(), jfk()));
            for i in 0..n - 3 {
                let (a, b) = ("AAA".to_string(), name(1 + i / 2));
                pairs.push(if i % 2 == 0 { (a, b) } else { (b, a) });
            }
        }
        _ => {
            let cities = (n / 5).max(3);
            let mut at = 0;
            let name = |i| if i == 0 { jfk() } else { name(i) };
            for _ in 0..n {
                let to = (at + 1 + random.below(cities - 1)) % cities;
                pairs.push((name(at), name(to)));
                at = to;
            }
        }
    }
    for i in (1..n).rev() {
        pairs.swap(i, random.below(i + 1));
    }
    pairs.into_iter().map(|(a, b)| vec![a, b]).collect()
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima druge karte.
fn measure(solve: Solution, layout: &str, n: usize, slow: bool) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    // spor poziv traje milisekunde, pa ih je u krugu dovoljno nekoliko
    let batch = if slow { 5 } else { 10_000 / n };
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(3) {
                let inputs: Vec<_> = (0..batch).map(|_| make(layout, n, &mut random)).collect();
                let start = Instant::now();
                for tickets in inputs {
                    black_box(solve(black_box(tickets)));
                    calls += 1;
                }
                spent += start.elapsed();
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let extra: [(&str, Solution); 3] = [
        ("hash_map", hash_map),
        ("recursive", recursive),
        ("coded_backtracking", coded_backtracking),
    ];
    // Dodatni oblici moraju da daju isto što i izabrano.
    let mut random = Random(0x9E37_79B9_7F4A_7C15);
    for layout in ["hub", "random", "trap"] {
        let tickets = make(layout, 200, &mut random);
        let expected = SOLUTIONS[2].1(tickets.clone());
        for (name, solve) in extra {
            if name == "coded_backtracking" && layout != "hub" {
                continue;
            }
            assert_eq!(solve(tickets.clone()), expected, "{name}");
        }
    }
    let mut sections = Vec::new();
    for layout in ["hub", "random", "trap"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain(extra) {
                // Isprobavanje raste kao faktorijel: preko ovoga ne stiže.
                let limit = match layout {
                    "hub" => 300,
                    _ => 20,
                };
                if name.ends_with("backtracking") && n > limit {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let slow = name.ends_with("backtracking") && layout == "trap" && n == 20;
                let ns = measure(solve, layout, n, slow);
                println!("{layout:<7} n={n:>4}  {name:<18} {ns:>13.1} ns");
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
