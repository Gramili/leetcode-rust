//! Skini sa kraja brojeve jednake prvom, pa nađi prekid polovljenjem.
//! Vreme O(n) u najgorem slučaju, obično O(log n). Memorija O(1).

pub fn find_min(nums: Vec<i32>) -> i32 {
    let first = nums[0];

    // Iza prekida broj jednak prvom sme da stoji samo na samom kraju.
    // Taj kraj se skida, dok je dug po 16 brojeva: XOR je nula samo za
    // jednake, a OR skupi sve razlike u jedan broj.
    let mut end = nums.len();
    for tail in nums.rchunks_exact(16) {
        if tail.iter().fold(0, |diff, &x| diff | (x ^ first)) != 0 {
            break;
        }
        end -= 16;
    }

    // Ostatak kraja se skida broj po broj. Ako su svi isti, ostaje prvi.
    let end = nums[..end]
        .iter()
        .rposition(|&x| x != first)
        .map_or(1, |i| i + 1);
    let rest = &nums[..end];

    // Sada su iza prekida svi strogo manji od prvog, a ispred nijedan.
    // Granicu nalazi polovljenje, kao kad duplikata nema.
    let pivot = rest.partition_point(|&x| x >= first);
    rest.get(pivot).copied().unwrap_or(first)
}
