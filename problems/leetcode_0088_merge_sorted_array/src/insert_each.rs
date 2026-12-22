//! Svaki broj drugog niza umetni na njegovo mesto u prvom.
//! Vreme O(m · n), dodatna memorija O(1).

pub fn merge(nums1: &mut Vec<i32>, m: i32, nums2: &mut Vec<i32>, _n: i32) {
    // Koliko je mesta u nums1 trenutno popunjeno.
    let mut filled = m as usize;

    for &x in nums2.iter() {
        // Popunjeni deo je uređen, pa se mesto nalazi polovljenjem. Iza
        // jednakih brojeva, da bi se što manje njih pomeralo.
        let at = nums1[..filled].partition_point(|&y| y <= x);

        // Sve od tog mesta ide za jedno udesno. Ovo je skupi deo: u
        // najgorem slučaju se pomeri svih m brojeva, i to n puta.
        nums1.copy_within(at..filled, at + 1);
        nums1[at] = x;
        filled += 1;
    }
}
