//! Jedan indeks čita ceo niz, a drugi upisuje samo nove vrednosti.
//! Vreme O(n), dodatna memorija O(1).

pub fn remove_duplicates(nums: &mut Vec<i32>) -> i32 {
    // Prvi broj nema prethodnika, pa sigurno ostaje na svom mestu.
    // Zadatak garantuje da niz nije prazan.
    let mut write = 1;
    let mut previous = nums[0];

    for read in 1..nums.len() {
        let value = nums[read];

        // Upiši uvek, i bez pitanja. Mesto write je već pročitano,
        // pa se ništa ne gubi.
        nums[write] = value;

        // Upis važi samo ako je vrednost nova: true je 1, false je 0.
        // Ako mesto ne napreduje, sledeći upis ide preko ovog.
        write += usize::from(value != previous);
        previous = value;
    }

    write as i32
}
