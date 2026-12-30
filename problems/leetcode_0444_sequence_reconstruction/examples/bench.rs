//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0444_sequence_reconstruction --example bench`
//!
//! n je dužina `nums`, slučajne permutacije. Oblici nizova:
//! - `whole`: jedan jedini niz, jednak `nums`;
//! - `pairs`: svaki susedni par je svoj niz od dva broja, izmešani;
//! - `parts`: n delova po najviše deset uzastopnih, izmešani, uz prva dva i
//!   poslednja dva broja kao posebne nizove, pa je odgovor uvek `true`;
//! - `gap`: isto kao `parts`, ali svaki deo u kom su oba broja iz jednog
//!   nasumičnog susednog para gubi prvi od njih, pa je odgovor `false`.
//!
//! `next_only` nije rešenje sa stranice: umesto mesta pamti samo ko je iza
//! koga, pa ne primeti niz koji se ne slaže sa `nums`.

use leetcode_0444_sequence_reconstruction::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [3, 10, 100, 1_000, 10_000];
const ROUNDS: usize = 15;

type Input = (Vec<i32>, Vec<Vec<i32>>);

fn next_only(nums: Vec<i32>, sequences: Vec<Vec<i32>>) -> bool {
    let mut next = vec![0; nums.len() + 1];
    for pair in nums.windows(2) {
        next[pair[0] as usize] = pair[1];
    }
    let mut missing = nums.len() - 1;
    for pair in sequences.iter().flat_map(|seq| seq.windows(2)) {
        let slot = &mut next[pair[0] as usize];
        if *slot == pair[1] {
            *slot = 0;
            missing -= 1;
        }
    }
    missing == 0
}

struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 20) % limit as u64) as usize
    }

    fn shuffle<T>(&mut self, items: &mut [T]) {
        for i in (1..items.len()).rev() {
            items.swap(i, self.below(i + 1));
        }
    }
}

fn make(layout: &str, n: usize, random: &mut Random) -> Input {
    let mut nums: Vec<i32> = (1..=n as i32).collect();
    random.shuffle(&mut nums);
    let mut sequences: Vec<Vec<i32>> = match layout {
        "whole" => vec![nums.clone()],
        "pairs" => nums.windows(2).map(<[i32]>::to_vec).collect(),
        _ => {
            let length = 10.min(n);
            let mut parts: Vec<Vec<i32>> = (0..n - 2)
                .map(|i| nums[i.min(n - length)..][..length].to_vec())
                .collect();
            parts.push(nums[..2].to_vec());
            parts.push(nums[n - 2..].to_vec());
            parts
        }
    };
    if layout == "gap" {
        let at = random.below(n - 1);
        for seq in &mut sequences {
            if seq.contains(&nums[at]) && seq.contains(&nums[at + 1]) {
                seq.retain(|&x| x != nums[at]);
            }
        }
    }
    random.shuffle(&mut sequences);
    (nums, sequences)
}

/// Medijana po pozivu, u nanosekundama. Rešenje postaje vlasnik ulaza, pa se
/// kopije prave van merenja, a njihovo brisanje je svima u merenju.
fn measure(solve: Solution, inputs: &[Input], expected: bool) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0_u32);
            while spent < Duration::from_millis(5) {
                let batch = inputs.to_vec();
                let mut right = 0;
                let start = Instant::now();
                for (nums, sequences) in batch {
                    right += usize::from(solve(nums, black_box(sequences)) == expected);
                }
                spent += start.elapsed();
                assert_eq!(right, inputs.len());
                calls += inputs.len() as u32;
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["whole", "pairs", "parts", "gap"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut random = Random(0x2545_F491_4F6C_DD1D);
            let count = (20_000 / n).clamp(4, 512);
            let inputs: Vec<Input> = (0..count).map(|_| make(layout, n, &mut random)).collect();
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS
                .into_iter()
                .chain([("next_only", next_only as Solution)])
            {
                // Najveći ulazi bi trajali stotine milisekundi po pozivu.
                if name == "swap_neighbors" && n > 1_000 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let few = if name == "swap_neighbors" && n == 1_000 {
                    &inputs[..4]
                } else {
                    &inputs[..]
                };
                let ns = measure(solve, few, layout != "gap");
                println!("{layout:<6} n={n:>6}  {name:<15} {ns:>13.1} ns");
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju, da bi premeštanje projekta radilo.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
