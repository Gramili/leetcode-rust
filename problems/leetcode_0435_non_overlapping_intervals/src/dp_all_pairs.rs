//! Za svaki interval najviše zadržanih kad je on poslednji; pita sve ranije.
//! Vreme O(n²), memorija O(n).

pub fn erase_overlap_intervals(intervals: Vec<Vec<i32>>) -> i32 {
    let mut spans: Vec<(i32, i32)> = intervals.iter().map(|v| (v[0], v[1])).collect();
    // Po kraju: ko može da stoji ispred intervala i, ima manji indeks.
    spans.sort_unstable_by_key(|span| span.1);
    // kept[i]: najviše zadržanih među prvih i + 1, a poslednji je baš i.
    let mut kept: Vec<i32> = Vec::with_capacity(spans.len());
    for (i, &(start, _)) in spans.iter().enumerate() {
        let mut before = 0;
        for j in 0..i {
            // Dodir je dozvoljen: prethodni sme da se završi baš na start.
            if spans[j].1 <= start {
                before = before.max(kept[j]);
            }
        }
        kept.push(before + 1);
    }
    let most = kept.into_iter().max().unwrap_or(0);
    // Najmanje izbačenih je sve ono što nije u najvećem izboru.
    spans.len() as i32 - most
}
