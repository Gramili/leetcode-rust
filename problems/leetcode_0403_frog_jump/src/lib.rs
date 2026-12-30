//! LeetCode 403: Frog Jump.
//! https://leetcode.com/problems/frog-jump/
//!
//! Žaba prelazi reku skačući samo unapred, sa kamena na kamen. Prvi skok je
//! dužine 1, a svaki sledeći je za jedan kraći, isti ili za jedan duži od
//! prethodnog. Kamenova je od 2 do 2000, mesta su od 0 do 2^31 - 1, strogo
//! rastu i prvo je 0. Može li da stane na poslednji kamen?

pub mod forward_bits;
pub mod memo;
pub mod plain_recursion;
pub mod table;

pub type Solution = fn(Vec<i32>) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 4] = [
    ("plain_recursion", plain_recursion::can_cross),
    ("memo", memo::can_cross),
    ("table", table::can_cross),
    ("forward_bits", forward_bits::can_cross),
];

/// Brzina žabe raste od 1, a zatim dolazi gusto poređano kamenje. Poslednji
/// kamen je na dozvoljenom razmaku za svoj redni broj, a ipak predaleko.
pub fn ramp_then_dense(n: usize, ramp: usize) -> Vec<i32> {
    let mut stones = vec![0];
    for jump in 1..=ramp as i32 {
        stones.push(stones[stones.len() - 1] + jump);
    }
    while stones.len() < n - 1 {
        stones.push(stones[stones.len() - 1] + 1);
    }
    stones.push(stones[stones.len() - 1] + n as i32 - 1);
    stones
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::BTreeSet;

    fn check(stones: &[i32], expected: bool) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(stones.to_vec()), expected, "{name}: {stones:?}");
        }
    }

    /// Bez spore rekurzije, za ulaze na kojima ona ne bi stigla.
    fn check_fast(stones: &[i32], expected: bool) {
        for (name, solve) in &SOLUTIONS[1..] {
            assert_eq!(solve(stones.to_vec()), expected, "{name}");
        }
    }

    /// Uzor: skup stanja (mesto, skok) se širi dok ima novih, u i64.
    fn expected(stones: &[i32]) -> bool {
        let places: BTreeSet<i64> = stones.iter().map(|&s| s.into()).collect();
        let mut seen = BTreeSet::from([(0_i64, 0_i64)]);
        let mut open = vec![(0, 0)];
        while let Some((place, jump)) = open.pop() {
            for next in [jump - 1, jump, jump + 1] {
                let state = (place + next, next);
                if next > 0 && places.contains(&state.0) && seen.insert(state) {
                    open.push(state);
                }
            }
        }
        let last = i64::from(stones[stones.len() - 1]);
        seen.iter().any(|&(place, _)| place == last)
    }

    fn random() -> impl FnMut(u64) -> u64 {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        move |limit| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) % limit
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[0, 1, 3, 5, 6, 8, 12, 17], true);
        check(&[0, 1, 2, 3, 4, 8, 9, 11], false);
    }

    #[test]
    fn first_jump_is_one() {
        check(&[0, 1], true);
        check(&[0, 2], false);
        check(&[0, 2, 3, 4], false);
        check(&[0, i32::MAX], false);
        // i drugi skok je još ograničen: 1 ili 2
        check(&[0, 1, 4], false);
        check(&[0, 1, 3], true);
    }

    /// Do kraja opsega: razlika mesta staje, a do takvih se ionako ne stiže.
    #[test]
    fn places_near_the_limit() {
        check(&[0, 1, i32::MAX], false);
        check(&[0, 1, 2, i32::MAX - 1, i32::MAX], false);
        let mut stones: Vec<i32> = (0..1_000).map(|i| i * (i + 1) / 2).collect();
        stones.extend(i32::MAX - 999..=i32::MAX);
        check(&stones, false);
    }

    /// Svi rastući nizovi od nule sa mestima do 13: ima ih 2^13.
    #[test]
    fn every_small_river() {
        for mask in 1..1_u32 << 13 {
            let mut stones = vec![0];
            stones.extend((1..=13).filter(|p| mask >> (p - 1) & 1 == 1));
            check(&stones, expected(&stones));
        }
    }

    #[test]
    fn random_rivers() {
        let mut below = random();
        let (mut yes, mut no) = (0, 0);
        for _ in 0..20_000 {
            let n = 2 + below(24) as usize;
            let widest = 1 + below(4);
            let mut stones = vec![0, 1];
            while stones.len() < n {
                let step = 1 + below(widest) as i32;
                stones.push(stones[stones.len() - 1] + step);
            }
            let answer = expected(&stones);
            check(&stones, answer);
            if answer { yes += 1 } else { no += 1 }
        }
        assert!(yes > 2_000 && no > 2_000, "{yes} {no}");
    }

    /// Tvrdnja iz teksta: na kamen i se ne stiže skokom dužim od i.
    #[test]
    fn jump_is_at_most_the_index() {
        let mut below = random();
        for _ in 0..2_000 {
            let mut stones = vec![0, 1];
            for _ in 0..below(30) {
                let step = 1 + below(4) as i32;
                stones.push(stones[stones.len() - 1] + step);
            }
            let mut seen = BTreeSet::from([(0_usize, 0_i32)]);
            for at in 0..stones.len() {
                let here: Vec<i32> = seen.iter().filter(|s| s.0 == at).map(|s| s.1).collect();
                for jump in here {
                    assert!(jump as usize <= at);
                    for next in jump - 1..=jump + 1 {
                        if let Ok(to) = stones.binary_search(&(stones[at] + next))
                            && next > 0
                        {
                            seen.insert((to, next));
                        }
                    }
                }
            }
        }
    }

    #[test]
    fn largest_inputs() {
        // svi uzastopni: uvek može, skokovima od 1
        let dense: Vec<i32> = (0..2_000).collect();
        check_fast(&dense, true);
        // najbrže ubrzavanje: 0, 1, 3, 6, 10, ...
        let growing: Vec<i32> = (0..2_000).map(|i| i * (i + 1) / 2).collect();
        check(&growing, true);
        // jedan pomeren kamen prekida jedini put
        let mut broken = growing.clone();
        broken[1_500] += 2;
        check(&broken, false);
        // gusto kamenje, a poslednji nedostižan
        for ramp in [0, 1, 40, 62, 200, 1_000] {
            let stones = ramp_then_dense(2_000, ramp);
            assert_eq!(stones.len(), 2_000);
            check_fast(&stones, expected(&stones));
        }
        assert!(!expected(&ramp_then_dense(2_000, 0)));
    }

    /// Kolika je dužina reči ne sme da se vidi: skokovi oko 63, 64 i 65.
    #[test]
    fn jumps_across_words() {
        let mut below = random();
        for _ in 0..200 {
            let mut stones = ramp_then_dense(420, 55 + below(80) as usize);
            stones.pop();
            let last = stones[stones.len() - 1];
            stones.push(last + 1 + below(200) as i32);
            stones.retain(|&s| s == 0 || s == 1 || s % 7 != 3 || s == last);
            check_fast(&stones, expected(&stones));
        }
    }

    /// Brojevi iz teksta: poziva rekurzije i različitih parova na gustom
    /// kamenju čiji je poslednji kamen nedostižan.
    #[test]
    fn counts_from_the_page() {
        use std::collections::HashMap;
        fn calls(
            at: usize,
            jump: i32,
            stones: &[i32],
            known: &mut HashMap<(usize, i32), u64>,
        ) -> u64 {
            if let Some(&count) = known.get(&(at, jump)) {
                return count;
            }
            let mut total = 1;
            for next in (jump - 1).max(1)..=jump + 1 {
                if let Ok(to) = stones.binary_search(&(stones[at] + next)) {
                    total += calls(to, next, stones, known);
                }
            }
            known.insert((at, jump), total);
            total
        }
        for (n, total, pairs) in [
            (20, 10_065, 61),
            (30, 1_681_982, 120),
            (40, 280_765_599, 193),
        ] {
            let mut known = HashMap::new();
            let stones = ramp_then_dense(n, 0);
            assert_eq!(calls(0, 0, &stones, &mut known), total);
            assert_eq!(known.len(), pairs);
        }
    }
}
