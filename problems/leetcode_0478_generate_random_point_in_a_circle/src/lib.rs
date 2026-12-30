//! LeetCode 478: Generate Random Point in a Circle.
//! https://leetcode.com/problems/generate-random-point-in-a-circle/
//!
//! Klasa dobije poluprečnik i centar kruga. `rand_point` vraća slučajnu tačku
//! `[x, y]` iz kruga, tako da delovi iste površine imaju istu šansu; i sama
//! kružnica pripada krugu. Poluprečnik je veći od 0 i najviše 10^8,
//! koordinate centra su od -10^7 do 10^7, a poziva je najviše 3 · 10^4.

pub mod angle_root;
pub mod rejection;
pub mod square_to_disc;

/// Krug: poluprečnik i centar.
pub type Circle = (f64, f64, f64);

/// Seme, krug i broj poziva; vraća izvučene tačke.
pub type Runner = fn(u64, Circle, usize) -> Vec<Vec<f64>>;

/// Isti kod za svako rešenje: strukture se zovu isto, a razlikuju se modulom.
macro_rules! runner {
    ($module:ident) => {
        |seed, (radius, x, y), n| {
            let circle = $module::Solution::with_seed(radius, x, y, seed);
            (0..n).map(|_| circle.rand_point()).collect()
        }
    };
}

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Runner); 3] = [
    ("rejection", runner!(rejection)),
    ("angle_root", runner!(angle_root)),
    ("square_to_disc", runner!(square_to_disc)),
];

#[cfg(test)]
mod tests {
    use super::*;
    use std::f64::consts::{FRAC_PI_4, TAU};

    const UNIT: Circle = (1.0, 0.0, 0.0);
    const RINGS: usize = 10;
    const SECTORS: usize = 8;

    /// Dva broja od 0 do 1 u tačku; `None` je odbačen pokušaj.
    type Place = Box<dyn Fn(f64, f64) -> Option<Vec<f64>>>;

    /// Sama preslikavanja, bez generatora.
    fn places() -> [(&'static str, Place); 3] {
        let (r, x, y) = UNIT;
        let a = rejection::Solution::with_seed(r, x, y, 0);
        let b = angle_root::Solution::with_seed(r, x, y, 0);
        let c = square_to_disc::Solution::with_seed(r, x, y, 0);
        [
            ("rejection", Box::new(move |u, v| a.place(u, v))),
            ("angle_root", Box::new(move |u, v| Some(b.place(u, v)))),
            ("square_to_disc", Box::new(move |u, v| Some(c.place(u, v)))),
        ]
    }

    /// Prečica bez korena: zamka sa stranice.
    fn no_root(u: f64, v: f64) -> Vec<f64> {
        let (sin, cos) = (TAU * v).sin_cos();
        vec![u * cos, u * sin]
    }

    /// Deset prstenova iste površine, svaki isečen na osam istih delova.
    /// Svih 80 polja je iste površine, pa treba da dobiju isto tačaka.
    fn field(point: &[f64]) -> (usize, usize) {
        let (x, y) = (point[0], point[1]);
        let ring = ((x * x + y * y) * RINGS as f64) as usize;
        let turn = y.atan2(x).rem_euclid(TAU) / TAU;
        let sector = (turn * SECTORS as f64) as usize;
        (ring.min(RINGS - 1), sector.min(SECTORS - 1))
    }

    /// Umesto slučajnih brojeva ide svih m · m sredina polja jedne mreže:
    /// nema uzorka ni sreće, samo šta preslikavanje radi sa površinom.
    fn on_grid(place: impl Fn(f64, f64) -> Option<Vec<f64>>) -> [[u32; SECTORS]; RINGS] {
        let m = 2_000;
        let mut count = [[0; SECTORS]; RINGS];
        for i in 0..m {
            for j in 0..m {
                let middle = |i| (f64::from(i) + 0.5) / f64::from(m);
                if let Some(point) = place(middle(i), middle(j)) {
                    let (ring, sector) = field(&point);
                    count[ring][sector] += 1;
                }
            }
        }
        count
    }

    #[test]
    fn equal_areas_get_equal_shares() {
        for (name, place) in places() {
            let count = on_grid(place);
            let total: u32 = count.iter().flatten().sum();
            let want = f64::from(total) / (RINGS * SECTORS) as f64;
            for &c in count.iter().flatten() {
                let off = (f64::from(c) / want - 1.0).abs();
                // Spoljni prsten je širok samo 51 red mreže, pa granica koja
                // seče red menja broj za najviše jedan red, oko 2 %.
                assert!(off < 0.02, "{name}: {c}, treba {want}");
            }
            // odbacivanje zadrži π/4 kvadrata, ostali sve
            let share = f64::from(total) / 4e6;
            let expected = if name == "rejection" { FRAC_PI_4 } else { 1.0 };
            assert!((share - expected).abs() < 1e-4, "{name}: {share}");
        }
    }

    /// Kod ugla i korena je na mreži tačno, a ne samo približno.
    #[test]
    fn root_is_exact_on_grid() {
        let [_, (_, place), _] = places();
        for ring in on_grid(place) {
            assert_eq!(ring, [50_000; SECTORS]);
        }
    }

    /// Bez korena prsten i dobija √((i+1)/10) - √(i/10) tačaka: prvi, na
    /// samom centru, skoro trećinu umesto desetine.
    #[test]
    fn without_root_center_is_crowded() {
        let count = on_grid(|u, v| Some(no_root(u, v)));
        let rings: Vec<f64> = count
            .iter()
            .map(|ring| f64::from(ring.iter().sum::<u32>()) / 4e6)
            .collect();
        for (i, share) in rings.iter().enumerate() {
            let edge = |i: usize| (i as f64 / 10.0).sqrt();
            assert!((share - (edge(i + 1) - edge(i))).abs() < 1e-3);
        }
        assert!((rings[0] - 0.3162).abs() < 1e-3);
        assert!((rings[9] - 0.0513).abs() < 1e-3);
        // unutrašnja polovina poluprečnika: četvrtina površine, pola tačaka
        let near = (0..1_000)
            .filter(|&i| {
                let p = no_root((f64::from(i) + 0.5) / 1e3, 0.0);
                p[0] < 0.5
            })
            .count();
        assert_eq!(near, 500);
    }

    /// Hi-kvadrat sa stalnim semenom: 80 polja je 79 stepeni slobode, i
    /// ravnomeran izbor pređe 123,6 jednom u hiljadu.
    #[test]
    fn long_run() {
        let n = 400_000;
        let chi = |points: Vec<Vec<f64>>| -> f64 {
            let mut count = [[0.0; SECTORS]; RINGS];
            for point in &points {
                let (ring, sector) = field(point);
                count[ring][sector] += 1.0;
            }
            let want = n as f64 / 80.0;
            count
                .iter()
                .flatten()
                .map(|c| (c - want).powi(2) / want)
                .sum()
        };
        for (name, run) in SOLUTIONS {
            let got = chi(run(2026, UNIT, n));
            assert!(got < 123.6, "{name}: {got}");
        }
        // Isti test prečicu obara bez dileme: ulaz su kvadrati udaljenosti.
        let wrong = angle_root::Solution::with_seed(1.0, 0.0, 0.0, 2026);
        let squared = (0..n).map(|_| {
            let p = wrong.rand_point();
            let r = p[0].hypot(p[1]);
            vec![p[0] * r, p[1] * r]
        });
        assert!(chi(squared.collect()) > 100_000.0);
    }

    /// Najveći krug, najdalji centar i vrlo mali krug. Tačka sme da izađe
    /// najviše za zaokruživanje koordinate.
    #[test]
    fn stays_inside() {
        let far = 1e7;
        let circles: [Circle; 6] = [
            (1.0, 0.0, 0.0),
            (1e8, far, -far),
            (1e8, -far, far),
            (0.01, 0.0, 0.0),
            (0.01, far, far),
            (3.5, -2.25, 7.5),
        ];
        for circle in circles {
            let (r, x, y) = circle;
            let slack = 1e-15 * (r + x.abs() + y.abs());
            for (name, run) in SOLUTIONS {
                for p in run(478, circle, 30_000) {
                    assert_eq!(p.len(), 2);
                    let d = (p[0] - x).hypot(p[1] - y);
                    assert!(d <= r + 4.0 * slack, "{name}: {circle:?} {p:?}");
                }
            }
        }
    }

    /// Ivice ulaza: nule, i najveći broj manji od jedan.
    #[test]
    fn borders() {
        let top = 1.0 - f64::EPSILON / 2.0;
        for (name, place) in places() {
            for (u, v) in [(0.0, 0.0), (0.0, top), (top, 0.0), (top, top), (0.5, 0.5)] {
                match place(u, v) {
                    Some(p) => assert!(p[0].hypot(p[1]) <= 1.0 + 1e-15, "{name}"),
                    None => assert_eq!(name, "rejection"),
                }
            }
        }
        // sredina kvadrata je centar kruga, bez deljenja nule nulom
        let [(_, reject), _, (_, disc)] = places();
        assert_eq!(reject(0.5, 0.5), Some(vec![0.0, 0.0]));
        assert_eq!(disc(0.5, 0.5), Some(vec![0.0, 0.0]));
        // dodirna tačka kvadrata i kruga pripada krugu
        assert_eq!(reject(0.0, 0.5), Some(vec![-1.0, 0.0]));
    }

    /// Koliko pokušaja treba odbacivanju: 4/π u proseku.
    #[test]
    fn attempts() {
        // Pokušaji se broje istim generatorom, pokušaj po pokušaj.
        let circle = rejection::Solution::with_seed(1.0, 0.0, 0.0, 7);
        let mut state = 7_u64;
        let mut unit = || {
            state = state.wrapping_add(0x9E37_79B9_7F4A_7C15);
            let mut z = state;
            z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
            z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
            z ^= z >> 31;
            (z >> 11) as f64 / (1_u64 << 53) as f64
        };
        let (n, mut tries, mut longest) = (100_000, 0, 0);
        for _ in 0..n {
            let mut here = 0;
            let point = loop {
                here += 1;
                let (u, v) = (unit(), unit());
                if let Some(point) = circle.place(u, v) {
                    break point;
                }
            };
            assert_eq!(point, circle.rand_point());
            tries += here;
            longest = longest.max(here);
        }
        let average = f64::from(tries) / f64::from(n);
        assert!((average - 4.0 / std::f64::consts::PI).abs() < 0.01);
        assert!((5..=15).contains(&longest), "{longest}");
    }

    /// Primeri sa stranice, na dve decimale; isti generator je u `problem.js`.
    #[test]
    fn page_example() {
        let want = [
            [[-0.02, -1.07], [1.46, -2.67], [2.37, -0.39], [0.67, -2.37]],
            [[0.01, -0.90], [1.49, -0.88], [1.30, -2.92], [2.36, -0.22]],
            [[-0.01, -1.05], [-0.25, -2.37], [2.57, -0.17], [1.36, -2.63]],
        ];
        for ((name, run), want) in SOLUTIONS.into_iter().zip(want) {
            for (got, want) in run(7031, (2.0, 1.0, -1.0), 4).iter().zip(want) {
                assert!((got[0] - want[0]).abs() < 0.0051, "{name}: {got:?}");
                assert!((got[1] - want[1]).abs() < 0.0051, "{name}: {got:?}");
            }
        }
    }

    /// `new` sam uzima seme, pa dva kruga ne daju iste tačke.
    #[test]
    fn new_is_seeded() {
        let draw = || {
            let circle = angle_root::Solution::new(1.0, 0.0, 0.0);
            (0..4).map(|_| circle.rand_point()).collect::<Vec<_>>()
        };
        assert_ne!(draw(), draw());
    }
}
