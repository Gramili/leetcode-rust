//! Redom po kraju; zadržava se svaki koji ne počinje pre poslednjeg kraja.
//! Vreme O(n log n), memorija O(n).

pub fn erase_overlap_intervals(intervals: Vec<Vec<i32>>) -> i32 {
    let mut spans: Vec<(i32, i32)> = intervals.iter().map(|v| (v[0], v[1])).collect();
    spans.sort_unstable_by_key(|span| span.1);
    let mut kept = 0;
    // Od kog mesta je slobodno; pre prvog izbora je slobodno sve.
    let mut free_from = i32::MIN;
    for &(start, end) in &spans {
        // Prvi koji staje ima i najraniji kraj, pa ostavlja najviše mesta.
        if start >= free_from {
            kept += 1;
            free_from = end;
        }
    }
    spans.len() as i32 - kept
}
