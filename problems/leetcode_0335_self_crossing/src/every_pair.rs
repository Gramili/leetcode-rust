//! Gruba sila: svaka deonica protiv svih ranijih.

/// Deonica je pravougaonik debljine nula, pa je presek poređenje po osama.
pub fn is_self_crossing(distance: Vec<i32>) -> bool {
    // (levo, desno, dole, gore), redom kojim su nacrtane
    let mut lines: Vec<(i64, i64, i64, i64)> = Vec::new();
    let (mut x, mut y) = (0_i64, 0_i64);
    for (i, &d) in distance.iter().enumerate() {
        let (from_x, from_y) = (x, y);
        match i % 4 {
            0 => y += i64::from(d),
            1 => x -= i64::from(d),
            2 => y -= i64::from(d),
            _ => x += i64::from(d),
        }
        let new = (from_x.min(x), from_x.max(x), from_y.min(y), from_y.max(y));
        // dve prethodne se preskaču: jedna se nastavlja, druga je uporedna
        let earlier = &lines[..i.saturating_sub(2)];
        if earlier
            .iter()
            .any(|old| new.0 <= old.1 && old.0 <= new.1 && new.2 <= old.3 && old.2 <= new.3)
        {
            return true;
        }
        lines.push(new);
    }
    false
}
