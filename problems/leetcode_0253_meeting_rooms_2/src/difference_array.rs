//! Promene se upišu na osu vremena, pa se saberu jednim prolazom.
//! Vreme O(n + h), memorija O(h), gde je h najkasniji kraj.

pub fn min_meeting_rooms(intervals: Vec<Vec<i32>>) -> i32 {
    let last = intervals.iter().map(|m| m[1]).max().unwrap_or(0);
    // Za svaki trenutak: koliko sastanaka počne, manje koliko se završi.
    let mut change = vec![0_i32; last as usize + 1];
    for meeting in &intervals {
        change[meeting[0] as usize] += 1;
        change[meeting[1] as usize] -= 1;
    }
    let (mut running, mut rooms) = (0, 0);
    for delta in change {
        // Zbir svega do sada je broj sastanaka koji upravo traju.
        running += delta;
        rooms = rooms.max(running);
    }
    rooms
}
