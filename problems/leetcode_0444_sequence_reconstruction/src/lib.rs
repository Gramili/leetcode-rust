//! LeetCode 444: Sequence Reconstruction.
//! https://leetcode.com/problems/sequence-reconstruction/
//!
//! `nums` je permutacija brojeva od 1 do n, a `sequences` su nizovi izvučeni
//! iz nje. Da li je `nums` jedini najkraći niz koji ih sve sadrži kao
//! podnizove? n i broj nizova su do 10^4, a svih članova zajedno ima do 10^5.
//!
//! Rešenja podnose i niz koji se ne slaže sa `nums` (odgovor je tada
//! `false`), iako novija verzija zadatka garantuje da takvog nema.
//! Pretpostavljeno je da su svi brojevi od 1 do n i da nijedan niz nije
//! prazan.

pub mod adjacent_pairs;
pub mod kahn;
pub mod swap_neighbors;

pub type Solution = fn(Vec<i32>, Vec<Vec<i32>>) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("swap_neighbors", swap_neighbors::sequence_reconstruction),
    ("kahn", kahn::sequence_reconstruction),
    ("adjacent_pairs", adjacent_pairs::sequence_reconstruction),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(nums: &[i32], sequences: &[&[i32]], expected: bool) {
        let owned: Vec<Vec<i32>> = sequences.iter().map(|s| s.to_vec()).collect();
        for (name, solve) in SOLUTIONS {
            let got = solve(nums.to_vec(), owned.clone());
            assert_eq!(got, expected, "{name}: {nums:?} {sequences:?}");
        }
    }

    fn contains(long: &[i32], short: &[i32]) -> bool {
        let mut rest = long.iter();
        short.iter().all(|x| rest.any(|y| y == x))
    }

    /// Po definiciji: isproba sve nizove dužine 0, 1, 2... nad brojevima od 1
    /// do n, i stane na prvoj dužini na kojoj neki sadrži sve zadate.
    fn by_definition(nums: &[i32], sequences: &[Vec<i32>]) -> bool {
        let n = nums.len();
        for length in 0..=n as u32 {
            let mut shortest = Vec::new();
            for code in 0..n.pow(length) {
                let digit = |k| (code / n.pow(k) % n) as i32 + 1;
                let word: Vec<i32> = (0..length).map(digit).collect();
                if sequences.iter().all(|s| contains(&word, s)) {
                    shortest.push(word);
                }
            }
            if !shortest.is_empty() {
                return shortest == [nums];
            }
        }
        // ni jedan niz do dužine n nije dovoljan: nizovi se ne slažu
        false
    }

    /// Broji redoslede svih n brojeva koji poštuju svaki niz: za svaki skup
    /// već poređanih, na koliko se načina do njega stiže.
    fn count_orders(n: usize, sequences: &[Vec<i32>]) -> u64 {
        let mut before = vec![0_usize; n];
        for pair in sequences.iter().flat_map(|s| s.windows(2)) {
            before[pair[1] as usize - 1] |= 1 << (pair[0] - 1);
        }
        let mut ways = vec![0; 1 << n];
        ways[0] = 1;
        for set in 0..1 << n {
            for x in (0..n).filter(|x| set >> x & 1 == 0) {
                if before[x] & !set == 0 {
                    ways[set | 1 << x] += ways[set];
                }
            }
        }
        ways[(1 << n) - 1]
    }

    struct Random(u64);

    impl Random {
        fn below(&mut self, limit: usize) -> usize {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            ((self.0 >> 20) % limit as u64) as usize
        }

        fn permutation(&mut self, n: usize) -> Vec<i32> {
            let mut nums: Vec<i32> = (1..=n as i32).collect();
            for i in (1..n).rev() {
                nums.swap(i, self.below(i + 1));
            }
            nums
        }

        /// Neprazan podniz: svaki član ostaje sa verovatnoćom keep od 8.
        fn part(&mut self, nums: &[i32], keep: usize) -> Vec<i32> {
            loop {
                let mut part = nums.to_vec();
                part.retain(|_| self.below(8) < keep);
                if !part.is_empty() {
                    return part;
                }
            }
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[1, 2, 3], &[&[1, 2], &[1, 3]], false);
        check(&[1, 2, 3], &[&[1, 2]], false);
        check(&[1, 2, 3], &[&[1, 2], &[1, 3], &[2, 3]], true);
        // iz starije verzije teksta
        check(&[4, 1, 5, 2, 6, 3], &[&[5, 2, 6, 3], &[4, 1, 5, 2]], true);
    }

    #[test]
    fn borders() {
        check(&[1], &[&[1]], true);
        check(&[2, 1], &[&[2, 1]], true);
        check(&[2, 1], &[&[2], &[1]], false);
        // broj 2 se nigde ne pominje, pa ga najkraći niz i nema
        check(&[1, 2], &[&[1]], false);
        check(&[1, 2, 3], &[&[1, 3]], false);
        // krajevi su tu, a sredina visi
        check(&[1, 2, 3, 4], &[&[1, 2, 4], &[1, 3, 4]], false);
    }

    #[test]
    fn repeated_pairs() {
        check(&[1, 2, 3], &[&[1, 2], &[1, 2, 3], &[1, 2]], true);
        // dvaput isti par ne sme da zameni onaj koji fali
        check(&[1, 2, 3], &[&[1, 2], &[1, 2]], false);
        check(&[3, 1, 2], &[&[3, 1], &[3, 1], &[3, 2]], false);
    }

    /// Ulazi koje novija verzija zadatka ne dozvoljava.
    #[test]
    fn contradictions() {
        check(&[1, 2], &[&[2, 1]], false);
        check(&[1, 2], &[&[1, 2], &[2, 1]], false);
        check(&[1, 2, 3], &[&[1, 2, 3], &[3, 1]], false);
        check(&[1, 2, 3], &[&[1, 3, 2]], false);
        check(&[1, 2], &[&[1, 2], &[2, 2]], false);
    }

    #[test]
    fn small_by_definition() {
        let mut random = Random(0x9E37_79B9_7F4A_7C15);
        let mut yes = 0;
        for _ in 0..3_000 {
            let n = 1 + random.below(5);
            let nums = random.permutation(n);
            let sequences: Vec<Vec<i32>> = (0..1 + random.below(5))
                .map(|_| random.part(&nums, 5))
                .collect();
            let expected = by_definition(&nums, &sequences);
            yes += usize::from(expected);
            for (name, solve) in SOLUTIONS {
                let got = solve(nums.clone(), sequences.clone());
                assert_eq!(got, expected, "{name}: {nums:?} {sequences:?}");
            }
        }
        assert!((300..2_700).contains(&yes), "{yes}");
    }

    /// Brojanje redosleda; svaki treći ulaz ima niz iz druge permutacije.
    #[test]
    fn random_by_counting() {
        let mut random = Random(0x2545_F491_4F6C_DD1D);
        let mut yes = 0;
        for round in 0..6_000 {
            let n = 1 + random.below(9);
            let nums = random.permutation(n);
            let mut sequences: Vec<Vec<i32>> = (0..1 + random.below(8))
                .map(|_| random.part(&nums, 6))
                .collect();
            if round % 3 == 0 {
                let other = random.permutation(n);
                sequences.push(random.part(&other, 3));
            }
            let agrees = sequences.iter().all(|s| contains(&nums, s));
            let all_named = (1..=n as i32).all(|x| sequences.iter().any(|s| s.contains(&x)));
            let expected = agrees && all_named && count_orders(n, &sequences) == 1;
            yes += usize::from(expected);
            for (name, solve) in SOLUTIONS {
                let got = solve(nums.clone(), sequences.clone());
                assert_eq!(got, expected, "{name}: {nums:?} {sequences:?}");
            }
        }
        assert!((600..5_400).contains(&yes), "{yes}");
    }

    /// Najveća ograničenja: 10^4 brojeva, i 10^5 članova u svim nizovima.
    #[test]
    fn largest() {
        let mut random = Random(0xD1B5_4A32_D192_ED03);
        let nums = random.permutation(10_000);
        let whole = vec![nums.clone()];
        let pairs: Vec<Vec<i32>> = nums.windows(2).map(<[i32]>::to_vec).collect();
        // delovi po deset uzastopnih; 7 i 9991 nemaju zajednički delilac
        let tens: Vec<Vec<i32>> = (0..10_000)
            .map(|i| nums[(i * 7 % 9_991)..][..10].to_vec())
            .collect();
        assert_eq!(tens.iter().map(Vec::len).sum::<usize>(), 100_000);
        for sequences in [whole, pairs, tens] {
            let mut broken = sequences.clone();
            // iz svakog niza se izbaci broj sa sredine
            for seq in &mut broken {
                seq.retain(|&x| x != nums[5_000]);
            }
            broken.retain(|seq| !seq.is_empty());
            broken.push(vec![nums[5_000]]);
            for (name, solve) in &SOLUTIONS[1..] {
                assert!(solve(nums.clone(), sequences.clone()), "{name}");
                assert!(!solve(nums.clone(), broken.clone()), "{name}");
            }
        }
    }
}
