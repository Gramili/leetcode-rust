//! Skloni prvi niz u stranu, pa spajaj od početka.
//! Vreme O(m + n), dodatna memorija O(m).

pub fn merge(nums1: &mut Vec<i32>, m: i32, nums2: &mut Vec<i32>, _n: i32) {
    // Bez ove kopije bi upis na početak pregazio brojeve koji još nisu
    // pročitani.
    let first = nums1[..m as usize].to_vec();

    // Prvi nepročitan broj u svakom od dva niza.
    let (mut i, mut j) = (0, 0);

    for place in nums1.iter_mut() {
        // Iz prvog niza se uzima ako u njemu još ima brojeva i ako je
        // drugi niz potrošen ili nema ništa manje.
        let second_done = j == nums2.len();
        if i < first.len() && (second_done || first[i] <= nums2[j]) {
            *place = first[i];
            i += 1;
        } else {
            *place = nums2[j];
            j += 1;
        }
    }
}
