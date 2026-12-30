//! Svaki niz postane skup bitova, a presek je operacija AND nad njima.

/// Vreme O(m + n), dodatna memorija O(1): dva puta po 16 brojeva.
pub fn intersection(nums1: Vec<i32>, nums2: Vec<i32>) -> Vec<i32> {
    // Iz zadatka: vrednosti su od 0 do 1000, a u u64 ih staje 64.
    const WORDS: usize = 1000 / 64 + 1;

    let to_bits = |nums: Vec<i32>| {
        let mut set = [0_u64; WORDS];
        for x in nums {
            let x = x as usize;
            // Ponovljen broj uključi bit koji je već uključen.
            set[x / 64] |= 1 << (x % 64);
        }
        set
    };
    let (a, b) = (to_bits(nums1), to_bits(nums2));

    let mut answer = Vec::new();
    for (word, (x, y)) in a.iter().zip(&b).enumerate() {
        // Ostaju samo bitovi uključeni u oba: 64 vrednosti odjednom.
        let mut common = x & y;
        while common != 0 {
            // Mesto najnižeg uključenog bita je broj iz preseka.
            answer.push(word as i32 * 64 + common.trailing_zeros() as i32);
            // Ugasi taj bit, pa je sledeći na redu.
            common &= common - 1;
        }
    }
    answer
}
