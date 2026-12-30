//! Redom po početku; od dva u sudaru izbacuje se onaj sa kasnijim krajem.
//! Vreme O(n log n), memorija O(n).

pub fn erase_overlap_intervals(intervals: Vec<Vec<i32>>) -> i32 {
    let mut spans: Vec<(i32, i32)> = intervals.iter().map(|v| (v[0], v[1])).collect();
    spans.sort_unstable_by_key(|span| span.0);
    let mut removed = 0;
    // Kraj poslednjeg zadržanog; na početku nema nijednog.
    let mut last_end = i32::MIN;
    for (start, end) in spans {
        if start >= last_end {
            last_end = end; // nema sudara, zadržava se
        } else {
            // Jedan od dva mora napolje. Ostaje onaj koji ranije oslobodi
            // mesto; to može da bude i ovaj novi.
            removed += 1;
            last_end = last_end.min(end);
        }
    }
    removed
}
