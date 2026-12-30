//! Pokušaj zamene: za svaki susedni par iz nums traži se niz koji mu ne da
//! da zameni mesta. Vreme O(n · L); memorija O(1).

pub fn sequence_reconstruction(nums: Vec<i32>, sequences: Vec<Vec<i32>>) -> bool {
    /// Da li se svi iz `short` nalaze u `long`, i to istim redom.
    fn in_order(short: &[i32], long: &[i32]) -> bool {
        // `any` troši iterator, pa se sledeći traži od mesta gde se stalo
        let mut rest = long.iter();
        short.iter().all(|x| rest.any(|y| y == x))
    }

    // prvo: nums mora da poštuje svaki niz
    let valid = sequences.iter().all(|seq| in_order(seq, &nums));
    // drugo: svaki susedni par mora neki niz da drži u tom redu
    let mut pairs = nums.windows(2);
    valid && pairs.all(|pair| sequences.iter().any(|seq| in_order(pair, seq)))
}
