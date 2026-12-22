//! Kalendar koji se popunjava: svaki nov sastanak pita samo jednog suseda.
//! Vreme O(n log n), memorija O(n).

use std::collections::BTreeSet;

pub fn can_attend_meetings(intervals: Vec<Vec<i32>>) -> bool {
    // Upisani sastanci, uređeni po početku. Nikoja dva se ne preklapaju.
    let mut calendar: BTreeSet<(i32, i32)> = BTreeSet::new();
    for meeting in &intervals {
        let (start, end) = (meeting[0], meeting[1]);
        // Poslednji upisani koji počinje pre nego što se nov završi.
        let before = calendar.range(..(end, 0)).next_back();
        // Ako traje i posle početka novog, preklapaju se.
        if before.is_some_and(|&(_, busy_until)| busy_until > start) {
            return false;
        }
        calendar.insert((start, end));
    }
    true
}
