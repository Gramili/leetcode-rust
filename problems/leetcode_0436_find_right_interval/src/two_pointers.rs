//! Urede se i počeci i krajevi, pa se kroz oba ide samo napred.
//! Vreme O(n log n), memorija O(n).

pub fn find_right_interval(intervals: Vec<Vec<i32>>) -> Vec<i32> {
    // Vrednost i staro mesto: side 0 su počeci, a side 1 krajevi.
    let sorted = |side: usize| {
        let mut points: Vec<(i32, i32)> = (0..)
            .zip(&intervals)
            .map(|(place, interval)| (interval[side], place))
            .collect();
        points.sort_unstable_by_key(|&(value, _)| value);
        points
    };
    let (starts, ends) = (sorted(0), sorted(1));
    let mut answer = vec![-1; intervals.len()];
    let mut next = 0;
    for (end, owner) in ends {
        // Krajevi rastu: početak koji je bio premali za prethodni kraj,
        // premali je i za ovaj. Zato se next nikad ne vraća.
        while next < starts.len() && starts[next].0 < end {
            next += 1;
        }
        // Ako početaka više nema, nema ih ni za ostale krajeve.
        let Some(&(_, place)) = starts.get(next) else {
            break;
        };
        answer[owner as usize] = place;
    }
    answer
}
