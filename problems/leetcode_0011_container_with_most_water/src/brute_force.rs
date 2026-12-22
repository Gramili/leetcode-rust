//! Gruba sila: isprobaj svaki par linija.
//! Vreme O(n²), dodatna memorija O(1).

pub fn max_area(height: Vec<i32>) -> i32 {
    let mut best = 0;

    for left in 0..height.len() {
        // Svaki par se gleda jednom: desna linija je uvek iza leve.
        for right in left + 1..height.len() {
            let width = (right - left) as i32;

            // Voda se preliva preko niže linije, pa ona određuje visinu.
            let level = height[left].min(height[right]);

            best = best.max(width * level);
        }
    }

    best
}
