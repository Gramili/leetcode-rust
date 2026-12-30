//! Za svaki interval se prođu svi počeci i uzme najmanji koji nije pre kraja.
//! Vreme O(n²), memorija O(1).

pub fn find_right_interval(intervals: Vec<Vec<i32>>) -> Vec<i32> {
    let mut answer = Vec::with_capacity(intervals.len());
    for interval in &intervals {
        let end = interval[1];
        // Mesto i početak najboljeg do sada.
        let mut best: Option<(usize, i32)> = None;
        for (j, other) in intervals.iter().enumerate() {
            let start = other[0];
            // Jednako je dozvoljeno, pa interval bez dužine nađe sebe.
            if start >= end && best.is_none_or(|(_, least)| start < least) {
                best = Some((j, start));
            }
        }
        answer.push(best.map_or(-1, |(j, _)| j as i32));
    }
    answer
}
