//! Uredi po početku, pa uporedi samo susede.
//! Vreme O(n log n), dodatna memorija O(n).

pub fn can_attend_meetings(intervals: Vec<Vec<i32>>) -> bool {
    // Parovi stoje jedan do drugog u memoriji, za razliku od malih nizova.
    let pairs = intervals.iter().map(|m| (m[0], m[1]));
    let mut meetings: Vec<(i32, i32)> = pairs.collect();
    meetings.sort_unstable_by_key(|meeting| meeting.0);
    // Svaki mora da se završi najkasnije kad sledeći počne.
    meetings.windows(2).all(|pair| pair[0].1 <= pair[1].0)
}
