//! Srednji broj nađe gotova metoda, a zatim se saberu udaljenosti do njega.

/// Vreme O(n) i u najgorem slučaju, dodatna memorija O(1).
pub fn min_moves2(mut nums: Vec<i32>) -> i32 {
    // Kad je brojeva paran broj, srednja su dva, i oba su jednako dobra.
    let half = nums.len() / 2;
    // Na mesto half dođe onaj koji bi tu stajao u uređenom nizu.
    let (_, &mut median, _) = nums.select_nth_unstable(half);
    // Razlika je najviše 2·10^9 i staje u i32. Međuzbir samo raste, pa
    // ne može da pređe odgovor, a on po zadatku staje.
    nums.iter().map(|x| (x - median).abs()).sum()
}
