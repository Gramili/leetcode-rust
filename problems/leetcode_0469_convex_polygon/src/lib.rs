//! LeetCode 469: Convex Polygon (pretplata).
//! https://leetcode.com/problems/convex-polygon/
//!
//! Temena prostog poligona su data redom obilaska, u bilo kom smeru. Vrati
//! da li je konveksan. Temena ima od 3 do 10^4, sva su različita, a
//! koordinate su od -10^4 do 10^4. Tri uzastopna temena smeju da budu na
//! istoj pravoj.

pub mod every_side;
pub mod hull;
pub mod turns;

pub type Solver = fn(Vec<Vec<i32>>) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("every_side", every_side::is_convex),
    ("hull", hull::is_convex),
    ("turns", turns::is_convex),
];

/// Nasumičan konveksan poligon sa tačno n temena. Stranice su mali vektori
/// uređeni po uglu; uz svaki ide i suprotan, pa se krug zatvori. Isti smer
/// sme da se ponovi, i tada nastaju temena na sredini stranice.
pub fn convex(n: usize, below: &mut impl FnMut(usize) -> usize) -> Vec<Vec<i32>> {
    let half = n.div_ceil(2).max(2);
    // Što više stranica, to su kraće, da sve stane u dozvoljene koordinate.
    let reach = (30_000 / half).clamp(3, 2_000);
    loop {
        let mut sides: Vec<(i32, i32)> = (0..half)
            .map(|_| {
                let dx = below(2 * reach + 1) as i32 - reach as i32;
                (dx, below(reach + 1) as i32)
            })
            .map(|(dx, dy)| {
                if dy == 0 {
                    (dx.abs().max(1), 0)
                } else {
                    (dx, dy)
                }
            })
            .collect();
        // Svi su u gornjoj poluravni, pa je vektorski proizvod poredak.
        sides.sort_unstable_by(|a, b| 0.cmp(&(a.0 * b.1 - a.1 * b.0)));
        let (first, last) = (sides[0], sides[half - 1]);
        let wide: i32 = sides.iter().map(|s| s.0.abs()).sum();
        let tall: i32 = sides.iter().map(|s| s.1).sum();
        if first.0 * last.1 == first.1 * last.0 || wide > 19_000 || tall > 19_000 {
            continue;
        }
        let (mut x, mut y) = (0, 0);
        let mut points: Vec<Vec<i32>> = Vec::new();
        for sign in [1, -1] {
            for (dx, dy) in &sides {
                points.push(vec![x, y]);
                (x, y) = (x + sign * dx, y + sign * dy);
            }
        }
        // Bez jednog temena poligon ostaje konveksan.
        if points.len() > n {
            points.pop();
        }
        let shift = |k: usize| {
            let values = points.iter().map(|p| p[k]);
            (values.clone().min().unwrap() + values.max().unwrap()) / 2
        };
        let (cx, cy) = (shift(0), shift(1));
        return points.iter().map(|p| vec![p[0] - cx, p[1] - cy]).collect();
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn poly(points: &[(i32, i32)]) -> Vec<Vec<i32>> {
        points.iter().map(|&(x, y)| vec![x, y]).collect()
    }

    /// Proverava svako rešenje, i isti poligon obrnutim smerom i od drugog
    /// početnog temena.
    fn check(points: &[Vec<i32>], expected: bool) {
        for (name, solve) in SOLUTIONS {
            let mut p = points.to_vec();
            assert_eq!(solve(p.clone()), expected, "{name}: {points:?}");
            p.reverse();
            assert_eq!(solve(p.clone()), expected, "{name}, obrnuto: {points:?}");
            let middle = p.len() / 2;
            p.rotate_left(middle);
            assert_eq!(solve(p), expected, "{name}, pomereno: {points:?}");
        }
    }

    fn cross(a: &[i32], b: &[i32], c: &[i32]) -> i64 {
        let d = |k: usize, p: &[i32], q: &[i32]| i64::from(q[k]) - i64::from(p[k]);
        d(0, a, b) * d(1, a, c) - d(1, a, b) * d(0, a, c)
    }

    /// Dvostruka površina, sa znakom.
    fn area(points: &[Vec<i32>]) -> i64 {
        let next = points.iter().cycle().skip(1);
        let term = |(p, q): (&Vec<i32>, &Vec<i32>)| {
            i64::from(p[0]) * i64::from(q[1]) - i64::from(p[1]) * i64::from(q[0])
        };
        points.iter().zip(next).map(term).sum()
    }

    /// Uzor drugim putem: prost poligon je konveksan tačno kad ima istu
    /// površinu kao omotač svojih temena. Omotač se ovde pravi uvijanjem.
    fn expected(points: &[Vec<i32>]) -> bool {
        let start = points.iter().min().unwrap();
        let mut wrap = vec![start.clone()];
        loop {
            let at = wrap.last().unwrap().clone();
            let mut best = points.iter().find(|p| **p != at).unwrap();
            for p in points {
                let turn = cross(&at, best, p);
                let far = |q: &[i32]| {
                    let d = |k: usize| i64::from(q[k]) - i64::from(at[k]);
                    d(0).pow(2) + d(1).pow(2)
                };
                if turn < 0 || turn == 0 && far(p) > far(best) {
                    best = p;
                }
            }
            if best == start {
                break;
            }
            wrap.push(best.clone());
        }
        area(points).abs() == area(&wrap).abs()
    }

    /// Da li je poligon prost: nesusedne stranice nemaju zajedničku tačku,
    /// a susedne samo zajedničko teme.
    fn simple(p: &[Vec<i32>]) -> bool {
        let n = p.len();
        let on = |a: &[i32], b: &[i32], q: &[i32]| {
            cross(a, b, q) == 0 && (0..2).all(|k| (a[k].min(b[k])..=a[k].max(b[k])).contains(&q[k]))
        };
        for i in 0..n {
            let (a, b) = (&p[i], &p[(i + 1) % n]);
            // Nijedno drugo teme nije na stranici.
            if (0..n).any(|k| k != i && k != (i + 1) % n && on(a, b, &p[k])) {
                return false;
            }
            for j in i + 2..n {
                let (c, d) = (&p[j], &p[(j + 1) % n]);
                let split = |x: i64, y: i64| x.signum() * y.signum() < 0;
                if (j + 1) % n != i
                    && split(cross(a, b, c), cross(a, b, d))
                    && split(cross(c, d, a), cross(c, d, b))
                {
                    return false;
                }
            }
        }
        true
    }

    fn random() -> impl FnMut(usize) -> usize {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        move |limit| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as usize
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&poly(&[(0, 0), (0, 5), (5, 5), (5, 0)]), true);
        check(&poly(&[(0, 0), (0, 10), (10, 10), (10, 0), (5, 5)]), false);
    }

    #[test]
    fn borders() {
        check(&poly(&[(0, 0), (1, 0), (0, 1)]), true);
        // Teme na sredini stranice, i više njih zaredom.
        check(&poly(&[(0, 0), (1, 0), (2, 0), (0, 2)]), true);
        check(&poly(&[(0, 0), (1, 0), (2, 0), (3, 0), (3, 3)]), true);
        // Udubljen četvorougao: strela.
        check(&poly(&[(0, 0), (4, 0), (1, 1), (0, 4)]), false);
        // Početni primer sa stranice.
        let shown = [(3, 0), (6, 0), (6, 4), (3, 5), (0, 4), (1, 2), (0, 0)];
        check(&poly(&shown), false);
        // Bez udubljenog temena je konveksan.
        let rest = [(3, 0), (6, 0), (6, 4), (3, 5), (0, 4), (0, 0)];
        check(&poly(&rest), true);
    }

    /// Poligoni koji nisu prosti, dakle ne mogu da stignu. Stranica navodi
    /// baš ove odgovore.
    #[test]
    fn not_simple() {
        let answers = |points: &[(i32, i32)]| SOLUTIONS.map(|(_, solve)| solve(poly(points)));
        // Zvezda sa pet krakova: svuda isto skretanje, a dva obilaska.
        let star = [(3, 5), (5, 0), (0, 3), (6, 3), (1, 0)];
        assert!(!simple(&poly(&star)));
        assert_eq!(answers(&star), [false, true, true]);
        // Leptir: dve stranice se seku.
        let bow = [(0, 0), (2, 2), (2, 0), (0, 2)];
        assert!(!simple(&poly(&bow)));
        assert_eq!(answers(&bow), [false, true, false]);
        // Put koji se na jednoj stranici vrati, pa opet krene napred.
        let back = [(0, 0), (2, 0), (1, 0), (3, 0), (0, 3)];
        assert!(!simple(&poly(&back)));
        assert_eq!(answers(&back), [true, true, true]);
    }

    /// Najveće koordinate: proizvod i razlika staju u i32. Test se izvršava
    /// sa proverom prelivanja.
    #[test]
    fn largest_coordinates() {
        const M: i32 = 10_000;
        check(&poly(&[(-M, -M), (M, -M), (M, M), (-M, M)]), true);
        check(&poly(&[(-M, -M), (M, -M), (M, M)]), true);
        check(&poly(&[(-M, -M), (M, -M), (1 - M, 1 - M), (-M, M)]), false);
        check(
            &poly(&[(-M, M), (0, M - 1), (M, M), (M, -M), (-M, -M)]),
            false,
        );
        // Skoro prava linija: razlika od jedne jedinice mora da se vidi.
        check(&poly(&[(-M, 0), (0, 1), (M, 0), (0, M)]), false);
        check(&poly(&[(-M, 0), (0, -1), (M, 0), (0, M)]), true);
        check(&poly(&[(-M, 0), (0, 0), (M, 0), (0, M)]), true);
    }

    #[test]
    fn largest_count() {
        let mut below = random();
        let mut points = convex(10_000, &mut below);
        assert_eq!(points.len(), 10_000);
        let fits = |p: &Vec<i32>| p.iter().all(|v| v.abs() <= 10_000);
        assert!(points.iter().all(fits));
        assert!(expected(&points));
        // O(n²) rešenje je na ovolikom ulazu bez optimizacije presporo, pa
        // ovde dobija 1.000 temena. Svih 10.000 proverava merenje.
        check(&convex(1_000, &mut below), true);
        assert!(hull::is_convex(points.clone()));
        assert!(turns::is_convex(points.clone()));
        // Jedno teme povučeno u sredinu.
        points[5_000] = vec![0, 0];
        assert!(!hull::is_convex(points.clone()));
        assert!(!turns::is_convex(points));
    }

    /// Svi prosti poligoni sa 3 do 6 temena na mreži 3 × 3, i sa svim
    /// mogućim temenima na sredini stranice.
    #[test]
    fn exhaustive_small() {
        fn extend(points: &mut Vec<Vec<i32>>, most: usize, seen: &mut [usize; 2]) {
            if points.len() >= 3 && simple(points) {
                let answer = expected(points);
                seen[usize::from(answer)] += 1;
                for (name, solve) in SOLUTIONS {
                    assert_eq!(solve(points.clone()), answer, "{name}: {points:?}");
                }
            }
            if points.len() == most {
                return;
            }
            for cell in 0..9 {
                let p = vec![cell % 3, cell / 3];
                if !points.contains(&p) {
                    points.push(p);
                    extend(points, most, seen);
                    points.pop();
                }
            }
        }
        let mut seen = [0; 2];
        extend(&mut Vec::new(), 6, &mut seen);
        assert!(seen.iter().all(|&count| count > 1_000), "{seen:?}");
    }

    #[test]
    fn random_polygons() {
        let mut below = random();
        for _ in 0..1_500 {
            let n = 3 + below(40);
            let points = convex(n, &mut below);
            assert_eq!(points.len(), n);
            assert!(expected(&points));
            check(&points, true);
        }
        // Temena oko sredine, uređena po uglu: prost poligon, konveksan ili
        // udubljen.
        let mut seen = [0; 2];
        while seen.iter().sum::<usize>() < 3_000 {
            let n = 3 + below(6);
            let spread = [3, 10, 10_000][below(3)];
            let mut next = || below(2 * spread + 1) as i32 - spread as i32;
            let mut points: Vec<Vec<i32>> = (0..n).map(|_| vec![next(), next()]).collect();
            points.sort_by(|a, b| {
                let angle = |p: &[i32]| f64::from(p[1]).atan2(f64::from(p[0]));
                angle(a).total_cmp(&angle(b))
            });
            points.dedup();
            // Sredina mora da bude strogo unutra, inače nije sigurno prost.
            let origin = [0, 0];
            let turns = |i: usize| cross(&origin, &points[i], &points[(i + 1) % points.len()]);
            if points.len() < 3 || (0..points.len()).any(|i| turns(i) <= 0) {
                continue;
            }
            assert!(simple(&points), "{points:?}");
            let answer = expected(&points);
            seen[usize::from(answer)] += 1;
            check(&points, answer);
        }
        assert!(seen.iter().all(|&count| count > 300), "{seen:?}");
    }
}
