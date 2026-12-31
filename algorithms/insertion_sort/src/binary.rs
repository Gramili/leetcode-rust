//! Umetanje sa binarnim traženjem mesta i jednim pomeranjem u bloku.
//! Poređenja je O(n log n), ali pomeranja ostaje koliko i inverzija.

pub fn sort<T: Ord + Copy>(v: &mut [T]) {
    for i in 1..v.len() {
        let x = v[i];
        // Prvo mesto u uređenom delu na kom stoji neko veći od x.
        let (mut low, mut high) = (0, i);
        while low < high {
            let mid = low + (high - low) / 2;
            if v[mid] <= x {
                // I jednak ostaje levo: x ide iza njega.
                low = mid + 1;
            } else {
                high = mid;
            }
        }
        // Svi veći odjednom za jedno mesto udesno.
        v.copy_within(low..i, low + 1);
        v[low] = x;
    }
}
