//! Dve granice: gde brojevi prestaju da budu manji, i gde postaju veći.
//! Vreme O(log n), dodatna memorija O(1).

pub fn search_range(nums: Vec<i32>, target: i32) -> Vec<i32> {
    // Koliko je brojeva manjih od traženog? Toliko je i mesto prvog
    // koji nije manji.
    let first = nums.partition_point(|&x| x < target);

    // Na tom mestu može da bude i veći broj, ili kraj niza.
    if nums.get(first) != Some(&target) {
        return vec![-1, -1];
    }

    // Isto pitanje sa <= daje mesto odmah iza grupe. Sve levo od first
    // je manje, pa se traži samo u ostatku.
    let count = nums[first..].partition_point(|&x| x <= target);

    vec![first as i32, (first + count - 1) as i32]
}
