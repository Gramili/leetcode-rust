//! Probaj svako h, od najvećeg, i za svako iznova prebroj radove.
//! Vreme O(n²); memorija O(1).

pub fn h_index(citations: Vec<i32>) -> i32 {
    // Više od broja radova h ne može da bude.
    for h in (1..=citations.len() as i32).rev() {
        let enough = citations.iter().filter(|&&c| c >= h).count();
        if enough >= h as usize {
            return h;
        }
    }
    0
}
