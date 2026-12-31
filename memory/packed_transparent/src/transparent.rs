// Obećano: u memoriji je isto što i `u32` u njemu.
#[repr(transparent)]
pub struct Cents(pub u32);

pub fn wrap(items: &[u32]) -> &[Cents] {
    let start = items.as_ptr().cast::<Cents>();
    // SAFETY: `Cents` ima isti raspored kao `u32`, svaka vrednost
    // je ispravna, a pogled traje koliko i `items`.
    unsafe { std::slice::from_raw_parts(start, items.len()) }
}

pub fn run(nums: &[u32]) -> String {
    let own = nums.to_vec();
    let cents = wrap(&own);
    let sum: u32 = cents.iter().map(|c| c.0).sum();
    let same = cents.as_ptr().addr() == own.as_ptr().addr();
    format!("{sum} {same}")
}
