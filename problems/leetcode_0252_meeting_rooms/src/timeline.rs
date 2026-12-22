//! Vreme kao niz polja: sastanak zauzme svoja polja, ako su slobodna.
//! Vreme O(n + h), memorija O(h), gde je h najkasniji kraj.

pub fn can_attend_meetings(intervals: Vec<Vec<i32>>) -> bool {
    let last = intervals.iter().map(|m| m[1]).max().unwrap_or(0);
    // Polje t je deo vremena od t do t + 1.
    let mut busy = vec![false; last as usize];
    for meeting in &intervals {
        // Bez poslednjeg: u trenutku kraja je već slobodno.
        let slots = &mut busy[meeting[0] as usize..meeting[1] as usize];
        if slots.contains(&true) {
            return false;
        }
        slots.fill(true);
    }
    true
}
