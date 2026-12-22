//! Počeci i krajevi se uređuju odvojeno, jer nije važno ko je čiji.
//! Vreme O(n log n), memorija O(n).

pub fn min_meeting_rooms(intervals: Vec<Vec<i32>>) -> i32 {
    // Jedan prolaz, dva niza: parovi se ovde namerno rastavljaju.
    let pairs = intervals.iter().map(|m| (m[0], m[1]));
    let (mut starts, mut ends): (Vec<i32>, Vec<i32>) = pairs.unzip();
    starts.sort_unstable();
    ends.sort_unstable();

    // Koliko je soba otvoreno, i koliko puta je neka već preuzeta.
    let (mut rooms, mut reused) = (0, 0);
    for start in starts {
        if ends[reused] <= start {
            // Najraniji neiskorišćeni kraj je prošao: ta soba je slobodna.
            reused += 1;
        } else {
            // Od otvorenih soba nijedna nije slobodna, pa treba još jedna.
            rooms += 1;
        }
    }
    rooms
}
