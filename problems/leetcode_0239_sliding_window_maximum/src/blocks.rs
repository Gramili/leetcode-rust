//! Niz se podeli na blokove dužine k. Prozor zahvata najviše dva, pa mu je
//! najveći broj veći od dva unapred poznata: repa prvog i početka drugog.

/// Vreme O(n), dodatna memorija O(k).
pub fn max_sliding_window(nums: Vec<i32>, k: i32) -> Vec<i32> {
    let k = k as usize;
    let mut result = Vec::with_capacity(nums.len() + 1 - k);
    // tail[j]: najveći od mesta j do kraja tekućeg bloka.
    let mut tail = vec![0; k];
    // Poslednji, nepotpun blok nije početak nijednog prozora.
    for start in (0..=nums.len() - k).step_by(k) {
        let (block, next) = nums[start..].split_at(k);
        let mut top = i32::MIN;
        for (slot, &x) in tail.iter_mut().zip(block).rev() {
            top = top.max(x);
            *slot = top;
        }
        // Prozor koji se poklapa sa blokom.
        result.push(tail[0]);
        // Ostali: u svakom koraku uđe jedan broj iz sledećeg bloka, a
        // rep se skrati za jedan.
        let mut head = i32::MIN;
        result.extend(next.iter().zip(&tail[1..]).map(|(&x, &rest)| {
            head = head.max(x);
            head.max(rest)
        }));
    }
    result
}
