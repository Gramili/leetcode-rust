//! Dve faze: spirala se prvo širi, a kad jednom stane, mora da se skuplja.

/// U svakoj fazi je dovoljno jedno poređenje po deonici.
pub fn is_self_crossing(distance: Vec<i32>) -> bool {
    let d = distance;
    let n = d.len();
    // širenje: svaka deonica je duža od prethodne uporedne
    let mut i = 2;
    while i < n && d[i] > d[i - 2] {
        i += 1;
    }
    if i >= n {
        return false;
    }
    // prelom: sledeća skreće unutra, a zid pred njom je na d[i - 1]
    let inner = if i >= 4 { d[i - 4] } else { 0 };
    let mut limit = d[i - 1];
    if d[i] >= d[i - 2] - inner {
        // stala je iznad starijeg kruga, a on je bliži za d[i - 3]
        limit -= if i >= 3 { d[i - 3] } else { 0 };
    }
    i += 1;
    // skupljanje: svaka mora da stane pre zida, pa zid prelazi na bližu
    while i < n && d[i] < limit {
        limit = d[i - 1];
        i += 1;
    }
    i < n
}
