//! Svi prethodni zbirovi: za svaku boju najmanji među drugim bojama.

/// Pravilo iz zadatka 256 za k boja: k puta po k - 1 poređenja za kuću.
pub fn min_cost_ii(costs: Vec<Vec<i32>>) -> i32 {
    /// Najmanji broj iz dela niza; za prazan deo najveći mogući.
    fn low(sums: &[i32]) -> i32 {
        sums.iter().fold(i32::MAX, |least, &sum| least.min(sum))
    }

    let k = costs[0].len();
    // pre prve kuće ništa nije plaćeno, pa su svi zbirovi nula
    let (mut before, mut now) = (vec![0; k], vec![0; k]);
    for house in &costs {
        for (color, price) in house.iter().enumerate() {
            // sve boje prethodne kuće, osim ove
            let (left, right) = (&before[..color], &before[color + 1..]);
            now[color] = price + low(left).min(low(right));
        }
        // novi zbirovi postaju stari, a stari niz se koristi ponovo
        std::mem::swap(&mut before, &mut now);
    }
    low(&before)
}
