//! Od poslednjeg mesta ka prvom: može li ovde da dođe malo veći broj?
//! Vreme O(n²), dodatna memorija O(1).

pub fn next_permutation(nums: &mut Vec<i32>) {
    // Što je mesto dalje od početka, promena na njemu manje uvećava niz.
    for i in (0..nums.len()).rev() {
        // Od brojeva iza njega dolaze u obzir samo veći, i to najmanji.
        let larger = (i + 1..nums.len())
            .filter(|&j| nums[j] > nums[i])
            .min_by_key(|&j| nums[j]);

        if let Some(j) = larger {
            nums.swap(i, j);
            // Niz je već porastao, pa ostatak treba da bude što manji.
            nums[i + 1..].sort_unstable();
            return;
        }
    }

    // Nijedno mesto ne može da poraste: ovo je bio poslednji redosled.
    nums.sort_unstable();
}
