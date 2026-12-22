//! Polovljenje celog niza: od nekog mesta do kraja svi radovi ispunjavaju
//! uslov, a pre njega nijedan.
//! Vreme O(log n); memorija O(1).

pub fn h_index(citations: Vec<i32>) -> i32 {
    let n = citations.len();
    // Granica je u low..=high: pre low uslov ne važi, od high važi.
    let (mut low, mut high) = (0, n);
    while low < high {
        let middle = low + (high - low) / 2;
        // Od srednjeg do kraja ima n - middle radova, a on je najslabiji.
        if citations[middle] as usize >= n - middle {
            high = middle;
        } else {
            low = middle + 1;
        }
    }
    (n - low) as i32
}
