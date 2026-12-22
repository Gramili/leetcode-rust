//! Tri pokazivača: tri uređena niza proizvoda spajaju se u jedan.

/// Pokazivač kaže koji ružan broj sada čeka množenje svojim činiocem.
pub fn nth_ugly_number(n: i32) -> i32 {
    let n = n as usize;
    let mut ugly = Vec::with_capacity(n);
    ugly.push(1);
    let (mut i2, mut i3, mut i5) = (0, 0, 0);
    // trenutni proizvod svakog pokazivača
    let (mut by2, mut by3, mut by5) = (2, 3, 5);
    while ugly.len() < n {
        let next = by2.min(by3).min(by5);
        ugly.push(next);
        // tri zasebna uslova: isti broj ume da stigne iz dva niza
        if by2 == next {
            i2 += 1;
            by2 = 2 * ugly[i2];
        }
        if by3 == next {
            i3 += 1;
            by3 = 3 * ugly[i3];
        }
        if by5 == next {
            i5 += 1;
            by5 = 5 * ugly[i5];
        }
    }
    ugly[n - 1]
}
