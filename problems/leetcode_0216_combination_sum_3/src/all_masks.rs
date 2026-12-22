//! Sve maske: svaki od 512 izbora cifara, pa ostaju samo oni koji valjaju.

/// Izbor je broj od devet bitova: bit `d - 1` kaže da li je uzeta cifra d.
pub fn combination_sum3(k: i32, n: i32) -> Vec<Vec<i32>> {
    let digits = |mask: u32| (1..=9).filter(move |d| mask >> (d - 1) & 1 == 1);
    (0..1_u32 << 9)
        // broj jedinica je broj cifara, i to je najjeftinije pitanje
        .filter(|mask| mask.count_ones() == k as u32)
        .filter(|&mask| digits(mask).sum::<i32>() == n)
        // tek dobra maska se prepiše u spisak cifara
        .map(|mask| digits(mask).collect())
        .collect()
}
