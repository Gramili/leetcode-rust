//! Sortiranje spajanjem: broji se dok se dve uređene polovine spajaju.

/// Kad levi broj ode u spoj, ispred njega su već svi manji desni.
pub fn count_smaller(nums: Vec<i32>) -> Vec<i32> {
    let n = nums.len();
    let mut answer = vec![0; n];
    // uz svaku vrednost ide mesto iz ulaza, jer se redosled menja
    let mut from: Vec<(i32, usize)> = nums.into_iter().zip(0..).collect();
    let mut to = from.clone();
    let mut half = 1;
    while half < n {
        let blocks = from.chunks(2 * half).zip(to.chunks_mut(2 * half));
        for (block, out) in blocks {
            // poslednji blok ume da bude kraći, i bez desne polovine
            let (left, right) = block.split_at(half.min(block.len()));
            let (mut i, mut j) = (0, 0);
            for slot in out {
                // kod jednakih ide levi, da ga jednak desni ne uveća
                let take_left = match (left.get(i), right.get(j)) {
                    (Some(l), Some(r)) => l.0 <= r.0,
                    // jedna strana je prazna: ide ono što je ostalo
                    (l, _) => l.is_some(),
                };
                if take_left {
                    // desnih je već otišlo j, i svi su manji
                    answer[left[i].1] += j as i32;
                    *slot = left[i];
                    i += 1;
                } else {
                    *slot = right[j];
                    j += 1;
                }
            }
        }
        std::mem::swap(&mut from, &mut to);
        half *= 2;
    }
    answer
}
