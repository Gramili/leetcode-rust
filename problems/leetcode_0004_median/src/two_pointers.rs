//! Dva pokazivača: spajaj nizove redom, ali stani na sredini.
//! Vreme O(m + n), dodatna memorija O(1).

pub fn find_median_sorted_arrays(nums1: Vec<i32>, nums2: Vec<i32>) -> f64 {
    let total = nums1.len() + nums2.len();

    // i i j su položaji prvih nepročitanih elemenata.
    let (mut i, mut j) = (0, 0);
    // Poslednja dva pročitana, gledano u zajedničkom redosledu.
    let (mut previous, mut current) = (0, 0);

    // Za medijanu je dovoljno stići do elementa na mestu total / 2.
    for _ in 0..=total / 2 {
        previous = current;

        // Iz prvog uzimamo ako ga još ima i ako nije veći od
        // sledećeg u drugom, ili ako je drugi niz potrošen.
        if i < nums1.len() && (j == nums2.len() || nums1[i] <= nums2[j]) {
            current = nums1[i];
            i += 1;
        } else {
            current = nums2[j];
            j += 1;
        }
    }

    if total % 2 == 1 {
        f64::from(current)
    } else {
        // Dva srednja elementa su baš poslednja dva pročitana.
        (f64::from(previous) + f64::from(current)) / 2.0
    }
}
