//! Prolaz kroz niz, sa pamćenjem prvog i poslednjeg pogotka.
//! Vreme O(n), dodatna memorija O(1).

pub fn search_range(nums: Vec<i32>, target: i32) -> Vec<i32> {
    let (mut first, mut last) = (-1, -1);

    for (i, &x) in nums.iter().enumerate() {
        if x == target {
            // Prvi pogodak se pamti samo jednom.
            if first == -1 {
                first = i as i32;
            }
            // Poslednji se pomera sa svakim novim.
            last = i as i32;
        }
    }

    vec![first, last]
}
