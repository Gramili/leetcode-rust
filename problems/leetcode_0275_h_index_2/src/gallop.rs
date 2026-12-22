//! Skokovi od kraja: h = 1, 2, 4, 8... dok važi, pa polovljenje poslednjeg
//! skoka.
//! Vreme O(log h), a h je najviše n; memorija O(1).

pub fn h_index(citations: Vec<i32>) -> i32 {
    let n = citations.len();
    // Bar h radova ima bar h citata: gleda se samo h-ti od kraja.
    let holds = |h: usize| citations[n - h] as usize >= h;
    let mut jump = 1;
    while jump <= n && holds(jump) {
        jump *= 2;
    }
    // Za low sigurno važi (nula uvek važi), a za high sigurno ne.
    let (mut low, mut high) = (jump / 2, jump.min(n + 1));
    while high - low > 1 {
        let middle = low + (high - low) / 2;
        if holds(middle) {
            low = middle;
        } else {
            high = middle;
        }
    }
    low as i32
}
