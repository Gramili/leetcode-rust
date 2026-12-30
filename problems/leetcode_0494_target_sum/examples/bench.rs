//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0494_target_sum --example bench`
//!
//! `n` je broj brojeva, a svaki poziv dobija druge. Cilj je uvek dostižan:
//! dobijen je od slučajnih znakova. Rasporedi:
//! - `wide`: zbir je tačno 1000, najveći dozvoljen, podeljen slučajno;
//! - `small`: brojevi od 0 do 5, pa je zbir mali;
//! - `far`: kao `wide`, a cilj je sam zbir, pa je manja grupa prazna.
//!
//! Još pet načina nisu rešenja sa stranice: `plus_group` je ista tabela
//! za grupu sa plusom, (zbir + cilj) / 2, `one_row` je tabela bez kopije,
//! od većeg zbira ka manjem, `capped` ide samo do zbira koji je dotle
//! moguć, `memo` je rekurzija koja pamti (mesto, zbir), a `halves` spaja
//! zbirove dve polovine niza.

use leetcode_0494_target_sum::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [1, 3, 5, 10, 15, 20];
const ROUNDS: usize = 15;

fn plus_group(nums: Vec<i32>, target: i32) -> i32 {
    let total: i32 = nums.iter().sum();
    if target.abs() > total || (total + target) % 2 != 0 {
        return 0;
    }
    let mut ways = vec![0; ((total + target) / 2) as usize + 1];
    ways[0] = 1;
    let mut before = ways.clone();
    for num in nums {
        for (now, old) in ways.iter_mut().skip(num as usize).zip(&before) {
            *now += old;
        }
        before.copy_from_slice(&ways);
    }
    ways.pop().unwrap_or(0)
}

fn one_row(nums: Vec<i32>, target: i32) -> i32 {
    let total: i32 = nums.iter().sum();
    let twice = total - target.abs();
    if twice < 0 || twice % 2 != 0 {
        return 0;
    }
    let goal = (twice / 2) as usize;
    let mut ways = vec![0; goal + 1];
    ways[0] = 1;
    for num in nums {
        let num = num as usize;
        for s in (num..=goal).rev() {
            ways[s] += ways[s - num];
        }
    }
    ways[goal]
}

fn capped(nums: Vec<i32>, target: i32) -> i32 {
    let total: i32 = nums.iter().sum();
    let twice = total - target.abs();
    if twice < 0 || twice % 2 != 0 {
        return 0;
    }
    let goal = (twice / 2) as usize;
    let mut ways = vec![0; goal + 1];
    ways[0] = 1;
    let mut before = vec![0; goal + 1];
    let mut most = 0;
    for num in nums {
        let used = most + 1;
        before[..used].copy_from_slice(&ways[..used]);
        for (now, old) in ways.iter_mut().skip(num as usize).zip(&before[..used]) {
            *now += old;
        }
        most = goal.min(most + num as usize);
    }
    ways[goal]
}

fn memo(nums: Vec<i32>, target: i32) -> i32 {
    fn count(nums: &[i32], at: usize, sum: i32, total: i32, target: i32, known: &mut [i32]) -> i32 {
        if at == nums.len() {
            return i32::from(sum == target);
        }
        let place = at * (2 * total + 1) as usize + (sum + total) as usize;
        if known[place] < 0 {
            known[place] = count(nums, at + 1, sum + nums[at], total, target, known)
                + count(nums, at + 1, sum - nums[at], total, target, known);
        }
        known[place]
    }
    let total: i32 = nums.iter().sum();
    let mut known = vec![-1; nums.len() * (2 * total + 1) as usize];
    count(&nums, 0, 0, total, target, &mut known)
}

/// Zbirovi svake polovine uređeni, pa dva pokazivača jedan ka drugom.
fn halves(nums: Vec<i32>, target: i32) -> i32 {
    fn sums(nums: &[i32]) -> Vec<i32> {
        let mut all = vec![0];
        for &x in nums {
            // x je najmanje 0, pa su i oba pomerena niza uređena; spajaju se
            let (mut low, mut high) = (0, 0);
            let mut next = Vec::with_capacity(all.len() * 2);
            while low < all.len() {
                if all[low] - x <= all[high] + x {
                    next.push(all[low] - x);
                    low += 1;
                } else {
                    next.push(all[high] + x);
                    high += 1;
                }
            }
            next.extend(all[high..].iter().map(|s| s + x));
            all = next;
        }
        all
    }
    let (left, right) = nums.split_at(nums.len() / 2);
    let (left, right) = (sums(left), sums(right));
    let (mut i, mut j, mut ways) = (0, right.len(), 0);
    while i < left.len() && j > 0 {
        let sum = left[i] + right[j - 1];
        if sum < target {
            i += 1;
        } else if sum > target {
            j -= 1;
        } else {
            let (a, b) = (left[i], right[j - 1]);
            let same_left = left[i..].iter().take_while(|&&x| x == a).count();
            let same_right = right[..j].iter().rev().take_while(|&&x| x == b).count();
            ways += (same_left * same_right) as i32;
            i += same_left;
            j -= same_right;
        }
    }
    ways
}

fn random() -> impl FnMut(usize) -> usize {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) as usize % limit
    }
}

fn input(layout: &str, n: usize, below: &mut impl FnMut(usize) -> usize) -> (Vec<i32>, i32) {
    let nums: Vec<i32> = if layout == "small" {
        (0..n).map(|_| below(6) as i32).collect()
    } else {
        // n - 1 slučajnih rezova deli 1000 na n delova
        let mut cuts: Vec<i32> = (1..n).map(|_| below(1001) as i32).collect();
        cuts.extend([0, 1000]);
        cuts.sort_unstable();
        cuts.windows(2).map(|w| w[1] - w[0]).collect()
    };
    let far = layout == "far";
    let sign = |x: &i32| if far || below(2) == 0 { *x } else { -x };
    let target = nums.iter().map(sign).sum();
    (nums, target)
}

/// Medijana po pozivu, u nanosekundama. Sat se čita oko cele serije.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let mut below = random();
    let batch = if n == 20 { 4 } else { 64 };
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(4) {
                let inputs: Vec<(Vec<i32>, i32)> =
                    (0..batch).map(|_| input(layout, n, &mut below)).collect();
                let start = Instant::now();
                for (nums, target) in inputs {
                    black_box(solve(black_box(nums), black_box(target)));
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
    let extra: [(&str, Solution); 5] = [
        ("plus_group", plus_group),
        ("one_row", one_row),
        ("capped", capped),
        ("memo", memo),
        ("halves", halves),
    ];
    let mut below = random();
    for round in 0..600 {
        let layout = ["wide", "small", "far"][round % 3];
        let (nums, target) = input(layout, 1 + round % 10, &mut below);
        for (name, solve) in extra {
            for goal in [target, -target, target + 1, 0, 999] {
                let want = SOLUTIONS[0].1(nums.clone(), goal);
                assert_eq!(solve(nums.clone(), goal), want, "{name}: {nums:?} {goal}");
            }
        }
    }

    let mut sections = Vec::new();
    for layout in ["wide", "small", "far"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain(extra) {
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>3}  {name:<14} {ns:>12.0} ns");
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
