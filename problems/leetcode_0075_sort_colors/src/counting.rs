//! Prebrojavanje: izbroj nule i jedinice, pa ispiši boje redom.
//! Vreme O(n), dodatna memorija O(1).

pub fn sort_colors(nums: &mut Vec<i32>) {
    // Dva broja su dovoljna: dvojke su sve što ostane.
    let zeros = nums.iter().filter(|&&color| color == 0).count();
    let ones = nums.iter().filter(|&&color| color == 1).count();

    // Niz se deli na tri dela tačne dužine.
    let (red, rest) = nums.split_at_mut(zeros);
    let (white, blue) = rest.split_at_mut(ones);

    // Stare vrednosti više nisu potrebne: sve što je o njima trebalo
    // znati, staje u dva broja.
    red.fill(0);
    white.fill(1);
    blue.fill(2);
}
