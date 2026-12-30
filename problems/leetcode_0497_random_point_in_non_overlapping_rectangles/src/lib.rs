//! LeetCode 497: Random Point in Non-overlapping Rectangles.
//! https://leetcode.com/problems/random-point-in-non-overlapping-rectangles/
//!
//! Klasa dobije pravougaonike `[a, b, x, y]`: donji levi i gornji desni ugao,
//! a < x i b < y. `pick` vraća slučajnu celu tačku `[u, v]` iz nekog od njih,
//! i ivice se računaju; svaka tačka ima istu šansu. Pravougaonika je od 1 do
//! 100, ne preklapaju se, strane su najviše 2000, koordinate od -10^9 do 10^9,
//! a poziva je najviše 10^4.

pub mod alias;
pub mod all_points;
pub mod prefix_sums;
pub mod reservoir;

/// Seme, pravougaonici i broj poziva; vraća izvučene tačke.
pub type Runner = fn(u64, &[Vec<i32>], usize) -> Vec<Vec<i32>>;

/// Isti kod za svako rešenje: strukture se zovu isto, a razlikuju se modulom.
macro_rules! runner {
    ($module:ident) => {
        |seed, rects, n| {
            let picker = $module::Solution::with_seed(rects.to_vec(), seed);
            (0..n).map(|_| picker.pick()).collect()
        }
    };
}

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Runner); 4] = [
    ("all_points", runner!(all_points)),
    ("reservoir", runner!(reservoir)),
    ("prefix_sums", runner!(prefix_sums)),
    ("alias", runner!(alias)),
];

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::HashMap;

    struct Random(u64);

    impl Random {
        fn below(&mut self, n: usize) -> usize {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            (self.0 >> 20) as usize % n
        }
    }

    /// Primer sa stranice: površine 1, 15 i 4, a tačaka 4, 24 i 10.
    fn page() -> Vec<Vec<i32>> {
        vec![vec![0, 0, 1, 1], vec![3, 0, 8, 3], vec![0, 3, 1, 7]]
    }

    fn inside(rects: &[Vec<i32>], p: &[i32]) -> bool {
        p.len() == 2
            && rects
                .iter()
                .any(|r| r[0] <= p[0] && p[0] <= r[2] && r[1] <= p[1] && p[1] <= r[3])
    }

    /// Koliko puta se pojavi svaka tačka.
    fn times(points: impl Iterator<Item = Vec<i32>>) -> HashMap<Vec<i32>, u64> {
        let mut times = HashMap::new();
        for point in points {
            *times.entry(point).or_default() += 1;
        }
        times
    }

    /// Svaka tačka, i to svaka tačno `each` puta.
    fn all_equal(rects: &[Vec<i32>], times: &HashMap<Vec<i32>, u64>, each: u64) {
        let area = |r: &Vec<i32>| ((r[2] - r[0] + 1) * (r[3] - r[1] + 1)) as usize;
        assert_eq!(times.len(), rects.iter().map(area).sum::<usize>());
        for (point, &count) in times {
            assert!(inside(rects, point), "{point:?}");
            assert_eq!(count, each, "{point:?}");
        }
    }

    /// Nekoliko pravougaonika koji se ne preklapaju, svaki u svom polju.
    fn some_rects(random: &mut Random, n: usize, side: usize) -> Vec<Vec<i32>> {
        (0..n)
            .map(|i| {
                let step = side as i32 + 5;
                let (a, b) = (i as i32 % 10 * step - 40, i as i32 / 10 * step - 40);
                let mut size = || 1 + random.below(side) as i32;
                let (w, h) = (size(), size());
                vec![a, b, a + w, b + h]
            })
            .collect()
    }

    /// Bez uzorka: prođu se svi mogući ishodi generatora, i svaka tačka mora
    /// da se dobije isti broj puta.
    #[test]
    fn every_ticket_once() {
        let mut random = Random(0x9E37_79B9_7F4A_7C15);
        let mut lists = vec![page(), vec![vec![1, 1, 5, 5]]];
        for n in 1..=12 {
            for side in [1, 3, 7] {
                lists.push(some_rects(&mut random, n, side));
            }
        }
        // jednake težine: niko nikome ne daje
        lists.push((0..5).map(|i| vec![3 * i, 0, 3 * i + 1, 2]).collect());
        for rects in lists {
            let list = all_points::Solution::with_seed(rects.clone(), 0);
            let prefix = prefix_sums::Solution::with_seed(rects.clone(), 0);
            let alias = alias::Solution::with_seed(rects.clone(), 0);
            let total: u64 = rects
                .iter()
                .map(|r| ((r[2] - r[0] + 1) * (r[3] - r[1] + 1)) as u64)
                .sum();
            let n = rects.len() as u64;
            all_equal(&rects, &times((0..total).map(|t| prefix.point(t))), 1);
            all_equal(
                &rects,
                &times((0..n * total).map(|t| alias.point((t / total) as usize, t % total))),
                n,
            );
            for t in 0..total {
                assert_eq!(list.point(t).to_vec(), prefix.point(t));
            }
        }
    }

    /// Rezervoar troši po jedan broj za svaki pravougaonik: prođu se sve
    /// kombinacije, 4 * 28 * 38.
    #[test]
    fn reservoir_every_combination() {
        let picker = reservoir::Solution::with_seed(page(), 0);
        let mut points = Vec::new();
        for first in 0..4 {
            for second in 0..28 {
                for third in 0..38 {
                    let mut draws = [(4, first), (28, second), (38, third)].into_iter();
                    points.push(picker.pick_with(|n| {
                        let (limit, value) = draws.next().unwrap();
                        assert_eq!(n, limit);
                        value
                    }));
                }
            }
        }
        all_equal(&page(), &times(points.into_iter()), 4 * 28);
    }

    /// Hi-kvadrat na celom pozivu, sa generatorom: 38 tačaka je 37 stepeni
    /// slobode, i ravnomeran izbor pređe 69,3 jednom u hiljadu.
    #[test]
    fn long_run() {
        let n = 380_000;
        for (name, run) in SOLUTIONS {
            let times = times(run(2026, &page(), n).into_iter());
            assert_eq!(times.len(), 38, "{name}");
            let score: f64 = times
                .values()
                .map(|&c| (c as f64 - 10_000.0).powi(2) / 10_000.0)
                .sum();
            assert!(score < 69.3, "{name}: {score}");
        }
    }

    /// Primer sa stranice; isti generator je u `problem.js`.
    #[test]
    fn page_example() {
        let list = [[1, 0], [6, 0], [0, 6]];
        let wanted = [
            list,
            [[8, 0], [0, 1], [0, 7]],
            list,
            [[1, 0], [7, 2], [0, 7]],
        ];
        for ((name, run), want) in SOLUTIONS.into_iter().zip(wanted) {
            assert_eq!(run(535, &page(), 3), want, "{name}");
        }
    }

    /// Zamke sa stranice, prebrojane bez uzorka.
    #[test]
    fn shortcuts_are_not_fair() {
        // Po površini: udeo prvog je 1/20 umesto 4/38.
        let area = |r: &Vec<i32>| (r[2] - r[0]) * (r[3] - r[1]);
        assert_eq!(page().iter().map(area).collect::<Vec<_>>(), [1, 15, 4]);
        // Bez +1 u širini gornja i desna ivica nikad ne ispadnu.
        let r = [3, 0, 8, 3];
        let missing = (0..15).all(|t| t % 5 + r[0] < r[2] && t / 5 + r[1] < r[3]);
        assert!(missing);
    }

    #[test]
    fn borders() {
        let far = 1_000_000_000;
        let lists = [
            vec![vec![-2, -2, 1, 1], vec![2, 2, 4, 6]],
            vec![vec![far - 1, far - 1, far, far]],
            vec![
                vec![-far, -far, 1 - far, 1 - far],
                vec![far - 9, -far, far, 9 - far],
            ],
        ];
        for rects in lists {
            for (name, run) in SOLUTIONS {
                for seed in 0..50 {
                    let points = run(seed, &rects, 20);
                    assert!(points.iter().all(|p| inside(&rects, p)), "{name}");
                }
            }
        }
    }

    /// Od istog semena spisak i prefiksni zbirovi daju iste tačke.
    #[test]
    fn list_and_prefix_agree() {
        let mut random = Random(5);
        for seed in 0..300 {
            let n = 1 + random.below(30);
            let rects = some_rects(&mut random, n, 20);
            assert_eq!(
                SOLUTIONS[0].1(seed, &rects, 30),
                SOLUTIONS[2].1(seed, &rects, 30)
            );
            for (name, run) in SOLUTIONS {
                assert!(
                    run(seed, &rects, 30).iter().all(|p| inside(&rects, p)),
                    "{name}"
                );
            }
        }
    }

    /// Najveći ulaz: 100 pravougaonika 2000 x 2000 i 10.000 poziva. Spisak
    /// bi zauzeo 3,2 GB, pa se ovde ne pravi.
    #[test]
    fn largest() {
        let far = 1_000_000_000;
        let rects: Vec<Vec<i32>> = (0..100)
            .map(|i| {
                let (a, b) = (i % 10 * 3_000 - far, far - 2_000 - i / 10 * 3_000);
                vec![a, b, a + 2_000, b + 2_000]
            })
            .collect();
        for (name, run) in &SOLUTIONS[1..] {
            let points = run(497, &rects, 10_000);
            assert!(points.iter().all(|p| inside(&rects, p)), "{name}");
        }
        // prva i poslednja tačka od 400.400.100
        let last = 100 * 2_001_u64.pow(2) - 1;
        assert_eq!(last + 1, 400_400_100);
        let prefix = prefix_sums::Solution::with_seed(rects.clone(), 0);
        assert_eq!(prefix.point(0), rects[0][..2]);
        assert_eq!(prefix.point(last), rects[99][2..]);
        // kod jednakih stupaca je i alias redom
        let alias = alias::Solution::with_seed(rects.clone(), 0);
        assert_eq!(alias.point(0, 0), rects[0][..2]);
        assert_eq!(alias.point(99, last), rects[99][2..]);
    }

    /// `new` sam uzima seme, pa dva objekta ne daju iste tačke.
    #[test]
    fn new_is_seeded_differently() {
        let draw = || {
            let picker = prefix_sums::Solution::new(vec![vec![0, 0, 2_000, 2_000]]);
            (0..4).map(|_| picker.pick()).collect::<Vec<_>>()
        };
        assert_ne!(draw(), draw());
    }
}
