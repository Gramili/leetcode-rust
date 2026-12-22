//! Vraćanje unazad zamenama: levo je izabrano, desno preostalo.
//! Vreme O(n · n!), dodatna memorija O(n).

pub fn permute(mut nums: Vec<i32>) -> Vec<Vec<i32>> {
    /// Levo od mesta from je izabrano; od njega nadesno se tek bira.
    fn arrange(
        nums: &mut Vec<i32>,
        from: usize, // prvo mesto o kom se još odlučuje
        found: &mut Vec<Vec<i32>>,
    ) {
        // Poslednji broj nema sa kim da se zameni, pa je redosled gotov.
        if from + 1 >= nums.len() {
            found.push(nums.clone());
            return;
        }
        for i in from..nums.len() {
            // Za i == from broj ostaje gde jeste: i to je jedan izbor.
            nums.swap(from, i); // dovedi izabranog
            arrange(nums, from + 1, found);
            nums.swap(from, i); // vrati kako je bilo
        }
    }

    // Broj redosleda se zna unapred: n!.
    let mut found = Vec::with_capacity((1..=nums.len()).product());
    arrange(&mut nums, 0, &mut found);
    found
}
