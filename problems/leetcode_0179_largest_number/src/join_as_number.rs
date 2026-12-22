//! Isto poređenje spojeva, ali računom: ab = a · 10^(broj cifara b) + b.

/// Nijedan tekst se ne pravi dok traje sortiranje.
pub fn largest_number(mut nums: Vec<i32>) -> String {
    // za koliko se mesta pomera broj ispred x: 10 za jednu cifru x,
    // 100 za dve; nula ima jednu cifru, a ilog10 za nju ne postoji
    fn shift(x: u64) -> u64 {
        10_u64.pow(x.checked_ilog10().unwrap_or(0) + 1)
    }

    nums.sort_unstable_by(|&a, &b| {
        // najduži spoj ima 20 cifara i staje u u64, ali ne i u i64
        let (a, b) = (a as u64, b as u64);
        let a_first = a * shift(b) + b;
        let b_first = b * shift(a) + a;
        b_first.cmp(&a_first)
    });
    // najveći je na početku; ako je i on nula, sve su nule
    if nums[0] == 0 {
        return "0".to_string();
    }
    nums.iter().map(i32::to_string).collect()
}
