//! Podeli pa vladaj: uređen deo odmah daje svoj najmanji, ostali se dele.
//! Vreme O(log n), dodatna memorija O(log n) za pozive.

pub fn find_min(nums: Vec<i32>) -> i32 {
    fn smallest(part: &[i32]) -> i32 {
        let (first, last) = (part[0], part[part.len() - 1]);
        // Bez prekida je deo rastući, pa je prvi najmanji. Ovo pokriva i
        // deo od jednog broja, gde su prvi i poslednji isto mesto.
        if first <= last {
            return first;
        }
        // Prekid je unutra. Posle podele je bar jedna polovina bez
        // prekida, pa se ona reši u prvom sledećem pozivu.
        let (left, right) = part.split_at(part.len() / 2);
        smallest(left).min(smallest(right))
    }
    smallest(&nums)
}
