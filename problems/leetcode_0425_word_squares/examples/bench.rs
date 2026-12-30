//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0425_word_squares --example bench`
//!
//! n je broj reči (zadatak dozvoljava do 1.000), sve su od četiri slova.
//! Rasporedi:
//! - `plain`: slova su nasumična, pa kvadrata ima malo;
//! - `dense`: malo različitih slova, pa kvadrata ima mnogo (`squares` je
//!   njihov prosečan broj);
//! - `dead`: malo slova, a svaka reč se završava na „z“. Nijedna njime ne
//!   počinje, pa kvadrata nema, a to se vidi tek u poslednjem redu.
//!
//! `trie_lists` nije rešenje sa stranice: isto kao `prefix_map`, ali spisak
//! reči za početak stoji u čvoru stabla slova.

use leetcode_0425_word_squares::{SOLUTIONS, Solution};
use std::collections::HashSet;
use std::hint::black_box;
use std::time::{Duration, Instant};

const ROUNDS: usize = 9;

fn trie_lists(words: Vec<String>) -> Vec<Vec<String>> {
    #[derive(Clone, Default)]
    struct Node {
        next: [u32; 26],
        list: Vec<usize>,
    }
    fn fill(w: &[String], nodes: &[Node], square: &mut Vec<usize>, out: &mut Vec<Vec<String>>) {
        let row = square.len();
        if row == w[0].len() {
            out.push(square.iter().map(|&i| w[i].clone()).collect());
            return;
        }
        let mut at = 0;
        for &i in square.iter() {
            at = nodes[at].next[usize::from(w[i].as_bytes()[row] - b'a')] as usize;
            if at == 0 {
                return;
            }
        }
        for &i in &nodes[at].list {
            square.push(i);
            fill(w, nodes, square, out);
            square.pop();
        }
    }
    let mut nodes = vec![Node::default()];
    for (i, word) in words.iter().enumerate() {
        let mut at = 0;
        nodes[0].list.push(i);
        for letter in word[..word.len() - 1].bytes() {
            let slot = usize::from(letter - b'a');
            if nodes[at].next[slot] == 0 {
                nodes[at].next[slot] = nodes.len() as u32;
                nodes.push(Node::default());
            }
            at = nodes[at].next[slot] as usize;
            nodes[at].list.push(i);
        }
    }
    let mut squares = Vec::new();
    fill(&words, &nodes, &mut Vec::new(), &mut squares);
    squares
}

/// Ponovljivi slučajni brojevi, i spiskovi reči od njih.
struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        (self.0 >> 20) as usize % limit
    }

    fn words(&mut self, layout: &str, n: usize) -> Vec<String> {
        // Uz ova slova broj kvadrata ostaje razuman i za najduži spisak.
        let letters = match (layout, n) {
            ("plain", _) => 26,
            ("dead", 10) => 3,
            ("dead", 100) => 6,
            ("dead", _) => 12,
            (_, 10) => 2,
            (_, 100) => 6,
            _ => 14,
        };
        let (mut words, mut seen) = (Vec::new(), HashSet::new());
        while words.len() < n {
            let mut word: String = (0..4)
                .map(|_| char::from(b'a' + self.below(letters) as u8))
                .collect();
            if layout == "dead" {
                word.replace_range(3.., "z");
            }
            if seen.insert(word.clone()) {
                words.push(word);
            }
        }
        words
    }
}

/// Medijana po pozivu u nanosekundama, i prosečan broj kvadrata. Svaki poziv
/// ima druge reči. Pravljenje ulaza i oslobađanje odgovora se ne mere.
fn measure(solve: Solution, layout: &str, n: usize, rounds: usize) -> (f64, f64) {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let batch = (1_000 / n).max(1);
    let (mut squares, mut all) = (0, 0);
    let mut samples: Vec<f64> = (0..rounds)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(15) {
                let inputs: Vec<_> = (0..batch).map(|_| random.words(layout, n)).collect();
                let mut answers = Vec::with_capacity(batch);
                let start = Instant::now();
                for words in inputs {
                    answers.push(solve(black_box(words)));
                }
                spent += start.elapsed();
                calls += batch;
                squares += black_box(answers).iter().map(Vec::len).sum::<usize>();
            }
            all += calls;
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    (samples[rounds / 2], squares as f64 / all as f64)
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["plain", "dense", "dead"] {
        let mut rows = Vec::new();
        for n in [10, 100, 1_000] {
            let mut fields = vec![format!("\"n\": {n}")];
            let mut average = 0.0;
            for (name, solve) in SOLUTIONS
                .into_iter()
                .chain([("trie_lists", trie_lists as Solution)])
            {
                // Provera svih reči za najduži spisak traje i sekundama po pozivu.
                let slow = name == "scan_all" && n == 1_000;
                let (ns, squares) = measure(solve, layout, n, if slow { 3 } else { ROUNDS });
                average = if slow { average } else { squares };
                println!("{layout:<6} n={n:>5}  {name:<13} {ns:>12.0} ns  ({squares:.1})");
                fields.push(format!("\"{name}\": {ns:.0}"));
            }
            fields.push(format!("\"squares\": {average:.1}"));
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
