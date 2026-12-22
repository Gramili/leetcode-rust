//! Brojanje vrednosti: bira se koja vrednost dolazi, a ne koji primerak.
//! Vreme O(n · d · K), dodatna memorija O(n).

pub fn permute_unique(mut nums: Vec<i32>) -> Vec<Vec<i32>> {
    /// Na sledeće mesto dolazi redom svaka vrednost koje još ima.
    fn extend(
        left: &mut [(i32, usize)], // vrednost i koliko je još ostalo
        n: usize,
        chosen: &mut Vec<i32>,
        found: &mut Vec<Vec<i32>>,
    ) {
        if chosen.len() == n {
            found.push(chosen.clone());
            return;
        }
        for k in 0..left.len() {
            let (value, count) = left[k];
            // Svi primerci ove vrednosti su već potrošeni.
            if count == 0 {
                continue;
            }
            left[k].1 -= 1;
            chosen.push(value);
            extend(left, n, chosen, found);
            // Vrati potrošeni primerak, pa probaj sledeću vrednost.
            chosen.pop();
            left[k].1 += 1;
        }
    }

    // Posle sortiranja su jednaki zajedno, pa se grupe lako prebroje.
    nums.sort_unstable();
    let mut left: Vec<(i32, usize)> = nums
        .chunk_by(|a, b| a == b)
        .map(|group| (group[0], group.len()))
        .collect();

    let mut found = Vec::new();
    let mut chosen = Vec::with_capacity(nums.len());
    extend(&mut left, nums.len(), &mut chosen, &mut found);
    found
}
