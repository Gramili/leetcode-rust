//! LeetCode 474: Ones and Zeroes.
//! https://leetcode.com/problems/ones-and-zeroes/
//!
//! Dati su tekstovi od nula i jedinica. Koliko najviše njih može da se
//! izabere, a da svi izabrani zajedno imaju najviše `m` nula i najviše `n`
//! jedinica. Tekstova je od 1 do 600, svaki ima od 1 do 100 znakova, a `m` i
//! `n` su od 1 do 100.

pub mod in_place;
pub mod layers;
pub mod search;

pub type Solution = fn(Vec<String>, i32, i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("search", search::find_max_form),
    ("layers", layers::find_max_form),
    ("in_place", in_place::find_max_form),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(strs: &[&str], m: i32, n: i32, expected: i32) {
        let strs: Vec<String> = strs.iter().map(|s| s.to_string()).collect();
        for (name, solve) in SOLUTIONS {
            let got = solve(strs.clone(), m, n);
            assert_eq!(got, expected, "{name}: {strs:?}, {m}, {n}");
        }
    }

    /// Isto, bez obične rekurzije: ona za ovakve ulaze traje predugo.
    fn check_without_search(strs: &[String], m: i32, n: i32, expected: i32) {
        for (name, solve) in SOLUTIONS.into_iter().filter(|s| s.0 != "search") {
            let got = solve(strs.to_vec(), m, n);
            assert_eq!(got, expected, "{name}: {} tekstova, {m}, {n}", strs.len());
        }
    }

    fn sizes(strs: &[String]) -> Vec<(i32, i32)> {
        let count = |s: &String, c| s.chars().filter(|x| *x == c).count() as i32;
        strs.iter()
            .map(|s| (count(s, '0'), count(s, '1')))
            .collect()
    }

    /// Nezavisan uzor: svaki podskup tekstova, bez ikakvog računa unapred.
    fn by_definition(strs: &[String], m: i32, n: i32) -> i32 {
        let sizes = sizes(strs);
        (0_u32..1 << strs.len())
            .filter(|mask| {
                let (mut zeros, mut ones) = (0, 0);
                for (i, (z, o)) in sizes.iter().enumerate() {
                    if mask >> i & 1 == 1 {
                        zeros += z;
                        ones += o;
                    }
                }
                zeros <= m && ones <= n
            })
            .map(u32::count_ones)
            .max()
            .unwrap() as i32
    }

    /// Uzor za velike ulaze, drugačiji račun: za svaki broj izabranih i
    /// svaki broj nula, sa koliko najmanje jedinica to može.
    fn by_fewest_ones(strs: &[String], m: i32, n: i32) -> i32 {
        let far = i32::MAX / 2;
        let mut least = vec![vec![0; m as usize + 1]];
        for (z, o) in sizes(strs) {
            least.push(vec![far; m as usize + 1]);
            for count in (1..least.len()).rev() {
                for zeros in z..=m {
                    let with = least[count - 1][(zeros - z) as usize] + o;
                    let cell = &mut least[count][zeros as usize];
                    *cell = with.min(*cell);
                }
            }
            // više od m + n tekstova nikad ne staje
            least.truncate((m + n) as usize + 1);
        }
        least.iter().rposition(|row| row[m as usize] <= n).unwrap() as i32
    }

    fn random() -> impl FnMut(usize) -> usize {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        move |limit| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) as usize % limit
        }
    }

    fn text(below: &mut impl FnMut(usize) -> usize, longest: usize) -> String {
        (0..=below(longest))
            .map(|_| if below(2) == 0 { '0' } else { '1' })
            .collect()
    }

    #[test]
    fn leetcode_examples() {
        check(&["10", "0001", "111001", "1", "0"], 5, 3, 4);
        check(&["10", "0", "1"], 1, 1, 2);
    }

    #[test]
    fn borders() {
        check(&["0"], 1, 1, 1);
        check(&["00"], 1, 1, 0); // jedan tekst, a ne staje
        check(&["11", "00"], 1, 1, 0);
        check(&["0", "0", "0"], 2, 100, 2); // jedinice ne pomažu
        check(&["1", "1", "1"], 100, 2, 2);
        check(&["1"], 1, 5, 1); // naviše bi isti tekst ušao pet puta
        check(&["0"], 5, 1, 1);
        check(&["01"], 5, 5, 1);
        check(&["01", "000", "111", "1"], 3, 4, 3); // najkraći prvo daje 2
        check(&["0", "0", "1", "1"], 2, 2, 4);
    }

    #[test]
    fn every_small_input() {
        // svi skupovi od tri teksta dužine do dva, i sve male granice
        let texts = ["0", "1", "00", "01", "10", "11"];
        for a in texts {
            for b in texts {
                for c in texts {
                    let strs = [a, b, c];
                    let owned: Vec<String> = strs.iter().map(|s| s.to_string()).collect();
                    for m in 1..=4 {
                        for n in 1..=4 {
                            let expected = by_definition(&owned, m, n);
                            assert_eq!(by_fewest_ones(&owned, m, n), expected);
                            check(&strs, m, n, expected);
                        }
                    }
                }
            }
        }
    }

    #[test]
    fn small_random() {
        let mut below = random();
        for round in 0..500 {
            let longest = [2, 5, 12][round % 3];
            let strs: Vec<String> = (0..=below(10)).map(|_| text(&mut below, longest)).collect();
            let (m, n) = (1 + below(16) as i32, 1 + below(16) as i32);
            let expected = by_definition(&strs, m, n);
            let views: Vec<&str> = strs.iter().map(String::as_str).collect();
            check(&views, m, n, expected);
        }
    }

    #[test]
    fn large_random() {
        let mut below = random();
        for round in 0..12 {
            let longest = [1, 3, 10, 100][round % 4];
            let strs: Vec<String> = (0..600 - below(50))
                .map(|_| text(&mut below, longest))
                .collect();
            let (m, n) = (100 - below(30) as i32, 100 - below(30) as i32);
            check_without_search(&strs, m, n, by_fewest_ones(&strs, m, n));
        }
    }

    #[test]
    fn largest_inputs() {
        // najveći mogući odgovor: 100 nula i 100 jedinica, svaka za sebe
        let single: Vec<String> = (0..600).map(|i| (i % 2).to_string()).collect();
        check_without_search(&single, 100, 100, 200);
        let long = vec!["01".repeat(50); 600];
        check_without_search(&long, 100, 100, 2);
        check_without_search(&long, 49, 100, 0);
        let zeros = vec!["0".repeat(100); 600];
        check_without_search(&zeros, 100, 1, 1);
        check_without_search(&zeros, 99, 100, 0);
    }
}
