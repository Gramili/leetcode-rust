//! Počeci se urede jednom, a za svaki kraj se binarno nađe prvi odgovarajući.
//! Vreme O(n log n), memorija O(n).

pub fn find_right_interval(intervals: Vec<Vec<i32>>) -> Vec<i32> {
    // Uz početak ide i staro mesto, jer se u odgovoru traži ono.
    let mut starts: Vec<(i32, i32)> = (0..)
        .zip(&intervals)
        .map(|(place, interval)| (interval[0], place))
        .collect();
    // Počeci su različiti, pa staro mesto ne mora da ulazi u poređenje.
    starts.sort_unstable_by_key(|&(start, _)| start);
    let right_of = |interval: &Vec<i32>| {
        let end = interval[1];
        // Koliko početaka je strogo pre kraja; prvi posle njih je odgovor.
        let first = starts.partition_point(|&(start, _)| start < end);
        // Iza poslednjeg nema ničega, i get tada vraća None.
        starts.get(first).map_or(-1, |&(_, place)| place)
    };
    intervals.iter().map(right_of).collect()
}
