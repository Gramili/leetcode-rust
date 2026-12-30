//! Monotoni stek i tabela: vrednost je ujedno i mesto u tabeli.

/// Isti stek, a odgovori stoje u nizu umesto u mapi.
pub fn next_greater_element(nums1: Vec<i32>, nums2: Vec<i32>) -> Vec<i32> {
    let largest = nums2.iter().fold(0, |a, &b| a.max(b));
    // nula znači „nema većeg“: nijedan odgovor ne može da bude 0
    // brojevi su do 10^4 i staju u u16, pa je tabela upola manja
    let mut next = vec![0_u16; largest as usize + 1];
    let mut waiting: Vec<i32> = Vec::with_capacity(nums2.len());
    for x in nums2 {
        while let Some(&top) = waiting.last() {
            if top > x {
                break; // ispod su samo još veći
            }
            // x je prvi veći koji je naišao posle broja na vrhu
            next[top as usize] = x as u16;
            waiting.pop();
        }
        waiting.push(x);
    }
    nums1
        .iter()
        .map(|&x| match next[x as usize] {
            0 => -1,
            greater => i32::from(greater),
        })
        .collect()
}
