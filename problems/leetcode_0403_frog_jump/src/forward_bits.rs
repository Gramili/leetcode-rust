//! Unapred, samo sa dostignutih kamenova; dužine skokova su bitovi.

/// Svaki kamen pamti kojim se skokovima do njega stiže, i najduži od njih.
pub fn can_cross(stones: Vec<i32>) -> bool {
    let n = stones.len();
    // na kamen i se ne stiže skokom dužim od i: po kamenu je dosta n bitova
    let words = n / 64 + 1;
    let mut came = vec![0_u64; n * words];
    let mut longest = vec![0_usize; n];
    let mut allowed = vec![0_u64; words];
    // „stiglo se skokom 0“: sledeći sme da bude samo 1
    came[0] = 1;
    let mut farthest = 0;
    for from in 0..n - 1 {
        // dovde niko nije stigao, a ni preko ovog kamena
        if from > farthest {
            return false;
        }
        let top = longest[from] + 1;
        let row = &came[from * words..][..words];
        // isti, za jedan duži i za jedan kraći: ceo red odjednom
        for w in 0..=top / 64 {
            allowed[w] = row[w] | row[w] << 1 | row[w] >> 1;
            // bit sa ivice prelazi u susednu reč
            if w > 0 {
                allowed[w] |= row[w - 1] >> 63;
            }
            if w + 1 < words {
                allowed[w] |= row[w + 1] << 63;
            }
        }
        for to in from + 1..n {
            let gap = (stones[to] - stones[from]) as usize;
            if gap > top {
                break; // i svi dalji kamenovi su predaleko
            }
            // dovoljno blizu, ali te dužine možda nema
            if allowed[gap / 64] >> (gap % 64) & 1 == 1 {
                came[to * words + gap / 64] |= 1 << (gap % 64);
                longest[to] = longest[to].max(gap);
                farthest = farthest.max(to);
            }
        }
        if farthest == n - 1 {
            return true;
        }
    }
    false
}
