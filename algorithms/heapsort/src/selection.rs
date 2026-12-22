//! Sortiranje izborom: nađi najveći, stavi ga na kraj, pa ponovi.
//! Vreme O(n²) za svaki ulaz, memorija O(1).

pub fn sort<T: Ord>(v: &mut [T]) {
    // Uređeni deo raste s kraja: od end nadesno je sve gotovo.
    for end in (1..v.len()).rev() {
        // Najveći među prvih end + 1 traži se svaki put iz početka.
        let mut largest = 0;
        for i in 1..=end {
            if v[i] > v[largest] {
                largest = i;
            }
        }
        v.swap(largest, end);
    }
}
