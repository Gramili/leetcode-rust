//! Od najnižeg, a slobodno mesto se nađe kroz Fenwick tree, u log n koraka.

use std::cmp::Reverse;

/// U stablu je broj slobodnih mesta; traženje ga usput i smanjuje.
pub fn reconstruct_queue(mut people: Vec<Vec<i32>>) -> Vec<Vec<i32>> {
    // od najnižeg; među jednakima prvo onaj ispred kog treba više ljudi
    people.sort_unstable_by_key(|p| (p[0], Reverse(p[1])));
    // stepen dvojke: skok nikad ne izađe iz niza
    let size = people.len().next_power_of_two();
    // free[i] pokriva onoliko mesta koliko iznosi najniži bit broja i
    let mut free: Vec<i32> = (0..size as i32).map(|i| i & -i).collect();
    let mut queue = vec![Vec::new(); people.len()];
    for person in people {
        let (mut place, mut before) = (0, person[1]);
        let mut step = size / 2;
        while step > 0 {
            let count = &mut free[place + step];
            if *count <= before {
                // ceo blok je ispred traženog mesta: preskoči ga
                before -= *count;
                place += step;
            } else {
                // mesto je u ovom bloku, i upravo prestaje da bude slobodno
                *count -= 1;
            }
            step /= 2;
        }
        queue[place] = person;
    }
    queue
}
