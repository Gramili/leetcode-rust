//! Probaj redom: od 1, 2, …, n ka sve većim redosledima, dok jedan ne odgovara.

pub fn find_permutation(s: String) -> Vec<i32> {
    let signs = s.as_bytes();
    // Najmanji od svih redosleda: rastući.
    let mut nums: Vec<i32> = (1..=signs.len() as i32 + 1).collect();
    // Slovo D traži pad između dva suseda, a I rast.
    let fits = |nums: &[i32]| {
        nums.windows(2)
            .zip(signs)
            .all(|(pair, &sign)| (pair[0] > pair[1]) == (sign == b'D'))
    };
    while !fits(&nums) {
        // Prvi veći redosled, kao u zadatku 31.
        let Some(i) = nums.windows(2).rposition(|p| p[0] < p[1]) else {
            break; // ne dešava se: neki redosled uvek odgovara
        };
        let j = nums.iter().rposition(|&x| x > nums[i]).unwrap();
        nums.swap(i, j);
        nums[i + 1..].reverse();
    }
    // Išlo se od najmanjeg, pa je prvi koji odgovara i najmanji takav.
    nums
}
