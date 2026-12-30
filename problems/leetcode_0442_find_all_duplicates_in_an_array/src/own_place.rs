//! Broj v se zamenama dovede na mesto v - 1; drugi primerak nema kuda.
//! Vreme O(n), dodatna memorija O(1).

pub fn find_duplicates(mut nums: Vec<i32>) -> Vec<i32> {
    for i in 0..nums.len() {
        // Na mesto i posle zamene stigne drugi broj, pa i on ide dalje.
        // Kad kod kuće već stoji isti takav, zamena ništa ne bi menjala.
        loop {
            let home = nums[i] as usize - 1;
            if nums[home] == nums[i] {
                break;
            }
            nums.swap(i, home);
        }
    }

    // Prvi primerak je kod kuće, a drugi je ostao na tuđem mestu.
    let placed = nums.iter().enumerate();
    let away = placed.filter(|(i, x)| **x as usize != i + 1);
    away.map(|(_, x)| *x).collect()
}
