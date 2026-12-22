//! Uredi niz, pa nađi prvo mesto na kom ne stoji njegov redni broj.

/// Posle uređivanja na mestu i stoji baš i, sve do prve rupe.
pub fn missing_number(mut nums: Vec<i32>) -> i32 {
    nums.sort_unstable();
    // do rupe se broj i mesto slažu, a od nje je svaki broj veći za 1
    let gap = nums.iter().zip(0..).position(|(&x, i)| x != i);
    // rupe nema: tu su svi od 0 do n - 1, pa nedostaje n
    gap.unwrap_or(nums.len()) as i32
}
