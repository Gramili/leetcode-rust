//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0472_concatenated_words --example bench`
//!
//! n je broj reči; zadatak dozvoljava do 10.000, i do 100.000 slova
//! ukupno. Rasporedi:
//! - `mixed`: pola su slučajne reči od 3 do 6 slova, a pola su spojene od
//!   dve ili tri takve;
//! - `short`: slučajne reči od 4 slova, i nijedna nije spojena;
//! - `random`: slučajne reči od 10 slova, i nijedna nije spojena;
//! - `steps`: reči od 8 do 15 slova a, a sve ostale su 27 slova a i još
//!   tri druga; svaka propadne tek na kraju;
//! - `all_a`: isto, ali su tu sve reči od 1 do 27 slova a.
//!
//! Poslednja dva imaju do 3.000 reči, jer su skoro sve od 30 slova.
//!
//! `whole_trie` nije rešenje sa stranice: u stablu su sve reči, i one
//! spojene, bez uređivanja po dužini.

use leetcode_0472_concatenated_words::{SOLUTIONS, Solution};
use std::collections::HashSet;
use std::hint::black_box;
use std::time::{Duration, Instant};

const LAYOUTS: [(&str, &[usize]); 5] = [
    ("mixed", &[2, 10, 100, 1_000, 10_000]),
    ("short", &[2, 10, 100, 1_000, 10_000]),
    ("random", &[2, 10, 100, 1_000, 10_000]),
    ("steps", &[30, 100, 1_000, 3_000]),
    ("all_a", &[30, 100, 1_000, 3_000]),
];
const ROUNDS: usize = 11;

fn whole_trie(words: Vec<String>) -> Vec<String> {
    /// Prvo dete, sledeći brat, slovo i kraj reči.
    type Node = (u32, u32, u8, bool);
    fn find(nodes: &[Node], node: usize, letter: u8) -> Option<usize> {
        let mut at = nodes[node].0 as usize;
        while at != 0 && nodes[at].2 != letter {
            at = nodes[at].1 as usize;
        }
        (at != 0).then_some(at)
    }
    let mut nodes: Vec<Node> = vec![(0, 0, 0, false)];
    for word in &words {
        let mut node = 0;
        for &letter in word.as_bytes() {
            node = find(&nodes, node, letter).unwrap_or_else(|| {
                let next = nodes.len();
                nodes.push((0, nodes[node].0, letter, false));
                nodes[node].0 = next as u32;
                next
            });
        }
        nodes[node].3 = true;
    }
    let mut reach = Vec::new();
    let mut joined = |word: &[u8]| {
        reach.clear();
        reach.resize(word.len() + 1, false);
        reach[0] = true;
        for start in 0..word.len() {
            if !reach[start] {
                continue;
            }
            let mut node = 0;
            for at in start..word.len() {
                match find(&nodes, node, word[at]) {
                    Some(next) => node = next,
                    None => break,
                }
                // Cela reč je i sama u stablu, ali se ne računa.
                if nodes[node].3 && at + 1 - start < word.len() {
                    reach[at + 1] = true;
                }
            }
            if reach[word.len()] {
                return true;
            }
        }
        false
    };
    words.into_iter().filter(|w| joined(w.as_bytes())).collect()
}

fn random(seed: u64) -> impl FnMut(usize) -> usize {
    let mut state = 0x2545_F491_4F6C_DD1D ^ seed.wrapping_mul(0x9E37_79B9_7F4A_7C15);
    move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) as usize % limit
    }
}

fn input(layout: &str, n: usize, seed: u64) -> Vec<String> {
    let mut below = random(seed);
    let mut words: Vec<String> = Vec::new();
    let mut seen = HashSet::new();
    let own = match layout {
        "steps" => 8..16,
        "all_a" => 1..28,
        _ => 0..0,
    };
    words.extend(own.map(|k| "a".repeat(k)));
    while words.len() < n {
        let made = words.len();
        let mut letters = |len: usize, first: u8| -> String {
            let span = usize::from(b'z' - first) + 1;
            (0..len)
                .map(|_| (first + below(span) as u8) as char)
                .collect()
        };
        let word = match layout {
            "random" => letters(10, b'a'),
            "short" => letters(4, b'a'),
            "steps" | "all_a" => "a".repeat(27) + &letters(3, b'b'),
            _ if made < n.div_ceil(2) => {
                let len = 3 + usize::from(letters(1, b'a').as_bytes()[0] - b'a') % 4;
                letters(len, b'a')
            }
            _ => (0..2 + made % 2)
                .map(|_| words[below(n.div_ceil(2))].as_str())
                .collect(),
        };
        if seen.insert(word.clone()) {
            words.push(word);
        }
    }
    // Redosled na ulazu je izmešan, pa uređivanje po dužini ima posla.
    for i in (1..n).rev() {
        words.swap(i, below(i + 1));
    }
    let total: usize = words.iter().map(String::len).sum();
    assert!(total <= 100_000, "{layout} {n}: {total} slova");
    words
}

/// Medijana po pozivu, u nanosekundama. Svako rešenje potroši svoje reči,
/// pa merenje sadrži i njihovo oslobađanje, isto za sva.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let batch = (2_000 / n).clamp(2, 32) as u64;
    let mut seed = 0;
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(5) {
                let inputs: Vec<_> = (0..batch).map(|k| input(layout, n, seed + k)).collect();
                seed += batch;
                let start = Instant::now();
                for words in inputs {
                    black_box(solve(black_box(words)));
                }
                spent += start.elapsed();
                calls += batch;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let all = || {
        SOLUTIONS
            .into_iter()
            .chain([("whole_trie", whole_trie as Solution)])
    };
    let mut sections = Vec::new();
    for (layout, sizes) in LAYOUTS {
        let mut rows = Vec::new();
        for &n in sizes {
            let words = input(layout, n, 99);
            let sorted = |solve: Solution| {
                let mut got = solve(words.clone());
                got.sort();
                got
            };
            let expected = sorted(SOLUTIONS[0].1);
            let letters: usize = words.iter().map(String::len).sum();
            println!(
                "{layout} n={n}: {letters} slova, {} spojenih",
                expected.len()
            );
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in all() {
                assert!(sorted(solve) == expected, "{name}: {layout} {n}");
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>6}  {name:<12} {ns:>12.0} ns");
                fields.push(format!("\"{name}\": {ns:.0}"));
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
