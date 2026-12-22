//! Sastanci ulaze redom po početku, a gomila zna koja se soba prva prazni.
//! Vreme O(n log n), memorija O(n).

use std::cmp::Reverse;
use std::collections::BinaryHeap;

pub fn min_meeting_rooms(intervals: Vec<Vec<i32>>) -> i32 {
    let pairs = intervals.iter().map(|m| (m[0], m[1]));
    let mut meetings: Vec<(i32, i32)> = pairs.collect();
    meetings.sort_unstable_by_key(|meeting| meeting.0);
    // Za svaku sobu trenutak kad se prazni. Reverse: najraniji je na vrhu.
    let mut rooms: BinaryHeap<Reverse<i32>> = BinaryHeap::new();
    for (start, end) in meetings {
        // Dovoljno je pitati za jednu sobu, onu koja se prva prazni.
        if rooms.peek().is_some_and(|free_at| free_at.0 <= start) {
            rooms.pop();
        }
        // Ista soba sa novim krajem, ili nova soba.
        rooms.push(Reverse(end));
    }
    // Sobe se ne zatvaraju, pa ih je na kraju onoliko koliko je trebalo.
    rooms.len() as i32
}
