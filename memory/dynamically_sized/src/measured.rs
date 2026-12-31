use std::fmt::Display;
use std::mem::size_of_val;

pub fn run(n: usize) -> usize {
    let nums: [u32; 9] = [4, 7, 9, 2, 5, 8, 1, 3, 6];
    let (small, big) = (5_u8, 500_u64);

    // Koliko brojeva pripada pogledu, piše samo u pokazivaču.
    let part: &[u32] = &nums[..n];
    let mut total = size_of_val(part);

    // Kod teksta je drugi deo broj bajtova.
    let word: &str = &"prevodilac"[..n];
    total += size_of_val(word);

    // Dva različita tipa iza istog tipa pokazivača.
    let any: &dyn Display = if n > 4 { &big } else { &small };
    total += size_of_val(any);
    total
}
