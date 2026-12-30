//! Najraniji kraj bez uređivanja: za svaki kraj se pamti najkasniji početak.
//! Vreme O(n + h), memorija O(h), gde je h raspon krajeva.

pub fn erase_overlap_intervals(intervals: Vec<Vec<i32>>) -> i32 {
    let ends = || intervals.iter().map(|v| v[1]);
    let (Some(low), Some(high)) = (ends().min(), ends().max()) else {
        return 0;
    };
    // Prazno mesto nosi najmanji broj, koji nikad ne prođe uslov dole.
    let mut latest_start = vec![i32::MIN; (high - low) as usize + 1];
    for v in &intervals {
        // Od intervala sa istim krajem ostaje najviše jedan, a najlakše
        // staje onaj koji najkasnije počinje.
        let slot = &mut latest_start[(v[1] - low) as usize];
        *slot = (*slot).max(v[0]);
    }
    let mut kept = 0;
    let mut free_from = i32::MIN + 1;
    // Mesta se obilaze sleva, dakle po rastućem kraju.
    for (end, start) in (low..).zip(latest_start) {
        if start >= free_from {
            kept += 1;
            free_from = end;
        }
    }
    intervals.len() as i32 - kept
}
