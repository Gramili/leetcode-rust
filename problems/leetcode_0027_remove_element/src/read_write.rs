//! Jedan indeks čita ceo niz, a drugi upisuje samo ono što ostaje.
//! Vreme O(n), dodatna memorija O(1). Redosled ostaje isti.

pub fn remove_element(nums: &mut Vec<i32>, val: i32) -> i32 {
    // Toliko brojeva je do sada zadržano, i tu ide sledeći.
    let mut write = 0;

    for read in 0..nums.len() {
        let value = nums[read];

        // Upiši uvek, i bez pitanja. Mesto write je već pročitano,
        // pa se ništa ne gubi.
        nums[write] = value;

        // Upis važi samo ako broj ostaje: true je 1, false je 0.
        // Ako mesto ne napreduje, sledeći upis ide preko ovog.
        write += usize::from(value != val);
    }

    write as i32
}
