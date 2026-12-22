//! Jedan prolaz kroz tri dela: levo od novog, spojeno sa njim, desno od njega.
//! Vreme O(n), dodatna memorija O(n).

pub fn insert(intervals: Vec<Vec<i32>>, new_interval: Vec<i32>) -> Vec<Vec<i32>> {
    let mut result = Vec::with_capacity(intervals.len() + 1);
    let (mut start, mut end) = (new_interval[0], new_interval[1]);

    // next_if uzima sledeći samo ako ispunjava uslov; inače on ostaje.
    let mut rest = intervals.into_iter().peekable();

    // Završavaju se pre početka novog: prepisuju se kakvi jesu.
    while let Some(it) = rest.next_if(|it| it[1] < start) {
        result.push(it);
    }

    // Počinju pre kraja novog, ili baš na njemu: utapaju se u njega.
    while let Some(it) = rest.next_if(|it| it[0] <= end) {
        start = start.min(it[0]);
        end = end.max(it[1]);
    }
    result.push(vec![start, end]);

    // Ostali su celi desno.
    result.extend(rest);
    result
}
