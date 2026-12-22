//! Kante po vrednosti: n brojeva deli opseg [min, max] na n − 1 razmaka,
//! pa je najveći bar range / (n − 1) (golubiji princip). Kante su uže od
//! toga, pa najveći razmak ne može biti unutar jedne, i dovoljno je
//! pamtiti najmanji i najveći broj u svakoj. Vreme O(n), memorija O(n).

pub fn maximum_gap(nums: Vec<i32>) -> i32 {
    let n = nums.len();
    if n < 2 {
        return 0;
    }
    // Najmanji i najveći broj, u jednom prolazu.
    let (lo, hi) = nums
        .iter()
        .fold((i32::MAX, i32::MIN), |(lo, hi), &x| (lo.min(x), hi.max(x)));
    // Razlika ne staje uvek u i32, ali u u32 staje.
    let range = hi.abs_diff(lo);
    // Svi su jednaki: svaki razmak je 0.
    if range == 0 {
        return 0;
    }
    // Širina kante je range / (n − 1), zaokruženo naviše. Dva broja iz
    // iste kante se razlikuju najviše za width − 1, a to je manje od
    // range / (n − 1), dakle i od najvećeg razmaka.
    let width = range.div_ceil(n as u32 - 1);
    // Kanta k prima udaljenosti od k · width do (k + 1) · width − 1.
    // Kanti je najviše n: range / width ≤ n − 1.
    let count = (range / width) as usize + 1;
    // (najmanji, najveći) u kanti; prazna je (u32::MAX, 0), pa min i
    // max rade i bez provere da li je kanta prazna.
    let mut buckets = vec![(u32::MAX, 0u32); count];
    for &x in &nums {
        // Udaljenost od lo je nenegativna i staje u u32.
        let d = x.abs_diff(lo);
        let (min, max) = &mut buckets[(d / width) as usize];
        *min = (*min).min(d);
        *max = (*max).max(d);
    }
    // Najveći razmak je između dve neprazne kante, preko praznih:
    // najmanji broj kante minus najveći broj prethodne neprazne.
    let (mut best, mut prev) = (0, 0);
    for &(min, max) in &buckets {
        // Bez grananja: prazna kanta daje razmak 0 i ne pomera prev.
        // Kante su prazne nasumično, pa bi skok često bio pogrešno
        // predviđen.
        let full = min <= max;
        best = best.max(if full { min - prev } else { 0 });
        prev = if full { max } else { prev };
    }
    best as i32
}
