//! Gruba sila: na početku svakog sastanka prebroj sve koji tada traju.
//! Vreme O(n²), dodatna memorija O(1).

pub fn min_meeting_rooms(intervals: Vec<Vec<i32>>) -> i32 {
    let mut rooms = 0;
    for meeting in &intervals {
        // Gužva raste samo kad neko počne, pa su to jedina bitna mesta.
        let now = meeting[0];
        let running = intervals
            .iter()
            // Ko se završava baš sada, sobu je već oslobodio.
            .filter(|m| m[0] <= now && now < m[1])
            .count();
        rooms = rooms.max(running);
    }
    rooms as i32
}
