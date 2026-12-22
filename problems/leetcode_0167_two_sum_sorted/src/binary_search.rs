//! Za svaki broj, dopuna se traži polovljenjem desno od njega.
//! O(n log n) vreme, O(1) memorija.

pub fn two_sum(numbers: Vec<i32>, target: i32) -> Vec<i32> {
    for (i, &x) in numbers.iter().enumerate() {
        let need = target - x;
        // Traži se samo desno od i, pa se broj ne uparuje sa sobom.
        let rest = &numbers[i + 1..];
        if let Ok(k) = rest.binary_search(&need) {
            // k je mesto u ostatku; u celom nizu je to i + 1 + k.
            return vec![i as i32 + 1, (i + 1 + k) as i32 + 1];
        }
    }
    vec![]
}
