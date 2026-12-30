//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0391_perfect_rectangle --example bench`
//!
//! n je broj pravougaonika (zadatak dozvoljava do 20.000), uvek izmešanih.
//! - `cuts`: ceo kvadrat isečen na slučajnim mestima, odgovor „da“;
//! - `grid`: pravilna mreža √n × √n, odgovor „da“;
//! - `strips`: n traka preko cele širine; linija ih drži sve odjednom;
//! - `cancel`: mreža u kojoj je jedno polje zamenjeno kopijom drugog, pa se
//!   površina slaže, a odgovor je „ne“.
//!
//! Provera parova za „da“ mora da pogleda svaki par, pa su prva tri njen
//! najgori slučaj. Još dva načina nisu na stranici kao rešenja: `corner_set`
//! je heš skup sa podrazumevanim hešom, a `radix` uređuje temena po delovima.

use leetcode_0391_perfect_rectangle::Solution;
use leetcode_0391_perfect_rectangle::{SOLUTIONS, corners};
use leetcode_types::bench::in_fresh_process;
use std::collections::HashSet;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [4, 20, 100, 1_024, 10_000, 20_000];
const EXTRA: [(&str, Solution); 2] = [("corner_set", corner_set), ("radix", radix)];
const LAYOUTS: [&str; 4] = ["cuts", "grid", "strips", "cancel"];

struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 20) % limit as u64) as usize
    }
}

fn input(layout: &str, n: usize, random: &mut Random) -> Vec<Vec<i32>> {
    let m = 100_000;
    let mut tiles: Vec<[i32; 4]> = match layout {
        "cuts" => {
            let mut tiles = vec![[-m, -m, m, m]];
            while tiles.len() < n {
                let (at, k) = (random.below(tiles.len()), random.below(2));
                let r = tiles[at];
                if r[k + 2] - r[k] < 2 {
                    continue;
                }
                let line = r[k] + 1 + random.below((r[k + 2] - r[k] - 1) as usize) as i32;
                let mut second = r;
                tiles[at][k + 2] = line;
                second[k] = line;
                tiles.push(second);
            }
            tiles
        }
        "strips" => {
            let from = random.below(1_000) as i32;
            (0..n as i32)
                .map(|i| [-m, from + 3 * i, m, from + 3 * i + 3])
                .collect()
        }
        _ => {
            // Red može da ostane nepun, pa je broj kolona delilac od n.
            let mut wide = (n as f64).sqrt() as usize;
            while !n.is_multiple_of(wide) {
                wide -= 1;
            }
            let from = random.below(1_000) as i32;
            (0..n)
                .map(|i| {
                    let (x, y) = (from + 7 * (i % wide) as i32, from + 7 * (i / wide) as i32);
                    [x, y, x + 7, y + 7]
                })
                .collect()
        }
    };
    if layout == "cancel" {
        // Ne ugao, da se obuhvat ne promeni.
        let (from, to) = (1 + random.below(n - 1), n / 2);
        tiles[to] = tiles[if from == to { 0 } else { from }];
    }
    for i in (1..n).rev() {
        tiles.swap(i, random.below(i + 1));
    }
    tiles.iter().map(|r| r.to_vec()).collect()
}

/// Isto pitanje o temenima, ali preko skupa: drugo pojavljivanje briše prvo.
fn corner_set(rectangles: Vec<Vec<i32>>) -> bool {
    let mut outer = [i32::MAX, i32::MAX, i32::MIN, i32::MIN];
    let mut total = 0;
    let mut odd: HashSet<(i32, i32)> = HashSet::new();
    for r in &rectangles {
        outer = [
            outer[0].min(r[0]),
            outer[1].min(r[1]),
            outer[2].max(r[2]),
            outer[3].max(r[3]),
        ];
        total += i64::from(r[2] - r[0]) * i64::from(r[3] - r[1]);
        for corner in [(r[0], r[1]), (r[0], r[3]), (r[2], r[1]), (r[2], r[3])] {
            if !odd.insert(corner) {
                odd.remove(&corner);
            }
        }
    }
    let [l, b, r, t] = outer;
    total == i64::from(r - l) * i64::from(t - b)
        && odd.len() == 4
        && [(l, b), (l, t), (r, b), (r, t)]
            .iter()
            .all(|c| odd.contains(c))
}

/// Kao `corners`, ali se temena uređuju u tri prolaza po 12 bitova.
fn radix(rectangles: Vec<Vec<i32>>) -> bool {
    let point = |x: i32, y: i32| (x + 100_000) as u64 * 200_001 + (y + 100_000) as u64;
    let (mut l, mut b, mut r, mut t) = (i32::MAX, i32::MAX, i32::MIN, i32::MIN);
    let mut total = 0;
    let mut corners = Vec::with_capacity(4 * rectangles.len());
    for tile in &rectangles {
        let (x1, y1, x2, y2) = (tile[0], tile[1], tile[2], tile[3]);
        (l, b, r, t) = (l.min(x1), b.min(y1), r.max(x2), t.max(y2));
        total += i64::from(x2 - x1) * i64::from(y2 - y1);
        corners.extend([point(x1, y1), point(x1, y2), point(x2, y1), point(x2, y2)]);
    }
    if total != i64::from(r - l) * i64::from(t - b) {
        return false;
    }
    let mut other = vec![0; corners.len()];
    for shift in [0, 12, 24] {
        let mut place = [0_u32; 4096];
        for &c in &corners {
            place[(c >> shift) as usize & 4095] += 1;
        }
        let mut sum = 0;
        for p in &mut place {
            sum += std::mem::replace(p, sum);
        }
        for &c in &corners {
            let p = &mut place[(c >> shift) as usize & 4095];
            other[*p as usize] = c;
            *p += 1;
        }
        std::mem::swap(&mut corners, &mut other);
    }
    corners
        .chunk_by(|p, q| p == q)
        .filter(|same| same.len() % 2 == 1)
        .map(|same| same[0])
        .eq([point(l, b), point(l, t), point(r, b), point(r, t)])
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv dobija drugi ulaz, a
/// njegovo oslobađanje je u vremenu, jednako za sva rešenja.
fn measure(solve: Solution, layout: &str, n: usize, slow: bool) -> f64 {
    let rounds = if slow { 3 } else { 11 };
    let size = if slow {
        1
    } else {
        (10_000 / n).clamp(1, 1_000)
    };
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let mut samples: Vec<f64> = (0..rounds)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(4) {
                // Veliki zahtev natera alokator da spoji sitne komade
                // oslobođene u prošlom krugu.
                drop(black_box(Vec::<u8>::with_capacity(100_000)));
                let batch: Vec<_> = (0..size).map(|_| input(layout, n, &mut random)).collect();
                let start = Instant::now();
                for tiles in batch {
                    black_box(solve(black_box(tiles)));
                }
                spent += start.elapsed();
                calls += size;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[rounds / 2]
}

fn main() {
    let mut random = Random(7);
    for (_, solve) in SOLUTIONS.into_iter().chain(EXTRA) {
        for layout in LAYOUTS {
            let tiles = input(layout, 100, &mut random);
            assert_eq!(solve(tiles.clone()), corners::is_rectangle_cover(tiles));
        }
    }
    let mut sections = Vec::new();
    for layout in LAYOUTS {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain(EXTRA) {
                let id = format!("{layout}/{n}/{name}");
                let slow = name == "every_pair" && n >= 10_000;
                let ns = in_fresh_process(&id, || measure(solve, layout, n, slow));
                println!("{layout:<7} n={n:>6}  {name:<11} {ns:>13.1} ns");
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
