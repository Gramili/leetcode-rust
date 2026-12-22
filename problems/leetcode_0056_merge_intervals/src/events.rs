//! Linija ide s leva nadesno i broji koliko je intervala otvoreno.
//! Vreme O(n log n), dodatna memorija O(n).

pub fn merge(intervals: Vec<Vec<i32>>) -> Vec<Vec<i32>> {
    // Od svakog intervala nastaju dva događaja: -1 je početak, a 1 kraj.
    let mut events: Vec<(i32, i32)> = intervals
        .iter()
        .flat_map(|it| [(it[0], -1), (it[1], 1)])
        .collect();

    // Na istom mestu -1 dolazi pre 1. Zato se interval koji tu počinje
    // otvori pre nego što se drugi zatvori, i dodir ih spaja.
    events.sort_unstable();

    let mut merged = Vec::new();
    let mut open = 0;
    let mut start = 0;
    for (at, kind) in events {
        // Do sada ništa nije bilo otvoreno, pa ovde počinje nova celina.
        if open == 0 {
            start = at;
        }
        // Početak dodaje jedan otvoren, a kraj ga oduzima.
        open -= kind;
        // Zatvoren je i poslednji, dakle celina se ovde završava.
        if open == 0 {
            merged.push(vec![start, at]);
        }
    }
    merged
}
