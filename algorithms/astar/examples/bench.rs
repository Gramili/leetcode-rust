//! Meri tri rešenja na kvadratnim mapama i upisuje `bench.json`, zajedno sa
//! prosečnim brojem završenih polja i cenom nađenog puta.
//! `cargo run --release -p algo_astar --example bench`
//!
//! Jedan krug prolazi kroz više parova start i cilj na istoj mapi, jer bi
//! jedan isti par procesor naučio napamet.

use algo_astar::SOLUTIONS;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIDES: [usize; 5] = [10, 30, 100, 300, 1000];
const ROUNDS: usize = 9;
/// Najkraće trajanje jednog kruga.
const ROUND: Duration = Duration::from_millis(8);

type Cell = (usize, usize);
type Map = Vec<Vec<u32>>;

/// Xorshift sa fiksnim semenom: isti ulazi pri svakom pokretanju.
struct Random(u64);

impl Random {
    fn below(&mut self, n: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        (self.0 % n as u64) as usize
    }
}

/// Medijana po krugu, u nanosekundama. Sat se čita oko celog kruga, pa se
/// broj ponavljanja udvostručuje dok krug ne traje bar `ROUND`. Krug duži
/// od 100 ms meri se tri puta.
fn measure(mut round: impl FnMut()) -> f64 {
    let mut samples: Vec<f64> = Vec::new();
    let mut times = 1u32;
    while samples.len() < ROUNDS {
        let start = Instant::now();
        for _ in 0..times {
            round();
        }
        let spent = start.elapsed();
        if spent < ROUND {
            times *= 2;
            continue;
        }
        samples.push(spent.as_nanos() as f64 / f64::from(times));
        if spent.as_millis() >= 100 && samples.len() >= 3 {
            break;
        }
    }
    samples.sort_by(f64::total_cmp);
    samples[samples.len() / 2]
}

/// Lavirint bez krugova: hodnici na neparnim mestima, između svaka dva
/// mesta tačno jedan put. Kopa se u dubinu, sa sopstvenim stekom.
fn maze(side: usize, random: &mut Random) -> Map {
    let mut map = vec![vec![0; side]; side];
    let mut stack = vec![(1usize, 1usize)];
    map[1][1] = 1;
    while let Some(&(r, c)) = stack.last() {
        let open: Vec<(Cell, Cell)> = [(0, 2), (2, 0), (0, -2), (-2, 0)]
            .iter()
            .filter_map(|&(dr, dc): &(isize, isize)| {
                let next = (r.checked_add_signed(dr)?, c.checked_add_signed(dc)?);
                let wall = (r.checked_add_signed(dr / 2)?, c.checked_add_signed(dc / 2)?);
                (*map.get(next.0)?.get(next.1)? == 0).then_some((next, wall))
            })
            .collect();
        if open.is_empty() {
            stack.pop();
            continue;
        }
        let (next, wall) = open[random.below(open.len())];
        map[wall.0][wall.1] = 1;
        map[next.0][next.1] = 1;
        stack.push(next);
    }
    map
}

fn map(side: usize, layout: &str, random: &mut Random) -> Map {
    if layout == "lavirint" {
        return maze(side, random);
    }
    // Petina polja su zidovi; ostala koštaju 1, a na terenu od 1 do 9.
    let spread = if layout == "teren" { 9 } else { 1 };
    (0..side)
        .map(|_| {
            (0..side)
                .map(|_| match random.below(5) {
                    0 => 0,
                    _ => 1 + random.below(spread) as u32,
                })
                .collect()
        })
        .collect()
}

/// Parovi sa putem; kod „nema“ je cilj zazidan sa sve četiri strane.
fn pairs(map: &mut Map, layout: &str, random: &mut Random) -> Vec<(Cell, Cell)> {
    let side = map.len();
    let goal = (side / 2, side / 2);
    if layout == "nema" {
        map[goal.0][goal.1] = 1;
        for (r, c) in [
            (goal.0 - 1, goal.1),
            (goal.0 + 1, goal.1),
            (goal.0, goal.1 - 1),
            (goal.0, goal.1 + 1),
        ] {
            map[r][c] = 0;
        }
    }
    let mut out = Vec::new();
    while out.len() < if side <= 100 { 16 } else { 6 } {
        let start = (random.below(side), random.below(side));
        let end = if layout == "nema" {
            goal
        } else {
            (random.below(side), random.below(side))
        };
        if map[start.0][start.1] == 0 || map[end.0][end.1] == 0 || start == end {
            continue;
        }
        let far = start.0.abs_diff(end.0) + start.1.abs_diff(end.1) >= side / 2;
        let found = algo_astar::astar::cheapest(map, start, end).is_some();
        // Start u zatvorenom džepu ne govori ništa o ostatku mape.
        let inside = algo_astar::dijkstra::cheapest(map, start, (side + 1, 0)).is_none();
        if (layout == "nema" && inside) || (found && far) {
            out.push((start, end));
        }
    }
    out
}

fn main() {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let mut sections = Vec::new();
    for layout in ["otvoreno", "teren", "lavirint", "nema"] {
        let mut rows = Vec::new();
        for side in SIDES {
            let mut map = map(side, layout, &mut random);
            let pairs = pairs(&mut map, layout, &mut random);
            let count = pairs.len() as f64;
            let mut fields = vec![format!("\"n\": {}", side * side)];
            for (name, solve) in SOLUTIONS {
                let ns = measure(|| {
                    for &(start, goal) in &pairs {
                        black_box(solve(black_box(&map), start, goal));
                    }
                }) / count;
                println!("{layout:<9} n={:>8}  {name:<9} {ns:>14.1} ns", side * side);
                fields.push(format!("\"{name}\": {ns:.1}"));
                if layout == "nema" {
                    continue;
                }
                // Koliko je polja završeno i koliko put košta, u proseku.
                let found: Vec<(u32, usize)> = pairs
                    .iter()
                    .filter_map(|&(start, goal)| solve(&map, start, goal))
                    .collect();
                let cells: usize = found.iter().map(|x| x.1).sum();
                let cost: u32 = found.iter().map(|x| x.0).sum();
                println!(
                    "{:>45.0} polja, cena {:.1}",
                    cells as f64 / count,
                    f64::from(cost) / count
                );
                fields.push(format!("\"{name}_polja\": {:.0}", cells as f64 / count));
                fields.push(format!("\"{name}_cena\": {:.1}", f64::from(cost) / count));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju, da ostane tačna i posle premeštanja projekta.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
